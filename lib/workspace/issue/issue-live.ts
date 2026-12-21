import type { LiveStatus } from '@/lib/workspace/contribute.types';

/** What a list row knows of its issue as it is now, and what it tells the list. */
export type IssueLive = {
  status: LiveStatus;
  attemptId: string | null;
  /** A Skip found the issue taken: the row turns taken and leaves. */
  onTaken?: () => void;
  /** The user skipped it: it is not asked about again. */
  onSkipped?: () => void;
  /** Its Start found the issue gone and says why: the row leaves as a taken one does, its status kept. */
  onFold?: () => void;
};

/** The issue is no longer free: its controls are off, and the card is dimmed. */
export const isGone = (status: LiveStatus | undefined) => !!status && status !== 'AVAILABLE';
