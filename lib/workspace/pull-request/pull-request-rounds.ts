import { ENDS } from './pull-request-page';
import type { PullRequestPage, PullRequestRound, PullRequestRoundAsk } from './pull-request-page.types';
import { count, listOf } from './pull-request-words';
import { upperFirst } from '@/lib/text/words';
import type {
  PullRequestBox,
  PullRequestRoundCloser,
  PullRequestRoundNotNeeded,
  PullRequestRoundState,
} from '@/types/generated/graphql';

/** The words of a pull request's rounds: what each was asked, what it sends, its mark, and which one the box is about. */

/**
 * A review that asks for changes, a comment of a person (on a review thread or the conversation), a bot's comments, a
 * check that fails; the note to a run of the person's own (theirs, or their agent's when it started the run), and
 * their agent's run that stopped without sending.
 */
const REVIEW = 'changes_requested';
const PERSON_COMMENTS = new Set(['comment', 'conversation']);
const CHECK = 'check_failed';
export const NOTE_ASK = 'note';
export const AGENT_NOTE_ASK = 'agent_note';
export const RUN_STOPPED_ASK = 'run_ended';

type Tally = {
  reviews: number;
  comments: number;
  checks: number;
  other: number;
  bots: Map<string, number>;
  note: 'person' | 'agent' | null;
  stopped: boolean;
};

function tallyOf(asked: readonly PullRequestRoundAsk[]): Tally {
  const tally: Tally = { reviews: 0, comments: 0, checks: 0, other: 0, bots: new Map(), note: null, stopped: false };
  for (const ask of asked) {
    if (ask.kind === CHECK) tally.checks += 1;
    else if (ask.kind === NOTE_ASK) tally.note = 'person';
    else if (ask.kind === AGENT_NOTE_ASK) tally.note = 'agent';
    else if (ask.kind === RUN_STOPPED_ASK) tally.stopped = true;
    // A bot's ask counts at least once: it is there, even with no comment counted on it.
    else if (ask.bot) tally.bots.set(ask.author, (tally.bots.get(ask.author) ?? 0) + Math.max(ask.comments ?? 1, 1));
    else if (ask.kind === REVIEW) tally.reviews += 1;
    else if (PERSON_COMMENTS.has(ask.kind)) tally.comments += 1;
    else tally.other += 1;
  }
  return tally;
}

const STOPPED_WORDS = 'your agent’s run stopped without sending';
const NOTE_WORDS = { person: 'your note', agent: 'your agent’s note' } as const;

/** What a round was asked, as one line: "A review asking for changes, 1 comment, 5 from CodeRabbit, 1 failing check". */
export function askedSummaryOf(asked: readonly PullRequestRoundAsk[]): string {
  const tally = tallyOf(asked);
  const parts = [
    tally.reviews
      ? tally.reviews === 1
        ? 'a review asking for changes'
        : `${tally.reviews} reviews asking for changes`
      : '',
    tally.comments ? count(tally.comments, 'comment') : '',
    ...[...tally.bots].map(([bot, n]) => `${n} from ${bot}`),
    tally.checks ? count(tally.checks, 'failing check') : '',
    tally.other ? count(tally.other, 'other request') : '',
    tally.note ? NOTE_WORDS[tally.note] : '',
    tally.stopped ? STOPPED_WORDS : '',
  ].filter(Boolean);
  return upperFirst(parts.join(', '));
}

/**
 * The box's title while a round waits: "Round 2: a review, a comment and 1 failing check to answer"; a round asked only
 * by a note, "Round 2: your note to your agent" (or "Round 2: your agent's note"); one kept open only by a run that stopped, "Round 2: your
 * agent's run stopped without sending". "Round 2 has something to answer" only when it lists nothing.
 */
export function roundAskTitleOf(round: Pick<PullRequestRound, 'n' | 'asked'>): string {
  const tally = tallyOf(round.asked);
  const parts = [
    tally.reviews ? (tally.reviews === 1 ? 'a review' : `${tally.reviews} reviews`) : '',
    tally.comments ? (tally.comments === 1 ? 'a comment' : `${tally.comments} comments`) : '',
    ...[...tally.bots].map(([bot, n]) => `${n} from ${bot}`),
    tally.checks ? count(tally.checks, 'failing check') : '',
    tally.other ? count(tally.other, 'other request') : '',
  ].filter(Boolean);
  if (parts.length) return `Round ${round.n}: ${listOf(parts)} to answer`;
  if (tally.note) return `Round ${round.n}: ${tally.note === 'agent' ? NOTE_WORDS.agent : 'your note to your agent'}`;
  if (tally.stopped) return `Round ${round.n}: ${STOPPED_WORDS}`;
  return `Round ${round.n} has something to answer`;
}

/** The replies a round's send posts: every one the person did not leave out. */
export const repliesSentOf = (round: Pick<PullRequestRound, 'replies'>) =>
  round.replies.filter((reply) => !reply.leftOut).length;

