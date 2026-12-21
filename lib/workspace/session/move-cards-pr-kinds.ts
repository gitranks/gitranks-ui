import type { Move, MoveKind, NoRun, RuleItem } from './contribution-moves.types';
import { addressTitleOf, PILLS, PROOF_TITLES, ruleItemTitleOf } from './move-card-words';
import { contributionOf, type NextStep, nextStepOf, type UserMove } from './next-step';
import { candidatesOf, FIXED_BY } from './pr-moves';
import type { Candidate, NeedsYouKind } from './pr-moves.types';
import { waitingThreadsOf } from './sessions';
import type { ContributeAttemptDetail, ContributeView } from '@/lib/workspace/contribute.types';
import type {
  ContributePrFixFieldsFragment,
  ContributePrIssueFieldsFragment,
} from '@/lib/workspace/graphql/attempt.generated';
import type { ActionId } from '@/lib/workspace/pull-request/hard-stop';
import { agentConnectedOf, type ProofStage } from '@/lib/workspace/pull-request/proof';
import type { ContributePrSignalKind } from '@/types/generated/graphql';

/**
 * One function per card an open pull request can hold: the card with its slot, or null when nothing of its kind waits.
 * Each reads the pull request once read (`readCardsOf`). `move-cards-pr.ts` holds their order. Pure.
 */

/** The kinds of the next-run card, in its `?move=` order. */
const RUN_KINDS: MoveKind[] = ['changes', 'comment', 'check', 'other', 'threads', 'run-recommended'];
/** The rules card's kinds, in its `?move=` order. */
const RULE_KINDS: MoveKind[] = ['title', 'description', 'changelog'];
const PROOF_ROWS: NeedsYouKind[] = ['proof', 'proof-review', 'proof-failed', 'proof-working', 'proof-posted'];
const FOUND_KINDS: NeedsYouKind[] = ['bot', 'run-found'];

/** What the page knows of the pull request when it builds its cards. */
export type PrCardsInput = {
  first: ContributeAttemptDetail;
  view: ContributeView;
  now: Date;
  mayStart: boolean;
  noRun: NoRun | null;
  blocked: ReadonlySet<ActionId>;
  signingOff: boolean;
  round: number;
  /** The person's own agent makes the changes: what a run would take is that agent's, and no card starts a run of ours. */
  ownAgent?: boolean;
};

/** A PR move's card, from Needs you's reasons on the open pull request, in their order. */
export type PrCard = { slot: number; move: Move };

/** The pull request as the cards read it: Needs you's rows, the next step, and where each row stands. */
type CardRead = PrCardsInput & {
  ownAgent: boolean;
  candidates: Candidate[];
  step: NextStep;
  /** Each row's kind, a fix that failed read as what it fixed. */
  present: NeedsYouKind[];
  slotOf: (kind: NeedsYouKind) => number;
  /** Where the reply moves go: after the run's reasons Needs you lists first. */
  replySlot: number;
  fix: ContributePrFixFieldsFragment | null;
  /** The kind the failed fix stands for. */
  fixedKind: NeedsYouKind | undefined;
};

export type Card = (read: CardRead) => PrCard | null;

/** Null before the attempt has a pull request. */
export function readCardsOf(input: PrCardsInput): CardRead | null {
  const { first, view, now } = input;
  const pr = contributionOf(first);
  if (!pr) return null;
  const candidates = candidatesOf({ pr, drafts: [], runs: [], now });
  const fix = first.prFix ?? null;
  const fixedKind = fix?.state === 'FAILED' ? FIXED_BY[fix.kind] : undefined;
  const present = candidates.map(({ kind }) => (kind === 'fix-failed' && fixedKind ? fixedKind : kind));
  const afterRun = present.findIndex((kind) => !['changes', 'comment', 'check'].includes(kind));
  return {
    ...input,
    ownAgent: input.ownAgent ?? false,
    candidates,
    step: nextStepOf(first, agentConnectedOf(view), now),
    present,
    slotOf: (kind) => present.indexOf(kind),
    replySlot: (afterRun < 0 ? present.length : afterRun) - 0.5,
    fix,
    fixedKind,
  };
}

/** What every card of the next step shares. */
const NEXT: Pick<Move, 'session' | 'chip'> = { session: 'next', chip: 'Next step' };

/** The user's own move of a kind, as the next step holds it. */
const userMoveOf = <K extends UserMove['kind']>({ step }: CardRead, kind: K) =>
  step.user.find((move): move is Extract<UserMove, { kind: K }> => move.kind === kind);

const signalled = ({ first }: CardRead, kind: ContributePrSignalKind) =>
  (first.needsYou?.signals ?? []).some((signal) => signal.kind === kind);

