'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import {
  allowanceAfter,
  PULL_TOASTS,
  type PullDialogKind,
  type PullMode,
  type PullOutcome,
  pickedOutcomeOf,
  pullCheckOf,
  pullErrorOutcomeOf,
  pullOutcomeOf,
  refreshNoteOf,
} from '../utils/pull-messages';
import type { PickCopy } from '@/components/daily-updates/pick-messages';
import { dealPageOf } from '@/components/shared/refresh/deal-sign-in';
import { reloadWithPullNote, showKeptPullNote } from '@/components/shared/refresh/pull-note';
import { offerTokenSignIn } from '@/components/shared/refresh/token-sign-in';
import { type RefreshCheck, useRefreshWatch, WATCH_TIMEOUT } from '@/components/shared/refresh/use-refresh-watch';
import type { RepoPullAllowance, RepoPullResult, RepoPullStatus } from '@/lib/repo/repo-pull.types';

type RepoPullOptions = {
  owner: string;
  name: string;
  mode: PullMode;
  /** The repository's latest fetch, as the page was rendered with it. */
  pull?: { status: string; requestedAt?: unknown } | null;
  /** The toasts' words of a pick (`pickCopyOf`). */
  toasts: PickCopy['toasts'];
  openDialog: (kind: PullDialogKind, until?: string) => void;
  /** Closes every dialog: a press starts without one. */
  closeDialogs: () => void;
};

/** The body of a 409: `signInExpired` when the visitor's own token's sign-in ended. */
type PullRefusal = { signInExpired?: boolean };

const pullUrl = (owner: string, name: string) =>
  `/api/repo/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/pull`;

const sinceRequest = (requestedAt: unknown) =>
  typeof requestedAt === 'string' ? Date.now() - new Date(requestedAt).getTime() : Number.NaN;

