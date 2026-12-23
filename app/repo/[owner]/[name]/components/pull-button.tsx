'use client';

import { sendGAEvent } from '@next/third-parties/google';
import { Check, RefreshCw } from 'lucide-react';
import { signIn, useSession } from 'next-auth/react';
import { type FC, useState } from 'react';

import { useRepoPull } from '../hooks/use-repo-pull';
import {
  DAILY_UPDATES_NOTES,
  PULL_MESSAGES,
  type PullDialogKind,
  pullLabelOf,
  pullModeOf,
} from '../utils/pull-messages';
import { useDailyUpdatesText } from '@/components/daily-updates/daily-updates-line';
import { OnDailyDialog, PickDialogs } from '@/components/daily-updates/pick-dialogs';
import { PICK_LABELS, pickCopyOf } from '@/components/daily-updates/pick-messages';
import { useDailyUpdatesViewer } from '@/components/daily-updates/use-daily-updates-viewer';
import { usePicks } from '@/components/daily-updates/use-picks';
import { ButtonHint } from '@/components/shared/button-hint';
import { BusyLabel } from '@/components/shared/refresh/busy-label';
import { dealPageOf, dropDealSignIn } from '@/components/shared/refresh/deal-sign-in';
import { RefreshDialog, type RefreshDialogAction } from '@/components/shared/refresh/refresh-dialog';
import { REFRESH_LABELS, STAR_REPO_URL } from '@/components/shared/refresh/refresh-messages';
import { startDealSignIn } from '@/components/shared/refresh/start-deal-sign-in';
import { offerTokenSignIn } from '@/components/shared/refresh/token-sign-in';
import { useDealFollowUp } from '@/components/shared/refresh/use-deal-follow-up';
import { useFocusBack } from '@/components/shared/refresh/use-focus-back';
import { Button } from '@/components/ui/button';
import { IDENTITY_PROVIDER, TOKEN_PROVIDER } from '@/lib/auth/auth-providers';
import type { PickRef } from '@/lib/daily-updates/daily-updates.types';
import {
  canPick as canPickOf,
  type DailyUpdatesFacts,
  pickableUpdatesViewOf,
  withoutPickReason,
} from '@/lib/daily-updates/daily-updates-view';
import { visitorPhaseOf } from '@/lib/repo/visitor-phase';
import { timeLeftUntil } from '@/utils/format-time-left';

type PullButtonProps = {
  owner: string;
  name: string;
  /** The repository's latest fetch, as the page was rendered with it. */
  pull?: { status: string; requestedAt?: unknown } | null;
  /** The repository's daily updates, as the page's data has them; `null` or missing while it is not on them. */
  dailyUpdates?: DailyUpdatesFacts;
};

/**
 * The button's own dialog on screen: one of Refresh's, or, on a repository on daily updates, when next (`yours`: with
 * the visitor's list, as it was their pick when it opened). A pick's dialogs are `usePicks`'.
 */
type OpenDialog = { kind: 'pull'; pull: PullDialogKind; until?: string } | { kind: 'onDaily'; yours: boolean } | null;

/**
 * The repository's one button, like the profile's. Its label follows the state:
 * - on daily updates, for any reason, "Updates daily" with when next; a press opens when next, "Refresh now" while
 *   today's refresh is unused and, on the visitor's own pick, their list. Who else picked it is never said;
 * - a signed-in visitor with a pick left, the API letting them pick: "Update daily" picks it, then refreshes it now;
 * - else Refresh: today's star-history refresh, its allowance and dialogs.
 * The visitor's own state is read after load, never from the cached page; until it is, the button is Refresh. While the
 * session loads, a press does nothing.
 */
