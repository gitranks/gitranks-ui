'use client';

import { sendGAEvent } from '@next/third-parties/google';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { signIn, useSession } from 'next-auth/react';
import type { FC } from 'react';

import type { FetchUserDialogState, ProfileRefresh } from '../hooks/use-profile-refresh';
import { BadgeCheckStatus } from '@/components/badge/badge-check-status';
import { useBadgeCheck } from '@/components/badge/use-badge-check';
import { dealPageOf } from '@/components/shared/refresh/deal-sign-in';
import { RefreshDialog, type RefreshDialogAction } from '@/components/shared/refresh/refresh-dialog';
import {
  REFRESH_MESSAGES,
  type RefreshDialogKind,
  STAR_REPO_URL,
  STAR_STEP_REFRESH,
  withLogin,
  withoutBadgeCheck,
} from '@/components/shared/refresh/refresh-messages';
import { startDealSignIn } from '@/components/shared/refresh/start-deal-sign-in';
import { IDENTITY_PROVIDER, TOKEN_PROVIDER } from '@/lib/auth/auth-providers';
import { builderHref } from '@/lib/badge/builder-state';
import { timeLeftUntil } from '@/utils/format-time-left';

type FetchUserDialogProps = {
  refresh: ProfileRefresh;
  /** The profile's login in the URL, and as GitHub writes it. */
  login: string;
  shownLogin: string;
  onCloseAutoFocus: (event: Event) => void;
};

/** The dialog's words: the star step says what "I starred it" will do, and the deal drops a check it does not offer. */
const messageOf = (dialog: FetchUserDialogState) => {
  if (dialog.kind === 'starStep' && dialog.retry === 'refresh') {
    return STAR_STEP_REFRESH;
  }
  if (dialog.kind === 'deal' && !dialog.check) {
    return withoutBadgeCheck(REFRESH_MESSAGES.deal);
  }
  return REFRESH_MESSAGES[dialog.kind];
};

/** The Refresh button's dialogs. Always mounted, so what "Check my badge" found outlives a closed dialog. */
export const FetchUserDialog: FC<FetchUserDialogProps> = ({ refresh, login, shownLogin, onCloseAutoFocus }) => {
  const { mode, dialog, openDialog, closeDialog, claimDailyRefresh, startDailyUpdates } = refresh;
  const { data: session } = useSession();
  const router = useRouter();
  // "Check my badge" in the deal checks the profile on screen.
  const badgeCheck = useBadgeCheck('user', shownLogin);

  if (!dialog) {
    return null;
  }

  /**
   * Until a visitor can turn daily updates on here, "Get daily updates" leads to their own profile; signed out, to the
   * sign-in. Nothing while the session loads: read as signed out, it would offer the light sign-in to a token user.
   */
  const getDailyUpdates = () => {
    if (mode === 'loading') {
      return;
    }
    const ownLogin = session?.user?.githubLogin;
    if (!ownLogin) {
      return openDialog({ kind: 'deal', check: false });
    }
    closeDialog();
    router.push(`/profile/${encodeURIComponent(ownLogin)}`);
  };

  /** The badge builder, on a developer's badges: the visitor's own when signed in. */
  const makeBadge = () => {
    closeDialog();
    router.push(builderHref({ kind: 'user', name: session?.user?.githubLogin ?? '' }) as Route);
  };

  const signInWithToken = { onClick: () => void signIn(TOKEN_PROVIDER) };
  // The page this sign-in comes back to takes the next step by itself.
  const signInFromDeal = () => void startDealSignIn(dealPageOf('profile', login), IDENTITY_PROVIDER);
  const primaries: Record<RefreshDialogKind, RefreshDialogAction> = {
    signIn: { onClick: () => void signIn(IDENTITY_PROVIDER) },
    deal: { onClick: signInFromDeal },
    starStep: { href: STAR_REPO_URL },
    used: signInWithToken,
    manualUsed: signInWithToken,
    ownBadge: { onClick: startDailyUpdates },
    otherProfile: signInWithToken,
    fetchOther: signInWithToken,
    signInAgain: signInWithToken,
    signInAgainToFetch: signInWithToken,
    blocked: { href: STAR_REPO_URL },
    whyDailyOwner: { onClick: getDailyUpdates },
    whyDailyBadge: { onClick: makeBadge },
  };
  const { kind, until, retry } = dialog;
  const primary = primaries[kind];
  const checksBadge = kind === 'deal' && dialog.check;

  return (
    <RefreshDialog
      open
      onOpenChange={(open) => !open && closeDialog()}
      message={withLogin(messageOf(dialog), shownLogin)}
      time={until ? timeLeftUntil(until) : undefined}
      primary={{
        ...primary,
        onClick: () => {
          sendGAEvent('event', 'refresh_dialog_cta', { kind });
          primary.onClick?.();
        },
      }}
      secondary={
        kind === 'starStep' ? { onClick: retry === 'start' ? startDailyUpdates : claimDailyRefresh } : undefined
      }
      onCloseAutoFocus={onCloseAutoFocus}
      onNoteAction={checksBadge ? badgeCheck.check : undefined}
      noteStatus={
        checksBadge ? (
          <BadgeCheckStatus kind="user" name={shownLogin} result={badgeCheck.result} checking={badgeCheck.checking} />
        ) : undefined
      }
    />
  );
};