/** "2 commits and 10 replies": what a round sends, or sent; '' when nothing. */
export function sendsOf(round: Pick<PullRequestRound, 'commits' | 'replies'>): string {
  const commits = round.commits ?? 0;
  const replies = repliesSentOf(round);
  return listOf(
    [commits ? count(commits, 'commit') : '', replies ? count(replies, 'reply', 'replies') : ''].filter(Boolean),
  );
}

/** The button that sends a round as a whole; it counts only what will be posted: "Send round 2: 2 commits and 10 replies". */
export function sendRoundLabelOf(round: Pick<PullRequestRound, 'n' | 'commits' | 'replies'>): string {
  const sends = sendsOf(round);
  return sends ? `Send round ${round.n}: ${sends}` : `Send round ${round.n}`;
}

/** A round's mark in the list of rounds. */
export const ROUND_STATE_WORDS: Record<PullRequestRoundState, string> = {
  WAITING: 'To answer',
  WORKING: 'Your agent is on it',
  READY: 'Ready for you',
  SENT: 'Done',
  NOT_NEEDED: 'Not needed',
};

/** A sent round's mark: the last one sent waits for the maintainers until the pull request moves on. */
export function sentRoundMarkOf(
  round: Pick<PullRequestRound, 'n'>,
  page: Pick<PullRequestPage, 'box' | 'rounds'>,
): string {
  const newest = Math.max(...page.rounds.map((each) => each.n));
  if (round.n !== newest) return ROUND_STATE_WORDS.SENT;
  if (page.box === 'MERGED') return 'Merged';
  if (page.box === 'WITH_MAINTAINERS') return 'With the maintainers';
  return ROUND_STATE_WORDS.SENT;
}

/** The reasons a round is not needed, in the order the question asks them. */
export const NOT_NEEDED_REASONS: { reason: PullRequestRoundNotNeeded; text: string }[] = [
  { reason: 'FAILS_ON_BASE', text: 'The checks fail on the main branch too' },
  { reason: 'ASKS_NOTHING', text: 'The comment asks for nothing' },
  { reason: 'ALREADY_ANSWERED', text: 'It is already answered' },
  { reason: 'BOT_IS_WRONG', text: 'A bot is wrong' },
  { reason: 'OTHER', text: 'Something else' },
];

/**
 * Who closed a round that is not needed, and why: "You marked it as not needed: the checks fail on the main branch
 * too.", or "Not needed any more." when GitRanks closed it itself (its ask went away, or the pull request ended). An
 * older API does not say who: the person, as before.
 */
export function notNeededLineOf(
  reason: PullRequestRoundNotNeeded | null,
  closedBy?: PullRequestRoundCloser | null,
): string {
  if (closedBy === 'GITRANKS') return 'Not needed any more.';
  const text = NOT_NEEDED_REASONS.find((each) => each.reason === reason)?.text;
  return text
    ? `You marked it as not needed: ${text[0].toLowerCase()}${text.slice(1)}.`
    : 'You marked it as not needed.';
}

/** A round that is open: it waits, works or is ready. */
export const isOpenRound = (round: Pick<PullRequestRound, 'state'>) =>
  round.state === 'WAITING' || round.state === 'WORKING' || round.state === 'READY';

/** The boxes of a pull request that ended: merged, or a quiet end. */
const ENDED: readonly PullRequestBox[] = ['MERGED', ...ENDS];

/** A round marked as not needed opens again only while its pull request is open and no other round is. */
export const reopensRounds = (page: Pick<PullRequestPage, 'box' | 'rounds'>) =>
  !ENDED.includes(page.box) && !page.rounds.some(isOpenRound);

/** The round the box is about, or the newest: the box's words and its button both read this one. */
export function roundOf(page: Pick<PullRequestPage, 'round' | 'rounds'>): PullRequestRound | null {
  return (
    (page.round !== null ? page.rounds.find((each) => each.n === page.round) : null) ??
    [...page.rounds].sort((a, b) => b.n - a.n)[0] ??
    null
  );
}

/** The number of the round the box is about: its words and its button's press both use it. */
export const boxRoundOf = (page: Pick<PullRequestPage, 'round' | 'rounds'>) => roundOf(page)?.n ?? page.round ?? 1;

/** The round's own button, "Start round N", is Contribute's hosted agent's; Learn's rounds are the person's agent's. */
export const startsRounds = (page: Pick<PullRequestPage, 'made' | 'hosted'>) => page.hosted && page.made !== 'LEARN';

/** Rounds that count toward "Merged after N rounds": a round marked as not needed was never answered. */
export const answeredRoundsOf = (page: Pick<PullRequestPage, 'rounds'>) =>
  page.rounds.filter((round) => round.state !== 'NOT_NEEDED').length;
