import type { Route } from 'next';

import type { Tone } from './attempt-format';
import type {
  ContributeAttempt,
  ContributeContribution,
  ContributeReplyWaiting,
} from '@/lib/workspace/contribute.types';
import type { ContributePrSignalKind } from '@/types/generated/graphql';

/** What a row is about, one per reason Needs you lists. */
export type NeedsYouKind =
  | 'key'
  | 'grant'
  | 'autopilot'
  | 'review'
  | 'own-review'
  | 'run-ready'
  | 'run-autopilot'
  | 'changes'
  | 'comment'
  | 'check'
  | 'replies'
  | 'reply-failed'
  | 'conversation'
  | 'check-yours'
  | 'agreement'
  | 'cla'
  | 'title'
  | 'description'
  | 'changelog'
  | 'bot'
  | 'proof'
  | 'proof-working'
  | 'proof-review'
  | 'proof-failed'
  | 'proof-posted'
  | 'run-found'
  | 'run-stopped'
  | 'push-failed'
  | 'dco'
  | 'silent'
  | 'repo-out'
  | 'fix-failed'
  | 'other'
  | 'working'
  | 'own-working'
  | 'pushed'
  | 'signing-off';

/** The row's button: a page of ours, or GitHub (`copy`: text put on the clipboard first, the comment to post). */
export type NeedsYouAction =
  | { label: string; href: Route; aria: string }
  | { label: string; external: string; copy?: string; aria: string };

/**
 * The row's small second action: a page of ours, or "I signed it": the signals of `kinds` marked handled. `all`: they
 * are every signal on the pull request, so an API that does not take `kinds` yet clears the same; never for a
 * conversation comment or the checks only the user can clear, which always name their own kind.
 */
export type NeedsYouSecondary =
  | { label: string; href: Route }
  | { label: string; handled: { prId: string; prNumber: number; kinds: ContributePrSignalKind[]; all: boolean } };

export type NeedsYouItem = {
  key: string;
  kind: NeedsYouKind;
  tone: Tone;
  pill: string;
  /** `repo · PR #12`, `repo · issue #871`, `Claude key …k3Qa`. */
  where: string | null;
  title: string | null;
  /** The user's move in one sentence (a working row: what the run does). Untrusted parts are plain text. */
  move: string;
  /** The other things waiting on the same pull request: "and 2 more". */
  more: number;
  /** Null while nothing is for the user to do (the sign-off being sent). */
  action: NeedsYouAction | null;
  secondary: NeedsYouSecondary | null;
  /** A run under way: a live dot, an outline button, not counted. */
  working: boolean;
};

/** One reason waiting on an open pull request, before the first of them is chosen to lead its row. */
export type Candidate = Pick<NeedsYouItem, 'kind' | 'tone' | 'pill' | 'move' | 'action' | 'secondary'> & { at: number };

/** A pull request whose page holds what to do next: what the reads found, and the replies waiting on it. */
export type PrContext = {
  pr: ContributeContribution;
  /** The reply drafts on it the user can approve now. */
  drafts: ContributeReplyWaiting[];
  /** The follow-ups read (in flight, or listed), to name a run's number and step. */
  runs: ContributeAttempt[];
  now: Date;
};
