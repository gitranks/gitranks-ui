'use client';

import { sendGAEvent } from '@next/third-parties/google';
import { useSession } from 'next-auth/react';
import { useEffect, useLayoutEffect, useState } from 'react';
import { toast } from 'sonner';

import { useDailyUpdatesViewer } from '@/components/daily-updates/use-daily-updates-viewer';
import { dealPageOf } from '@/components/shared/refresh/deal-sign-in';
import { REFRESH_LABELS, REFRESH_TOASTS, type RefreshDialogKind } from '@/components/shared/refresh/refresh-messages';
import { offerTokenSignIn } from '@/components/shared/refresh/token-sign-in';
import { useDealFollowUp } from '@/components/shared/refresh/use-deal-follow-up';
import { type RefreshCheck, useRefreshWatch, WATCH_TIMEOUT } from '@/components/shared/refresh/use-refresh-watch';
import type { DailyRefreshResult, DailyRefreshStatus } from '@/lib/daily-updates/daily-refresh.types';
import type { DailyUpdatesStartResult } from '@/lib/daily-updates/daily-updates.types';
import { refreshModeOf } from '@/lib/daily-updates/refresh-mode';
import { graphqlClient } from '@/lib/graphql/graphql-client';
import type { UserFetchingStatus } from '@/types/generated/graphql';
import { ProfileFetchingStatusDocument } from '@/types/generated/operations';

/**
 * The dialog on screen; `until` fills its `{time}`. `retry` is what "I starred it" presses again: today's refresh, or
 * the start of daily updates. `check`: the deal offers "Check my badge" of the profile on screen.
 */
export type FetchUserDialogState = {
  kind: RefreshDialogKind;
  until?: string;
  retry?: 'refresh' | 'start';
  check?: boolean;
};

type ProfileRefreshOptions = {
  login: string;
  fetchingStatus?: UserFetchingStatus | null;
  fetchingUpdatedAt?: number | null;
  /** The owner's daily updates are offered here. */
  ownerStates: boolean;
  /** GitRanks has no such profile yet. */
  missing: boolean;
};

// The server expires the cache only when the profile's fetch status changed since it last did.
const revalidateProfile = (login: string) =>
  fetch('/api/revalidate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ login }),
  });

