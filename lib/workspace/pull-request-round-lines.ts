import { upperFirst } from '@/lib/text/words';
import type { PullRequestRound, PullRequestRoundAsk } from '@/lib/workspace/pull-request-page.types';
import {
  AGENT_NOTE_ASK,
  NOTE_ASK,
  notNeededLineOf,
  RUN_STOPPED_ASK,
  sendsOf,
} from '@/lib/workspace/pull-request-rounds';
import { onDayOf } from '@/lib/workspace/pull-request-words';

/** The lines the list of rounds says: a closed round's, and who asked what, and where. */

/** "2 commits and 8 replies, sent on 21 Oct.", or "The answer, sent." when the day is not known. */
export function sentLineOf(round: PullRequestRound, now: Date): string {
  const day = onDayOf(round.sentAt, now);
  return `${upperFirst(sendsOf(round) || 'the answer')}, ${day ? `sent ${day}` : 'sent'}.`;
}

/** A closed round's second line, in each state it can be closed in. */
export function closedLineOf(round: PullRequestRound, now: Date): string {
  switch (round.state) {
    case 'NOT_NEEDED':
      return notNeededLineOf(round.notNeeded, round.closedBy);
    case 'SENT':
      return sentLineOf(round, now);
    case 'WAITING':
      return 'Not answered yet.';
    case 'WORKING':
      return 'Your agent is working on it.';
    case 'READY': {
      const sends = sendsOf(round);
      return sends ? `Ready to send: ${sends}.` : 'Ready to send.';
    }
    default:
      return '';
  }
}

/**
 * Where a person's words came in: a review, its thread, or the conversation; the person's note went to their agent,
 * and their agent's run stopped without sending.
 */
export function placeOf(ask: PullRequestRoundAsk): string {
  switch (ask.kind) {
    case 'changes_requested':
      // Without a count of its comments, the review alone: never "with 0 comments", nor a count we do not have.
      return ask.comments ? `a review with ${ask.comments} comment${ask.comments === 1 ? '' : 's'}` : 'a review';
    case 'conversation':
      return 'in the conversation';
    case NOTE_ASK:
      return 'to your agent';
    case AGENT_NOTE_ASK:
      return 'its note';
    case RUN_STOPPED_ASK:
      return 'stopped without sending';
    default:
      return 'in a review thread';
  }
}

/** A bot's folded row: its comments, at least one (as the round's tally counts it), never "0 comments". */
export const botCommentsOf = (ask: PullRequestRoundAsk) => {
  const comments = Math.max(ask.comments ?? 1, 1);
  return `${comments} comment${comments === 1 ? '' : 's'}`;
};

/** The line's own words: the person's note and their agent's run are named so, whatever the line says. */
export const whoOf = (ask: PullRequestRoundAsk) =>
  ask.kind === NOTE_ASK
    ? 'Your note'
    : ask.kind === RUN_STOPPED_ASK || ask.kind === AGENT_NOTE_ASK
      ? 'Your agent'
      : ask.author;

/** Lines that are not words on GitHub: no link. */
export const OFF_GITHUB: ReadonlySet<string> = new Set([NOTE_ASK, AGENT_NOTE_ASK, RUN_STOPPED_ASK]);

/** What a line's link opens: its comment or review when the link points at it, else the pull request. */
export const linkedOf = (ask: PullRequestRoundAsk) =>
  !ask.url.includes('#') ? 'the pull request' : ask.kind === 'changes_requested' ? 'this review' : 'this comment';
