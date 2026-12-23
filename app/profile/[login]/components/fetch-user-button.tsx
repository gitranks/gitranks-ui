'use client';

import { Check, RefreshCw } from 'lucide-react';
import { useParams } from 'next/navigation';
import { Children, type ComponentProps, cloneElement, type FC, type ReactElement, type ReactNode } from 'react';

import { useProfileRefresh } from '../hooks/use-profile-refresh';
import { FetchUserDialog } from './fetch-user-dialog';
import { useDailyUpdatesText } from '@/components/daily-updates/daily-updates-line';
import { ButtonHint } from '@/components/shared/button-hint';
import { BusyLabel } from '@/components/shared/refresh/busy-label';
import { DAILY_UPDATES_LINES, fillLogin, REFRESH_LABELS } from '@/components/shared/refresh/refresh-messages';
import { useFocusBack } from '@/components/shared/refresh/use-focus-back';
import { CHECK_INTERVAL } from '@/components/shared/refresh/use-refresh-watch';
import { Button } from '@/components/ui/button';
import { type DailyUpdatesFacts, profileUpdatesViewOf } from '@/lib/daily-updates/daily-updates-view';
import { cn } from '@/lib/utils';
import type { UserFetchingStatus } from '@/types/generated/graphql';

type FetchUserButtonProps = {
  className?: string;
  fetchingStatus?: UserFetchingStatus | null;
  fetchingUpdatedAt?: number | null;
  children: ReactElement<ComponentProps<'button'>>;
  /** The label on the user's own profile while today's refresh on our token is unused. */
  dailyLabel?: ReactNode;
  /** The profile's daily updates, as the page's data has them; `null` or missing while it is not on them. */
  dailyUpdates?: DailyUpdatesFacts;
  /** The profile's login as GitHub writes it, for the copy; the URL's spelling when missing. */
  profileLogin?: string;
  /** Offers the owner their daily updates on their own profile, once the API says they are open to them. */
  ownerStates?: boolean;
  /**
   * GitRanks has no such profile yet: the press fetches it for the first time. Signed out it opens today's sign-in, not
   * the deal (daily updates, and a badge with "Check my badge" as the way without a star); on someone else's profile it
   * says the fetch needs the visitor's own token, not why a refresh does; and once that token's sign-in ended, the
   * window names this button.
   */
  missing?: boolean;
};