/** The next run's title where a run may start. */
function runTitleOf(lead: MoveKind, { first, round }: CardRead): string {
  const threads = waitingThreadsOf(first);
  switch (lead) {
    case 'changes':
    case 'threads':
      return threads.length ? addressTitleOf(threads) : `Start run ${round} on the requested changes`;
    case 'comment':
      return `Start run ${round} on the new comment`;
    case 'check':
      return `Start run ${round} on the failing ${failingOf(first).includes(', ') ? 'checks' : 'check'}`;
    case 'other':
      return `Start run ${round} to look at it`;
    default:
      return `Start run ${round}`;
  }
}

/** Its title where none may: what the user does on GitHub. */
function githubTitleOf(lead: MoveKind, { first }: CardRead): string {
  switch (lead) {
    case 'changes':
      return 'Make the requested changes on GitHub';
    case 'comment':
      return 'Reply to the new comment on GitHub';
    case 'check':
      return `Fix ${failingOf(first)} on your branch`;
    default:
      return 'See what changed on GitHub';
  }
}

const failingOf = (first: ContributeAttemptDetail) =>
  first.needsYou?.signals.find(({ kind }) => kind === 'CHECK_FAILED')?.detail?.trim() || 'A check';

/**
 * Where the next run stands: at its first reason. Comments alone, and a run recommended alone, have no row of their own
 * (and no failing check beside them, which would lead): they come just before the replies.
 */
function runSlotOf(lead: MoveKind, { slotOf, replySlot }: CardRead): number {
  if (lead === 'threads') return replySlot - 0.25;
  if (lead === 'run-recommended') return replySlot - 0.4;
  return slotOf(lead as NeedsYouKind);
}

/** The next run: one card for everything a run would act on. */
export const nextRunCard: Card = (read) => {
  const { first, present, mayStart, ownAgent, noRun, round, step } = read;
  const threads = waitingThreadsOf(first).length;
  const kinds: MoveKind[] = (['changes', 'comment', 'check', 'other'] as const).filter((kind) =>
    present.includes(kind),
  );
  if (mayStart && threads && !kinds.includes('changes') && !kinds.includes('comment')) kinds.push('threads');
  if (mayStart && !kinds.length && first.followUps?.recommended) kinds.push('run-recommended');
  if (!kinds.length) return null;
  const ordered = RUN_KINDS.filter((kind) => kinds.includes(kind));
  const lead = ordered[0];
  return {
    slot: runSlotOf(lead, read),
    move: {
      ...NEXT,
      card: 'next-run',
      kinds: ordered,
      tone: mayStart ? 'violet' : 'amber',
      kindLine: PILLS[lead] ?? 'Next run',
      title: !mayStart
        ? githubTitleOf(lead, read)
        : ownAgent
          ? 'Ask your agent to make the change'
          : runTitleOf(lead, read),
      actions: !mayStart || ownAgent ? [] : ['start_run'],
      data: {
        card: 'next-run',
        round,
        noRun: mayStart ? null : (noRun ?? 'stopped'),
        signals: step.run.signals,
        kinds: step.run.kinds,
        threads,
        note: step.run.note,
      },
    },
  };
};

/** A comment in the conversation: the user's alone, no run for it. */
export const conversationCard: Card = (read) => {
  const talk = userMoveOf(read, 'conversation');
  if (!talk) return null;
  return {
    slot: read.slotOf('conversation'),
    move: {
      ...NEXT,
      card: 'conversation',
      kinds: ['conversation'],
      tone: 'amber',
      kindLine: 'Conversation comment',
      title: 'Read the new comment on the pull request',
      actions: [],
      data: { card: 'conversation', at: talk.at },
    },
  };
};

/** The checks only the user can clear: theirs alone, no run for them. */
export const checkYoursCard: Card = (read) => {
  const yours = userMoveOf(read, 'check-yours');
  if (!yours) return null;
  return {
    slot: read.slotOf('check-yours'),
    move: {
      ...NEXT,
      card: 'check-yours',
      kinds: ['check-yours'],
      tone: 'amber',
      kindLine: 'Check only you can clear',
      title: 'Clear the failing checks yourself',
      actions: [],
      data: { card: 'check-yours', detail: yours.detail, round: yours.round, at: yours.at },
    },
  };
};

