'use client';

import type { FC } from 'react';

import {
  fillName,
  ON_DAILY_DIALOG,
  PICK_MESSAGES,
  PICKS_MAX,
  type PickCopy,
  type PicksDialogCopy,
} from './pick-messages';
import { PicksDialog } from './picks-dialog';
import type { PicksState } from './use-picks';
import { RefreshDialog } from '@/components/refresh-dialogs/refresh-dialog';
import { fillTime, STAR_REPO_URL } from '@/components/refresh-dialogs/refresh-messages';
import { nextUpdateText } from '@/lib/daily-updates/daily-updates-view';
import { timeLeftUntil } from '@/utils/format-time-left';

type PickDialogsProps = {
  picks: PicksState;
  copy: PickCopy;
  /** What the page picks, as the dialogs name it. */
  name: string;
  onCloseAutoFocus: (event: Event) => void;
};

/** The dialog of a pick, while one is on screen: its star step or block, the full note, or the daily limit. */
export const PickDialogs: FC<PickDialogsProps> = ({ picks, copy, name, onCloseAutoFocus }) => {
  const { dialog } = picks;
  const onOpenChange = (open: boolean) => !open && picks.closeDialog();

  switch (dialog?.kind) {
    case 'pick':
      return (
        <RefreshDialog
          open
          onOpenChange={onOpenChange}
          message={PICK_MESSAGES[dialog.pick]}
          time={dialog.until ? timeLeftUntil(dialog.until) : undefined}
          primary={{ href: STAR_REPO_URL }}
          secondary={dialog.pick === 'starStep' ? { onClick: picks.pick } : undefined}
          onCloseAutoFocus={onCloseAutoFocus}
        />
      );
    case 'allPicksUsed': {
      const full = copy.dialogs.allPicksUsed;
      return (
        <PicksDialog
          open
          onOpenChange={onOpenChange}
          copy={{ ...full, paragraph: fillName(full.paragraph ?? '', name) }}
          picks={picks.picks}
          onRemove={picks.remove}
          removing={picks.removing}
          // Once one is removed, "Done" picks this one.
          onPrimary={() => (picks.picks.length < PICKS_MAX ? picks.pick() : picks.closeDialog())}
          onCloseAutoFocus={onCloseAutoFocus}
        />
      );
    }
    case 'dailyLimit': {
      const limit = copy.dialogs.dailyLimit;
      return (
        <PicksDialog
          open
          onOpenChange={onOpenChange}
          copy={{ ...limit, paragraph: fillTime(limit.paragraph ?? '', timeLeftUntil(dialog.until)) }}
          onPrimary={picks.closeDialog}
          onCloseAutoFocus={onCloseAutoFocus}
        />
      );
    }
    default:
      return null;
  }
};

type OnDailyDialogProps = {
  picks: PicksState;
  copy: PickCopy;
  /** With the visitor's list: it was their pick when the dialog opened. */
  yours: boolean;
  /** The visitor's own login, first in their list. */
  login?: string;
  /** When next; `null` once it does not update every day any more: its own pick can be removed here. */
  nextUpdateAt?: string | null;
  /** "Refresh now", when the visitor may ask for one; without it the dialog only closes. */
  onRefresh?: () => void;
  onClose: () => void;
  onCloseAutoFocus: (event: Event) => void;
};

/** "Updates daily", pressed: when next, "Refresh now", and on the visitor's own pick their list. */
export const OnDailyDialog: FC<OnDailyDialogProps> = ({
  picks,
  copy,
  yours,
  login,
  nextUpdateAt,
  onRefresh,
  onClose,
  onCloseAutoFocus,
}) => {
  const own = copy.dialogs.yourDailyUpdates;
  const buttons = onRefresh
    ? { primary: ON_DAILY_DIALOG.refresh, secondary: ON_DAILY_DIALOG.close }
    : { primary: yours ? own.primary : ON_DAILY_DIALOG.done };
  const dialogCopy: PicksDialogCopy = yours
    ? { title: own.title, paragraph: own.paragraph, ...buttons }
    : { title: copy.onDailyTitle, ...buttons };

  return (
    <PicksDialog
      open
      onOpenChange={(open) => !open && onClose()}
      copy={dialogCopy}
      lead={nextUpdateText(nextUpdateAt, Date.now())}
      {...(yours
        ? {
            picks: picks.picks,
            profileLogin: login,
            showLeft: true,
            onRemove: picks.remove,
            removing: picks.removing,
          }
        : { removing: null })}
      onPrimary={onRefresh ?? onClose}
      onCloseAutoFocus={onCloseAutoFocus}
    />
  );
};