export const FetchUserButton: FC<FetchUserButtonProps> = ({
  fetchingStatus,
  fetchingUpdatedAt,
  className,
  children,
  dailyLabel,
  dailyUpdates,
  profileLogin,
  ownerStates = false,
  missing = false,
}) => {
  const { login } = useParams<{ login: string }>();
  const shownLogin = profileLogin ?? login;
  const refresh = useProfileRefresh({ login, fetchingStatus, fetchingUpdatedAt, ownerStates, missing });
  const { mode, viewer, open, manual, busyLabel, elapsed, openDialog, startDailyUpdates } = refresh;
  const view = profileUpdatesViewOf(mode, dailyUpdates, viewer);
  const { ref, focusBack } = useFocusBack();

  // While the session loads a press does nothing, as Refresh: read as signed out, the dialog would offer the light
  // sign-in to a token user, and taking it would swap their token session for a light one.
  const onUpdatesDailyClick = () => {
    if (mode === 'loading') {
      return;
    }
    openDialog({ kind: view === 'visitor-on-badge' ? 'whyDailyBadge' : 'whyDailyOwner' });
  };

  const onRefreshClick = () => {
    switch (mode) {
      case 'loading':
        return;
      case 'signed-out':
        return openDialog(missing ? { kind: 'signIn' } : { kind: 'deal', check: true });
      case 'other':
        return openDialog({ kind: missing ? 'fetchOther' : 'otherProfile' });
      case 'token':
        return refresh.fetchUser();
      case 'daily':
        if (manual?.nextAt && new Date(manual.nextAt).getTime() > Date.now()) {
          return openDialog({ kind: open ? 'manualUsed' : 'used', until: manual.nextAt });
        }
        return refresh.claimDailyRefresh();
    }
  };

  const child = Children.only(children);
  const idleLabel =
    view === 'owner-on' ? (
      <>
        {REFRESH_LABELS.refreshNow}
        <RefreshCw className="size-4" />
      </>
    ) : mode === 'daily' && manual?.available && dailyLabel ? (
      dailyLabel
    ) : (
      child.props.children
    );
  const childWithOnClick = cloneElement(child, {
    onClick: onRefreshClick,
    disabled: busyLabel !== null,
    children: busyLabel !== null ? <BusyLabel label={busyLabel} /> : idleLabel,
  });

  // Someone else's profile that updates every day: the press says why. A fetch in flight keeps today's button.
  const idle = busyLabel === null;
  const updatesDaily = (view === 'visitor-on-owner' || view === 'visitor-on-badge') && idle;
  // The owner's own profile with nothing to refresh now: the press says why.
  const ownerDailyOn = (view === 'owner-manual-used' || view === 'owner-on-badge-only') && idle;

  // What the grey lines under the button used to say, now its hint.
  const ownerDailyOnText = useDailyUpdatesText(
    view === 'owner-on-badge-only' ? DAILY_UPDATES_LINES.ownerBadge : '',
    view === 'owner-on-badge-only' ? dailyUpdates?.nextUpdateAt : manual?.nextAt,
  );
  const ownerOnText = useDailyUpdatesText(DAILY_UPDATES_LINES.ownerOn, dailyUpdates?.nextUpdateAt);
  const visitorText = useDailyUpdatesText(
    view === 'visitor-on-badge' ? DAILY_UPDATES_LINES.byBadge : fillLogin(DAILY_UPDATES_LINES.byOwner, shownLogin),
    dailyUpdates?.nextUpdateAt,
  );

  const ownerButtons =
    view === 'owner-off' && idle ? (
      <ButtonHint
        hint={manual?.available === false ? DAILY_UPDATES_LINES.ownerOffUsed : DAILY_UPDATES_LINES.ownerOff}
        actsAtOnce
      >
        <Button type="button" size="sm" className={child.props.className} onClick={startDailyUpdates}>
          {REFRESH_LABELS.startDaily}
          <RefreshCw className="size-4" />
        </Button>
      </ButtonHint>
    ) : ownerDailyOn ? (
      <ButtonHint hint={ownerDailyOnText}>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className={child.props.className}
          onClick={() =>
            view === 'owner-on-badge-only'
              ? openDialog({ kind: 'ownBadge' })
              : openDialog({ kind: 'manualUsed', until: manual?.nextAt ?? undefined })
          }
        >
          <Check className="size-4" aria-hidden />
          {REFRESH_LABELS.dailyOn}
        </Button>
      </ButtonHint>
    ) : view === 'owner-on' && idle ? (
      <ButtonHint hint={ownerOnText} actsAtOnce>
        {childWithOnClick}
      </ButtonHint>
    ) : null;

  return (
    <div ref={ref} className={cn('flex min-w-0 flex-col gap-2', className)}>
      {ownerButtons ??
        (updatesDaily ? (
          <ButtonHint hint={visitorText}>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className={child.props.className}
              onClick={onUpdatesDailyClick}
            >
              <Check className="size-4" aria-hidden />
              {REFRESH_LABELS.updatesDaily}
            </Button>
          </ButtonHint>
        ) : (
          childWithOnClick
        ))}
      <FetchUserDialog refresh={refresh} login={login} shownLogin={shownLogin} onCloseAutoFocus={focusBack} />
      {/* The profile page shows no countdown (the busy label says it is fetching); the not-found page's big button keeps it. */}
      {elapsed !== null && !ownerStates && (
        <div className="text-xs text-muted-foreground">
          Next check in {Math.floor((CHECK_INTERVAL - (elapsed % CHECK_INTERVAL)) / 1000)} s
        </div>
      )}
    </div>
  );
};

export const FetchUserButtonForNotFoundPage: FC<Omit<FetchUserButtonProps, 'children'>> = (props) => {
  return (
    <FetchUserButton {...props} missing>
      <Button size="lg">Fetch profile from GitHub</Button>
    </FetchUserButton>
  );
};

export const FetchUserButtonForProfilePage: FC<Omit<FetchUserButtonProps, 'children'>> = (props) => {
  return (
    <FetchUserButton
      {...props}
      ownerStates
      className={cn('min-w-0', props.className)}
      dailyLabel={
        <>
          {REFRESH_LABELS.dailyAvailable}
          <RefreshCw className="size-4" />
        </>
      }
    >
      <Button size="sm" className="w-full">
        Refresh
        <RefreshCw className="size-4" />
      </Button>
    </FetchUserButton>
  );
};