/** The agreement: a comment that signs it, or a page. */
export const agreementCard: Card = (read) => {
  const agreement = userMoveOf(read, 'agreement');
  if (!agreement) return null;
  const { signComment, agreement: name } = agreement;
  const kind = signComment ? 'agreement' : 'cla';
  return {
    slot: read.slotOf(kind),
    move: {
      ...NEXT,
      card: 'agreement',
      kinds: [kind],
      tone: 'amber',
      kindLine: signComment ? 'Agreement to sign' : `${name} to sign`,
      title: signComment ? `Sign the ${name} with a comment` : `Sign the ${name}`,
      actions: [],
      data: { ...agreement, card: 'agreement' },
    },
  };
};

/** The rules broken: the title, the description, the changelog, a CLA rule with no CLA signal. */
function ruleItemsOf(read: CardRead): RuleItem[] {
  const issueOf = (kind: ContributePrIssueFieldsFragment['kind']) =>
    read.first.prIssues?.find((issue) => issue.kind === kind) ?? null;
  const title = issueOf('TITLE');
  const template = issueOf('TEMPLATE');
  const changelog = issueOf('CHANGELOG');
  const cla = signalled(read, 'CLA') ? null : issueOf('CLA');
  const items: RuleItem[] = [];
  if (title || signalled(read, 'TITLE')) items.push({ kind: 'title', issue: title, failed: false });
  if (template) items.push({ kind: 'description', issue: template, failed: false });
  if (changelog) items.push({ kind: 'changelog', issue: changelog, failed: false });
  if (cla) items.push({ kind: 'cla', issue: cla, failed: false });
  return items.map((item) => ({ ...item, failed: item.kind === read.fixedKind }));
}

/** The rules on one card; a fix that failed shows in the place of its rule. */
export const rulesCard: Card = (read) => {
  const { first, fix, fixedKind, slotOf, replySlot } = read;
  const items = ruleItemsOf(read);
  if (!items.length) return null;
  const failedKind = fixedKind && RULE_KINDS.includes(fixedKind) ? fixedKind : null;
  const ruleKinds: MoveKind[] = RULE_KINDS.filter((kind) => items.some((item) => item.kind === kind));
  if (failedKind) ruleKinds.push('fix-failed');
  const claOnly = !ruleKinds.length;
  const kinds: MoveKind[] = claOnly ? ['cla'] : ruleKinds;
  const agreementName = first.conventions?.cla?.agreement ?? 'CLA';
  const sending = !!fix && fix.kind !== 'SIGN_OFF' && fix.state === 'SENDING';
  const title = slotOf('title');
  return {
    slot: claOnly ? (title >= 0 ? title : replySlot + 0.4) - 0.1 : slotOf(kinds[0] as NeedsYouKind),
    move: {
      ...NEXT,
      card: 'rules',
      kinds,
      tone: failedKind ? 'red' : 'amber',
      kindLine: claOnly
        ? `${agreementName} to sign`
        : failedKind && kinds[0] === failedKind
          ? 'A fix failed'
          : (PILLS[kinds[0]] ?? 'Repo rules'),
      title:
        items.length === 1
          ? ruleItemTitleOf(items[0], agreementName)
          : `The pull request breaks ${items.length} of the repo's rules`,
      actions: ['retitle', 'edit_description', 'fix_changelog', 'fix_link'],
      data: { card: 'rules', items, fix: sending || failedKind ? fix : null },
    },
  };
};

/** The stages of a proof that make a card, and the action each one's card is dropped without. */
const PROOF_CARDS: Partial<Record<ProofStage, { kind: MoveKind; needs?: ActionId }>> = {
  'not-connected': { kind: 'proof' },
  connected: { kind: 'proof' },
  review: { kind: 'proof-review', needs: 'post_proof' },
  cannot: { kind: 'proof-review', needs: 'proof_reply' },
  'fix-broken': { kind: 'proof-review', needs: 'proof_fix' },
  unreadable: { kind: 'proof-review' },
  failed: { kind: 'proof-failed', needs: 'retry_proof' },
};

/** The proof, held by the proof's own session, shown on the next step. */
export const proofCard: Card = (read) => {
  const { candidates, replySlot, round, mayStart, ownAgent, blocked } = read;
  const proof = userMoveOf(read, 'proof');
  const card = proof && PROOF_CARDS[proof.stage];
  if (!card || (card.needs && blocked.has(card.needs))) return null;
  const slot = candidates.findIndex(({ kind }) => PROOF_ROWS.includes(kind));
  return {
    slot: slot >= 0 ? slot : replySlot + 0.6,
    move: {
      card: 'proof',
      kinds: [card.kind],
      session: 'proof',
      tone: proof.stage === 'fix-broken' || proof.stage === 'failed' ? 'red' : 'amber',
      kindLine: PILLS[card.kind] ?? 'Proof',
      title: PROOF_TITLES[proof.stage] ?? 'Prove the fix on your machine',
      chip: 'Proof',
      actions: ['post_proof', 'retry_proof', 'proof_reply', 'proof_fix'],
      data: { ...proof, card: 'proof', round, mayStart: mayStart && !ownAgent },
    },
  };
};

