'use client';

import { sendGAEvent } from '@next/third-parties/google';
import { Check, RefreshCw } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { type FC, useState } from 'react';
import { toast } from 'sonner';

import { usePackageRefresh } from '../hooks/use-package-refresh';
import { PACKAGE_DAILY_NOTES, PACKAGE_REFRESH_LABELS } from '../utils/package-refresh-messages';
import { useDailyUpdatesText } from '@/components/daily-updates/daily-updates-line';
import { OnDailyDialog, PickDialogs } from '@/components/daily-updates/pick-dialogs';
import { PICK_LABELS, PICK_MESSAGES, pickCopyOf } from '@/components/daily-updates/pick-messages';
import { useDailyUpdatesViewer } from '@/components/daily-updates/use-daily-updates-viewer';
import { usePicks } from '@/components/daily-updates/use-picks';
import { ButtonHint } from '@/components/shared/button-hint';
import { BusyLabel } from '@/components/shared/refresh/busy-label';
import { dealPageOf } from '@/components/shared/refresh/deal-sign-in';
import { RefreshDialog } from '@/components/shared/refresh/refresh-dialog';
import { packageDealOf, REFRESH_LABELS, STAR_REPO_URL } from '@/components/shared/refresh/refresh-messages';
import { startDealSignIn } from '@/components/shared/refresh/start-deal-sign-in';
import { offerTokenSignIn } from '@/components/shared/refresh/token-sign-in';
import { useDealFollowUp } from '@/components/shared/refresh/use-deal-follow-up';
import { useFocusBack } from '@/components/shared/refresh/use-focus-back';
import { Button } from '@/components/ui/button';
import { IDENTITY_PROVIDER } from '@/lib/auth/auth-providers';
import type { PickRefreshStatus } from '@/lib/daily-updates/daily-updates.types';
import {
  type DailyUpdatesFacts,
  packagePickOf,
  pickableUpdatesViewOf,
  withoutPickReason,
} from '@/lib/daily-updates/daily-updates-view';
import type { RegistryId } from '@/lib/packages/registries';
import { visitorPhaseOf } from '@/lib/repo/visitor-phase';
import { timeLeftUntil } from '@/utils/format-time-left';

type PackageUpdatesButtonProps = {
  /** The registry the package is on. */
  registry: RegistryId;
  /** The package's name: on npm `x` or `@scope/x`. */
  name: string;
  /** The name as the registry writes it, for the deal dialog's words; `name` when not given. */
  spelledName?: string;
  /** `owner/name` of the repository that publishes it, for the deal's badge note; none when unknown. */
  repository?: string | null;
  /** The package's daily updates, as the page's data has them; `null` or missing while it is not on them. */
  dailyUpdates?: (DailyUpdatesFacts & { lastUpdatedAt?: string | null }) | null;
  /** A refresh was under way when the page was drawn: the button waits for it and reloads the page when it lands. */
  refreshRunning?: boolean;
};

/** The dialog on screen that is the button's own: the deal, the star check of "Refresh now", or when next. */
type OpenDialog =
  | { kind: 'deal' }
  | { kind: 'refresh'; pick: 'starStep' | 'blocked'; until?: string }
  | { kind: 'onDaily'; yours: boolean }
  | null;

/**
 * A package's one button, outlined (Follow is the page's one violet button), with the four states of daily updates:
 * - not on them: "Refresh" signed out (a press opens the deal: sign in, star our repo, then it is added), "Update daily"
 *   signed in (a press adds it, and that refreshes it now);
 * - on them, as the visitor's own pick, kept on by a badge in its repository's README, or picked by somebody: "Updates
 *   daily", with why and when next; a press says when next, and offers "Refresh now" to a signed-in visitor and, on
 *   their own pick, their list.
 * While a refresh runs it waits, and reloads the page once the refresh lands. The visitor's own state is read after
 * load, never from the cached page.
 */