export const PullButton: FC<PullButtonProps> = ({ owner, name, pull, dailyUpdates }) => {
  const { data: session, status } = useSession();
  const mode = pullModeOf(session, status);
  const login = status === 'authenticated' ? session?.user?.githubLogin : undefined;
  const { viewer, read, setViewer, reload } = useDailyUpdatesViewer(!!login);
  const nameWithOwner = `${owner}/${name}`;
  const page = dealPageOf('repo', nameWithOwner);
  const target: PickRef = { kind: 'repo', name: nameWithOwner };
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const { ref, focusBack } = useFocusBack();
  // Repositories and packages share the picks: the words name both.
  const copy = pickCopyOf('repo');
  const picks = usePicks({
    target,
    viewer,
    setViewer,
    reload,
    onPicked: () => refreshAfterPick(),
    onCloseDialog: () => setDialog(null),
    // No press is kept: the one a sign-in here goes on with is a refresh, and this one was a pick or a removal.
    onSignedOut: () => (mode === 'token' ? offerTokenSignIn() : openDialog({ kind: 'pull', pull: 'signIn' })),
    toasts: copy.toasts,
  });
  const facts = picks.removedHere ? withoutPickReason(dailyUpdates) : dailyUpdates;
  const view = pickableUpdatesViewOf(facts, viewer, target);
  const onDaily = view !== 'off';
  const canPick = canPickOf(view, viewer, target) && picks.hasPickLeft;

  const openDialog = (next: NonNullable<OpenDialog>) => {
    if (next.kind === 'pull') {
      sendGAEvent('event', 'repo_pull_dialog_open', { kind: next.pull });
    } else {
      sendGAEvent('event', 'daily_updates_dialog_open', { kind: next.kind });
    }
    picks.closeDialog();
    setDialog(next);
  };

  const { allowance, checking, waitLabel, refreshAvailable, refreshUsedUntil, startPull, refreshAfterPick } =
    useRepoPull({
      owner,
      name,
      mode,
      pull,
      toasts: copy.toasts,
      openDialog: (kind, until) => openDialog({ kind: 'pull', pull: kind, until }),
      closeDialogs: () => {
        setDialog(null);
        picks.closeDialog();
      },
    });

  // Back from Refresh's sign-in, today's refresh runs by itself, as that sign-in promised. It never adds the repository
  // to daily updates: "Update daily" waits for a press of its own. One on daily updates opens nothing by itself after the
  // light sign-in; the token sign-in is only offered to a refresh that was pressed, so that refresh goes on there too.
  useDealFollowUp(page, visitorPhaseOf(status, login, read), () => {
    if (mode === 'token' || (mode === 'daily' && !onDaily)) {
      startPull();
    }
  });

  const onClick = () => {
    if (mode === 'loading') {
      return;
    }
    if (onDaily) {
      return openDialog({ kind: 'onDaily', yours: view === 'your-pick' });
    }
    if (canPick) {
      return picks.pick();
    }

    switch (mode) {
      case 'signed-out':
        return openDialog({ kind: 'pull', pull: 'signIn' });
      case 'daily': {
        const until = refreshUsedUntil();
        return until ? openDialog({ kind: 'pull', pull: 'used', until }) : startPull();
      }
      case 'token':
        return startPull();
    }
  };

  // The page `startDealSignIn` comes back to runs today's refresh by itself.
  const primaries: Record<PullDialogKind, RefreshDialogAction> = {
    signIn: { onClick: () => void startDealSignIn(page, IDENTITY_PROVIDER) },
    needStar: { href: STAR_REPO_URL },
    used: { onClick: () => void signIn(TOKEN_PROVIDER) },
    signInAgain: { onClick: () => void startDealSignIn(page, TOKEN_PROVIDER) },
    blocked: { href: STAR_REPO_URL },
  };

  // Closed without signing in: a sign-in given up before it is not gone back to.
  const closePullDialog = () => {
    dropDealSignIn(page, Date.now());
    setDialog(null);
  };

  /** One of Refresh's own dialogs. */
  const pullDialogOf = (kind: PullDialogKind, until?: string) => (
    <RefreshDialog
      open
      onOpenChange={(open) => !open && closePullDialog()}
      message={PULL_MESSAGES[kind]}
      time={until ? timeLeftUntil(until) : undefined}
      primary={{
        ...primaries[kind],
        onClick: () => {
          sendGAEvent('event', 'repo_pull_dialog_cta', { kind });
          primaries[kind].onClick?.();
        },
      }}
      secondary={kind === 'needStar' ? { onClick: () => void startPull() } : undefined}
      onCloseAutoFocus={focusBack}
    />
  );

  /** The dialog on screen; it stays until its action ends, whatever the state under it becomes. */
  const openDialogOf = () => {
    if (picks.dialog) {
      return <PickDialogs picks={picks} copy={copy} name={nameWithOwner} onCloseAutoFocus={focusBack} />;
    }
    if (dialog?.kind === 'pull') {
      return pullDialogOf(dialog.pull, dialog.until);
    }
    return dialog ? (
      <OnDailyDialog
        picks={picks}
        copy={copy}
        yours={dialog.yours}
        login={login}
        nextUpdateAt={onDaily ? facts?.nextUpdateAt : null}
        onRefresh={refreshAvailable ? () => void startPull() : undefined}
        onClose={() => setDialog(null)}
        onCloseAutoFocus={focusBack}
      />
    ) : null;
  };

  const busyLabel = waitLabel ?? (checking || picks.picking ? REFRESH_LABELS.checking : null);

  const label = onDaily ? (
    <>
      <Check className="size-4" aria-hidden />
      {PICK_LABELS.updatesDaily}
    </>
  ) : (
    <>
      {canPick ? PICK_LABELS.updateDaily : pullLabelOf(mode, allowance)}
      <RefreshCw className="size-4" />
    </>
  );

  // What the grey line under the button used to say, now its hint: why it updates every day and when next, or the
  // picks it can use.
  const dailyText = useDailyUpdatesText(
    view === 'your-pick'
      ? copy.lines.yourPick
      : view === 'on-badge'
        ? DAILY_UPDATES_NOTES.byBadge
        : DAILY_UPDATES_NOTES.byPick,
    facts?.nextUpdateAt,
  );
  const hint = busyLabel !== null ? undefined : onDaily ? dailyText : canPick ? copy.lines.off : undefined;

  return (
    <div ref={ref} className="flex min-w-0 flex-col">
      <ButtonHint hint={hint} actsAtOnce={!onDaily}>
        <Button
          size="sm"
          variant={onDaily ? 'outline' : 'default'}
          className="w-full"
          onClick={onClick}
          disabled={busyLabel !== null}
        >
          {busyLabel !== null ? <BusyLabel label={busyLabel} /> : label}
        </Button>
      </ButtonHint>
      {openDialogOf()}
    </div>
  );
};