/** What a bot or a run left the user: one card, one "I've done it". */
export const foundCard: Card = (read) => {
  const found = userMoveOf(read, 'found');
  const kinds = FOUND_KINDS.filter((kind) => read.present.includes(kind));
  if (!found || !kinds.length) return null;
  const by = found.bot?.by ?? 'the review bot';
  const runName = found.run?.round ? `run ${found.run.round}` : 'the last run';
  return {
    slot: read.slotOf(kinds[0]),
    move: {
      ...NEXT,
      card: 'found',
      kinds,
      tone: 'amber',
      kindLine: found.bot ? 'Bot blocks merge' : 'Only you can do this',
      title: found.bot ? `Do what ${by} asks` : `What ${runName} left for you`,
      actions: [],
      data: { ...found, card: 'found' },
    },
  };
};

/** A run that stopped, or whose commits did not push. */
export const stoppedCard: Card = (read) => {
  const { ownAgent, mayStart, noRun, round } = read;
  const stopped = userMoveOf(read, 'stopped');
  if (!stopped) return null;
  const unpushed = stopped.run.outcome === 'push_failed';
  const kind = unpushed ? 'push-failed' : 'run-stopped';
  const run = stopped.run.round ? `Run ${stopped.run.round}` : null;
  const name = run ?? 'The last run';
  return {
    slot: read.slotOf(kind),
    move: {
      ...NEXT,
      card: 'stopped',
      kinds: [kind],
      tone: 'red',
      kindLine: unpushed ? (run ? `${run} not pushed` : 'Push failed') : `${run ?? 'Run'} stopped`,
      title: unpushed ? `${name}'s commits weren't pushed` : `${name} stopped`,
      actions: ownAgent ? [] : ['start_run'],
      data: {
        ...stopped,
        card: 'stopped',
        round,
        // Where no run may start (a repo that said no, a maintainer's stop), GitHub's, whoever made the pull request.
        noRun: mayStart ? (ownAgent ? 'own-agent' : null) : (noRun ?? 'stopped'),
      },
    },
  };
};

/** The sign-off: GitRanks signs off and pushes, or the user does it by hand; held back while one is on its way. */
export const dcoCard: Card = (read) => {
  const { first, fix, blocked, signingOff } = read;
  if (!signalled(read, 'DCO') || signingOff) return null;
  const signOff = fix?.kind === 'SIGN_OFF' ? fix : null;
  const openedByHand = first.openedBy === 'HAND';
  const variant =
    openedByHand || blocked.has('sign_off')
      ? 'by-hand'
      : signOff?.state === 'FAILED'
        ? 'failed'
        : signOff?.state === 'DONE'
          ? 'sent'
          : 'ours';
  const failed = variant === 'failed';
  return {
    slot: read.slotOf('dco'),
    move: {
      ...NEXT,
      card: 'dco',
      kinds: failed ? ['dco', 'fix-failed'] : ['dco'],
      tone: failed ? 'red' : 'amber',
      kindLine: failed ? 'A fix failed' : 'Sign-off missing',
      title: openedByHand ? 'Sign off your commits' : 'Sign off the commits',
      actions: ['sign_off'],
      data: { card: 'dco', variant, fix: signOff },
    },
  };
};

/** The repo left Contribute: closing or keeping the pull request is the user's call. */
export const repoOutCard: Card = (read) => {
  const out = userMoveOf(read, 'repo-out');
  if (!out) return null;
  return {
    slot: read.slotOf('repo-out'),
    move: {
      ...NEXT,
      card: 'repo-out',
      kinds: ['repo-out'],
      tone: 'amber',
      kindLine: 'Repo out of Contribute',
      title: out.reason === 'pr_misses' ? 'Close or keep the pull request open' : 'The repo left Contribute',
      actions: [],
      data: { card: 'repo-out', reason: out.reason, at: out.at },
    },
  };
};

/** No answer in 30 days: closing or keeping the pull request is the user's call. */
export const silentCard: Card = (read) => {
  const silent = userMoveOf(read, 'silent');
  if (!silent) return null;
  return {
    slot: read.slotOf('silent'),
    move: {
      ...NEXT,
      card: 'silent',
      kinds: ['silent'],
      tone: 'amber',
      kindLine: 'No answer in 30 days',
      title: 'No answer in 30 days',
      actions: [],
      data: { card: 'silent', closesOn: silent.closesOn, at: silent.at },
    },
  };
};