/** A repository's star-history refresh for this visitor: its allowance of the day, a press, and the wait for it. */
export function useRepoPull({ owner, name, mode, pull, toasts, openDialog, closeDialogs }: RepoPullOptions) {
  const url = pullUrl(owner, name);
  const pullIdRef = useRef<string | null>(null);
  // Whether the fetch waited on was started by this visitor on this page: only then does its end leave a note.
  const startedHere = useRef(false);
  const [allowance, setAllowance] = useState<RepoPullAllowance | null>(null);
  const [checking, setChecking] = useState(false);
  const [reloading, setReloading] = useState(false);

  // The note a refresh left before the reload stays until the visitor closes it.
  useEffect(() => {
    showKeptPullNote(owner, name, (note, options) => toast.success(note, options), Date.now());
  }, [owner, name]);

  // The cached page is expired by now, so a reload shows the new numbers; a note waits for the page after it.
  const reloadWithNote = (note: string | null) => {
    setReloading(true);
    reloadWithPullNote(owner, name, note, () => window.location.reload(), Date.now());
  };

  const loadStatus = useCallback(async () => {
    const res = await fetch(url, { cache: 'no-store' });
    return res.ok ? ((await res.json()) as RepoPullStatus) : null;
  }, [url]);

  const checkStatus = async (): Promise<RefreshCheck> => {
    const found = pullCheckOf(await loadStatus().catch(() => null), pullIdRef.current);
    if (found === 'stopFailed') {
      toast.error(PULL_TOASTS.pullFailed);
      return 'stop';
    }
    return found;
  };

  const { elapsed, label, join, relabel } = useRefreshWatch({
    check: checkStatus,
    // The status read expired the cached page, so a reload shows the new history. Somebody else's fetch ending reloads
    // without the note.
    onReload: () => reloadWithNote(startedHere.current ? refreshNoteOf(undefined, Date.now()) : null),
    onTimeout: () => toast.info(PULL_TOASTS.timedOut),
  });

  // Signed-in visitors wait for a running fetch; anyone sends one read for a fetch shown running past the wait.
  useEffect(() => {
    if (mode === 'loading') {
      return;
    }

    const signedIn = mode === 'daily' || mode === 'token';
    const shownRunning = pull?.status === 'running';
    const since = sinceRequest(pull?.requestedAt);
    const waitable = shownRunning && since < WATCH_TIMEOUT;

    if (!signedIn && !(shownRunning && !waitable)) {
      return;
    }
    if (signedIn && waitable) {
      join(Math.max(0, since));
    }

    let cancelled = false;
    loadStatus()
      .then((data) => {
        if (cancelled || !signedIn) {
          return;
        }
        setAllowance(data?.allowance ?? null);
        const running = data?.pull?.status === 'running' ? data.pull : null;
        const runningSince = sinceRequest(running?.requestedAt);
        if (running && runningSince < WATCH_TIMEOUT) {
          pullIdRef.current = running.id;
          join(Math.max(0, runningSince));
        }
      })
      .catch(() => !cancelled && signedIn && setAllowance(null));

    return () => {
      cancelled = true;
    };
  }, [mode, loadStatus, join, pull?.status, pull?.requestedAt]);

  const apply = (outcome: PullOutcome) => {
    switch (outcome.kind) {
      case 'poll':
        if (outcome.toast) {
          toast.success(outcome.toast);
        }
        relabel();
        join(0);
        break;
      case 'reload':
        reloadWithNote(outcome.note);
        break;
      case 'dialog':
        openDialog(outcome.dialog, outcome.until);
        break;
      case 'tokenSignIn':
        offerTokenSignIn(dealPageOf('repo', `${owner}/${name}`));
        break;
      case 'toast':
        toast[outcome.tone](outcome.text);
        break;
    }
  };

  /** Today's free fetch of a visitor without a token, while it is known to be used: when the next one opens. */
  const refreshUsedUntil = () => {
    const nextAt = allowance?.daily.nextAt;
    return mode === 'daily' &&
      allowance &&
      !allowance.daily.available &&
      nextAt &&
      new Date(nextAt).getTime() > Date.now()
      ? nextAt
      : null;
  };

  /**
   * Whether today's refresh is there to press: a daily visitor's unused fetch, or a token visitor's fetches left. Until
   * the allowance is known (its read pending or failed), it is: the API decides, and a used fetch opens its dialog.
   */
  const refreshAvailable =
    mode === 'daily'
      ? !allowance || allowance.daily.available
      : mode === 'token' && (!allowance || allowance.token.used < allowance.token.limit);

  /** Today's refresh. Right after a pick, a refusal is no failure: the pick stands, and the toast says so. */
  const startPull = async (afterPick = false) => {
    closeDialogs();
    setChecking(true);
    const settle = (outcome: PullOutcome) => apply(afterPick ? pickedOutcomeOf(outcome, toasts) : outcome);

    try {
      const res = await fetch(url, { method: 'POST' });

      // The visitor is signed in, but their own token's sign-in ended: no fetch started.
      if (res.status === 409 && ((await res.json().catch(() => null)) as PullRefusal | null)?.signInExpired) {
        settle({ kind: 'dialog', dialog: 'signInAgain' });
        return;
      }

      if (!res.ok) {
        settle(pullErrorOutcomeOf(res.status, mode));
        return;
      }

      const result = (await res.json()) as RepoPullResult;
      pullIdRef.current = result.status === 'started' ? result.pullId : null;
      startedHere.current = result.status === 'started';
      setAllowance((prev) => allowanceAfter(result, mode, prev));
      settle(pullOutcomeOf(result, mode, Date.now()));
      loadStatus()
        .then((data) => data && setAllowance(data.allowance))
        .catch(() => {});
    } catch {
      settle(pullErrorOutcomeOf(0, mode));
    } finally {
      setChecking(false);
    }
  };

  /** Once picked: today's refresh now, unless it is known to be used; then the toast says the first update comes soon. */
  const refreshAfterPick = () => {
    if ((mode !== 'daily' && mode !== 'token') || refreshUsedUntil()) {
      apply(pickedOutcomeOf(null, toasts));
      return;
    }
    return startPull(true);
  };

  return {
    allowance,
    checking,
    /** What the button says while the wait or a reload runs. */
    waitLabel: reloading ? 'Reloading…' : elapsed !== null ? label : null,
    refreshAvailable,
    refreshUsedUntil,
    startPull,
    refreshAfterPick,
  };
}
