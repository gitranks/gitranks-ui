import type { RepoOutReason } from './follow-up-format';
import type { UserMove } from './next-step';
import type { NeedsYouKind } from './pr-moves.types';
import type { RunTrouble } from './reply-trouble';
import type { ContributePrSignal, ContributeReplyDraft } from '@/lib/workspace/contribute.types';
import type {
  ContributePrFixFieldsFragment,
  ContributePrIssueFieldsFragment,
} from '@/lib/workspace/graphql/attempt.generated';
import type { ActionId } from '@/lib/workspace/pull-request/hard-stop';
import type { BounceWords } from '@/lib/workspace/pull-request/submit-bounce';
import type { ContributePrSignalKind } from '@/types/generated/graphql';

export type SessionRef = 'first' | `run:${string}` | 'next' | 'proof';

export type MoveKind = NeedsYouKind | 'threads' | 'run-recommended' | 'retry';

export type CardKind =
  | 'review'
  | 'own-review'
  | 'grant'
  | 'autopilot'
  | 'retry'
  | 'run-ready'
  | 'run-autopilot'
  | 'reply-failed'
  | 'replies'
  | 'next-run'
  | 'found'
  | 'rules'
  | 'dco'
  | 'agreement'
  | 'stopped'
  | 'repo-out'
  | 'silent'
  | 'conversation'
  | 'check-yours'
  | 'proof';

export type MoveTone = 'violet' | 'amber' | 'red';

/** Why no run may take what waits: the PR was opened by hand, the repo said no, or a maintainer stopped our work. */
/** Why no run of ours may start: opened by hand, the repo said no, a maintainer stopped it, or a Learn pull request. */
export type NoRun = 'hand' | 'said-no' | 'stopped' | 'own-agent';

/** One rule the open pull request breaks, as the rules card lists it. `failed`: a one-click fix for it did not go. */
export type RuleItem = {
  kind: 'title' | 'description' | 'changelog' | 'cla';
  /** The rule's issue; null for a title the repo's check flags with no rule read (a signal alone). */
  issue: ContributePrIssueFieldsFragment | null;
  failed: boolean;
};

/** A run that ended and is the next step's to tell: what it found or why it stopped. */
export type RunVariant = 'ready' | 'tests' | 'blocked' | 'bounced' | 'branch-conflict' | 'older';

export type MoveData =
  | { card: 'review'; attemptId: string; bounce: BounceWords | null }
  | { card: 'own-review'; attemptId: string; bounce: BounceWords | null; leftLabel: string | null }
  | { card: 'grant'; attemptId: string; round: number | null; reason: string; run: boolean }
  | { card: 'autopilot'; attemptId: string; at: string | null | undefined }
  | { card: 'retry'; attemptId: string; retry: 'BOOST' | 'OVERRIDE' }
  | { card: 'run-ready'; attemptId: string; round: number | null; variant: RunVariant; commits: number }
  | { card: 'run-autopilot'; attemptId: string; round: number | null; at: string | null | undefined }
  | {
      card: 'reply-failed';
      runId: string;
      round: number | null;
      trouble: RunTrouble;
      pushed: boolean;
      /** Replies the run's plan gave back: its first reply did not reach its thread. */
      heldBack: ContributeReplyDraft[];
    }
  | { card: 'replies'; runId: string; round: number | null; drafts: ContributeReplyDraft[] }
  | {
      card: 'next-run';
      round: number;
      /** No run may add: the card sends the user to GitHub. */
      noRun: NoRun | null;
      signals: ContributePrSignal[];
      kinds: ContributePrSignalKind[];
      threads: number;
      note: string;
    }
  | (Extract<UserMove, { kind: 'agreement' }> & { card: 'agreement' })
  | { card: 'rules'; items: RuleItem[]; fix: ContributePrFixFieldsFragment | null }
  | { card: 'dco'; variant: 'ours' | 'failed' | 'sent' | 'by-hand'; fix: ContributePrFixFieldsFragment | null }
  | (Extract<UserMove, { kind: 'found' }> & { card: 'found' })
  | (Extract<UserMove, { kind: 'stopped' }> & { card: 'stopped'; round: number; noRun: NoRun | null })
  | { card: 'repo-out'; reason: RepoOutReason | null; at: string }
  | { card: 'silent'; closesOn: string | null; at: string }
  | { card: 'conversation'; at: string }
  | { card: 'check-yours'; detail: string | null; round: number | null; at: string }
  | (Extract<UserMove, { kind: 'proof' }> & { card: 'proof'; round: number; mayStart: boolean });

export type Move = {
  card: CardKind;
  /** Every kind the card covers here; `kinds[0]` is its `?move=` id. */
  kinds: MoveKind[];
  session: SessionRef;
  tone: MoveTone;
  /** "Run 2 · ready for you", "Title rule". */
  kindLine: string;
  /** The card's title. */
  title: string;
  /** The row's pill: "First attempt", "Run 2", "Next step", "Proof". */
  chip: string;
  /** The controls' actions, as a hard stop reads them. */
  actions: ActionId[];
  data: MoveData;
};