export const PackageUpdatesButton: FC<PackageUpdatesButtonProps> = ({
  registry,
  name,
  spelledName = name,
  repository,
  dailyUpdates,
  refreshRunning = false,
}) => {
  const { data: session, status } = useSession();
  const login = status === 'authenticated' ? session?.user?.githubLogin : undefined;
  const tokenSession = session?.user?.authMode === 'token';
  const { viewer, read, setViewer, reload } = useDailyUpdatesViewer(!!login);
  const copy = pickCopyOf('package');
  const target = packagePickOf({ registry, name });
  const page = dealPageOf('package', target.name);
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const { ref, focusBack } = useFocusBack();

  const afterPick = (refresh?: PickRefreshStatus) => {
    if (refresh === 'started' || refresh === 'running') {
      toast.success(copy.toasts.pickedRefreshing);
      startWaiting(true);
      return;
    }
    toast.success(copy.toasts.pickedNoRefresh);
  };

  const picks = usePicks({
    target,
    viewer,
    setViewer,
    reload,
    onPicked: afterPick,
    onCloseDialog: () => setDialog(null),
    onSignedOut: (press) =>
      tokenSession ? offerTokenSignIn(press === 'pick' ? page : undefined) : openDialog({ kind: 'deal' }),
    toasts: copy.toasts,
  });
  const facts = picks.removedHere ? withoutPickReason(dailyUpdates) : dailyUpdates;
  const view = pickableUpdatesViewOf(facts, viewer, target);
  const onDaily = view !== 'off';

  const openDialog = (next: NonNullable<OpenDialog>) => {
    sendGAEvent('event', 'package_updates_dialog_open', { kind: next.kind === 'refresh' ? next.pick : next.kind });
    picks.closeDialog();
    setDialog(next);
  };

  const { checking, waitLabel, startWaiting, refreshNow } = usePackageRefresh({
    registry,
    name,
    lastUpdatedAt: dailyUpdates?.lastUpdatedAt,
    refreshRunning,
    tokenSession,
    openDialog: (kind, until) => openDialog(kind === 'deal' ? { kind } : { kind: 'refresh', pick: kind, until }),
    closeDialogs: () => {
      setDialog(null);
      picks.closeDialog();
    },
  });

  // Back from the deal's sign-in, the package is added, as the deal said (the star step comes first when the star is
  // missing). One on daily updates already opens nothing.
  useDealFollowUp(page, visitorPhaseOf(status, login, read), () => {
    if (!onDaily && login) {
      void picks.pick();
    }
  });

  const onClick = () => {
    if (status === 'loading') {
      return;
    }
    if (onDaily) {
      return openDialog({ kind: 'onDaily', yours: view === 'your-pick' });
    }
    if (!login) {
      return openDialog({ kind: 'deal' });
    }
    return picks.pick();
  };

  // The page this sign-in comes back to adds the package by itself, as the deal said.
  const signInFromDeal = () => {
    sendGAEvent('event', 'package_updates_dialog_cta', { kind: 'deal' });
    void startDealSignIn(page, IDENTITY_PROVIDER);
  };

  /** The dialog on screen; it stays until its action ends, whatever the state under it becomes. */
  const openDialogOf = () => {
    if (picks.dialog) {
      return <PickDialogs picks={picks} copy={copy} name={name} onCloseAutoFocus={focusBack} />;
    }

    const onClose = () => setDialog(null);
    const onOpenChange = (open: boolean) => !open && onClose();
    switch (dialog?.kind) {
      case 'deal':
        return (
          <RefreshDialog
            open
            onOpenChange={onOpenChange}
            message={packageDealOf(spelledName, repository)}
            primary={{ onClick: signInFromDeal }}
            onCloseAutoFocus={focusBack}
          />
        );
      case 'refresh':
        return (
          <RefreshDialog
            open
            onOpenChange={onOpenChange}
            message={PICK_MESSAGES[dialog.pick]}
            time={dialog.until ? timeLeftUntil(dialog.until) : undefined}
            primary={{ href: STAR_REPO_URL }}
            secondary={dialog.pick === 'starStep' ? { onClick: () => void refreshNow() } : undefined}
            onCloseAutoFocus={focusBack}
          />
        );
      case 'onDaily':
        return (
          <OnDailyDialog
            picks={picks}
            copy={copy}
            yours={dialog.yours}
            login={login}
            nextUpdateAt={onDaily ? facts?.nextUpdateAt : null}
            onRefresh={login ? () => void refreshNow() : undefined}
            onClose={onClose}
            onCloseAutoFocus={focusBack}
          />
        );
      default:
        return null;
    }
  };

  const busyLabel = waitLabel ?? (checking || picks.picking ? REFRESH_LABELS.checking : null);

  const label = onDaily ? (
    <>
      <Check className="size-4" aria-hidden />
      {PICK_LABELS.updatesDaily}
    </>
  ) : (
    <>
      {login ? PICK_LABELS.updateDaily : PACKAGE_REFRESH_LABELS.refresh}
      <RefreshCw className="size-4" aria-hidden />
    </>
  );

  const dailyText = useDailyUpdatesText(
    view === 'your-pick'
      ? copy.lines.yourPick
      : view === 'on-badge'
        ? PACKAGE_DAILY_NOTES.byBadge
        : PACKAGE_DAILY_NOTES.byPick,
    facts?.nextUpdateAt,
  );
  const hint = busyLabel !== null ? undefined : onDaily ? dailyText : login ? copy.lines.off : undefined;

  return (
    <div ref={ref} className="flex min-w-0 flex-col">
      <ButtonHint hint={hint} actsAtOnce={!onDaily}>
        <Button size="sm" variant="outline" className="w-full" onClick={onClick} disabled={busyLabel !== null}>
          {busyLabel !== null ? <BusyLabel label={busyLabel} /> : label}
        </Button>
      </ButtonHint>
      {openDialogOf()}
    </div>
  );
};