/** A profile's refresh for this visitor: what a press may do, the wait for the fetch, and the dialog on screen. */
export function useProfileRefresh({
  login,
  fetchingStatus,
  fetchingUpdatedAt,
  ownerStates,
  missing,
}: ProfileRefreshOptions) {
  const { data: session, status } = useSession();
  const mode = refreshModeOf(session, login, status);
  // The owner's own state is read after load, never from the cached page.
  const { viewer, read: viewerRead, setViewer } = useDailyUpdatesViewer(ownerStates && mode === 'daily');
  const open = !!viewer?.open;
  const [daily, setDaily] = useState<DailyRefreshStatus | null>(null);
  // Today's manual refresh: from the owner's daily updates while open to them, else from the daily refresh as before.
  const manual = open ? (viewer?.manual ?? null) : daily;
  const [checking, setChecking] = useState(false);
  const [dialog, setDialog] = useState<FetchUserDialogState | null>(null);

  const checkFetchingStatus = async (): Promise<RefreshCheck> => {
    const { user } = await graphqlClient(ProfileFetchingStatusDocument, { login });
    if (user === null) {
      toast.error('User not found on GitHub');
      return 'stop';
    }
    return user?.fetchingStatus === 'FETCHING' ? 'continue' : 'reload';
  };

  const { elapsed, label, start, stop } = useRefreshWatch({
    check: checkFetchingStatus,
    onReload: async () => {
      await revalidateProfile(login);
      window.location.reload();
    },
    onTimeout: () => toast.error('Fetching user profile took too long. Please try again later.'),
    overlap: true,
    checkAtTimeout: true,
  });

  useLayoutEffect(() => {
    if (fetchingStatus !== 'FETCHING') {
      return;
    }

    const now = Date.now();
    const since = now - (fetchingUpdatedAt || now);
    if (since >= WATCH_TIMEOUT) {
      return;
    }

    // the fetch may have finished before this page was served; if so, the server expires the cached
    // pages, so the next load shows the fetched profile
    revalidateProfile(login);
    start(since);
  }, [fetchingStatus, fetchingUpdatedAt, login, start]);

  // While daily updates are open to the owner, their state carries today's manual refresh: this read is not needed.
  const waitForViewer = ownerStates && (viewerRead !== 'done' || open);

  useEffect(() => {
    if (mode !== 'daily' || waitForViewer) {
      return;
    }

    fetch('/api/daily-refresh')
      .then((res) => (res.ok ? (res.json() as Promise<DailyRefreshStatus>) : null))
      .then(setDaily)
      .catch(() => setDaily(null));
  }, [mode, waitForViewer]);

  /** Today's manual refresh after a press, wherever the button reads it from. */
  const setManual = (next: DailyRefreshStatus) => {
    if (open) {
      setViewer((current) => current && { ...current, manual: next });
    } else {
      setDaily(next);
    }
  };

  const openDialog = (next: FetchUserDialogState) => {
    sendGAEvent('event', 'refresh_dialog_open', { kind: next.kind });
    setDialog(next);
  };

  /** On the visitor's own token. */
  const fetchUser = async () => {
    start(0);

    // the cache is invalidated server-side once the fetch has started
    const res = await fetch(`/api/profile/${login}`, { method: 'POST' });
    if (res.ok) {
      return;
    }

    // Only the route's own refusals say so (409: their token's sign-in ended; 401: no session): a 401 passed through
    // from upstream is no sign-in of the visitor's.
    const refusal =
      res.status === 401 || res.status === 409
        ? ((await res.json().catch(() => null)) as { signInAgain?: boolean; signInExpired?: boolean } | null)
        : null;
    if (refusal?.signInExpired) {
      openDialog({ kind: missing ? 'signInAgainToFetch' : 'signInAgain' });
    } else if (refusal?.signInAgain) {
      // The session's GitHub token no longer refreshes, or there is no session: only a new sign-in helps.
      offerTokenSignIn();
    } else {
      toast.error(res.status === 410 ? REFRESH_TOASTS.removed : 'Failed to fetch user profile');
    }
    stop();
  };

  /**
   * Asks the server, which asks GitHub live, whether the star is there; never a remembered answer. The answers both
   * asks share are handled here, the others by `answered`.
   */
  const askWithStar = async <Result extends DailyRefreshResult | DailyUpdatesStartResult>(
    url: string,
    retry: 'refresh' | 'start',
    answered: (result: Result) => void,
    onForbidden?: () => void,
  ) => {
    setDialog(null);
    setChecking(true);

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login }),
      });

      if (res.status === 403 && onForbidden) {
        onForbidden();
        return;
      }
      if (!res.ok) {
        toast.error(res.status === 410 ? REFRESH_TOASTS.removed : REFRESH_TOASTS.checkFailed);
        return;
      }

      const result = (await res.json()) as Result;

      switch (result.status) {
        case 'fetching':
          start(0);
          break;
        case 'not_starred':
          openDialog({ kind: 'starStep', retry });
          break;
        case 'blocked':
          openDialog({ kind: 'blocked', until: result.until });
          break;
        case 'not_own':
          openDialog({ kind: 'otherProfile' });
          break;
        case 'busy':
          toast.info(REFRESH_TOASTS.busy);
          break;
        default:
          answered(result);
      }
    } catch {
      toast.error(REFRESH_TOASTS.checkFailed);
    } finally {
      setChecking(false);
    }
  };

  const claimDailyRefresh = () =>
    askWithStar<DailyRefreshResult>('/api/daily-refresh', 'refresh', (result) => {
      if (result.status === 'started') {
        setManual({ available: false, nextAt: result.nextAt });
        toast.success(REFRESH_TOASTS.started);
        start(0);
      } else if (result.status === 'used') {
        setManual({ available: false, nextAt: result.nextAt });
        openDialog({ kind: open ? 'manualUsed' : 'used', until: result.nextAt });
      }
    });

  /**
   * Starts daily updates of the owner's own profile: the server asks GitHub for the star, unless it saw it in the last
   * day, then refreshes the profile with today's manual refresh when it is unused.
   */
  const startDailyUpdates = () =>
    askWithStar<DailyUpdatesStartResult>(
      '/api/daily-updates',
      'start',
      (result) => {
        if (result.status !== 'started') {
          return;
        }
        const { until, nextAt, refreshed } = result;
        setViewer((current) => current && { ...current, state: 'on', until, manual: { available: false, nextAt } });
        toast.success(refreshed ? REFRESH_TOASTS.updatesStarted : REFRESH_TOASTS.updatesStartedNoRefresh);
        if (refreshed) {
          start(0);
        }
      },
      // Daily updates closed to this visitor since the page read them: today's button again.
      () => setViewer(null),
    );

  // Back from the deal's sign-in, on their own profile: daily updates start, or today's refresh is claimed while daily
  // updates are closed to them; either asks for the star when there is none.
  const reading = mode === 'loading' || (mode === 'daily' && ownerStates && viewerRead !== 'done');
  const phase = reading ? 'wait' : mode === 'signed-out' ? 'signed-out' : 'ready';
  useDealFollowUp(dealPageOf('profile', login), phase, () => {
    if (mode !== 'daily') {
      return;
    }
    if (!open) {
      claimDailyRefresh();
    } else if (viewer?.state !== 'on') {
      startDailyUpdates();
    }
  });

  return {
    mode,
    viewer,
    /** Daily updates are open to the owner. */
    open,
    manual,
    /** What the button says instead of its label while a press or the wait runs. */
    busyLabel: elapsed !== null ? label : checking ? REFRESH_LABELS.checking : null,
    elapsed,
    dialog,
    openDialog,
    closeDialog: () => setDialog(null),
    fetchUser,
    claimDailyRefresh,
    startDailyUpdates,
  };
}

export type ProfileRefresh = ReturnType<typeof useProfileRefresh>;
