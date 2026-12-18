import {
  checkLimitOf,
  claimRefusedOf,
  detailText,
  endReasonLabelOf,
  endReasonTextOf,
  noGoReasonOf,
} from './attempt-format';
import type { ContributeAttempt, ContributeAttemptEvent } from './contribute.types';

/**
 * How the fix's first attempt ended, or why its last send came back to the review, from the attempt's own read
 * (`contributeAttempt`), which the page's read does not carry: `expired` (the review ran out), `submit_failed` (GitHub
 * refused the submission; our note says why and what is left to do), `bounced` (the send came back to the review with
 * a note), `no_go` (the agent read the issue and chose not to fix it; `text` its own reason), `stopped` (the run stopped
 * before a pull request for another reason; `text` why). Null when none applies.
 */
export type BoxEnding = { kind: 'expired' | 'submit_failed' | 'bounced' | 'no_go' | 'stopped'; text: string };

/** The attempt's fields `endingOf` reads; `events` its moves, oldest first, when read. */
type EndingFields = Pick<ContributeAttempt, 'state' | 'endReason' | 'endDetail' | 'kind' | 'submit' | 'checkLimit'> & {
  runner?: ContributeAttempt['runner'] | null;
  events?: readonly Pick<ContributeAttemptEvent, 'state' | 'detail'>[];
};

/**
 * Whether the review is the one a failed send came back to: its newest move into the review says `submit: <reason>`.
 * A review the person's agent reached again after a send-back keeps the old failure on the row, and is not one.
 */
const backFromSendOf = (first: EndingFields): boolean => {
  const last = first.events?.findLast((event) => event.state === 'REVIEW');
  return first.events === undefined || Boolean(last?.detail?.startsWith('submit:'));
};

export function endingOf(first: EndingFields): BoxEnding | null {
  const note = first.submit?.lastError?.note?.trim() || null;
  if (first.endReason === 'REVIEW_EXPIRED') {
    return { kind: 'expired', text: endReasonLabelOf(first) ?? 'The review ran out, so it was let go.' };
  }
  if (first.endReason === 'SUBMIT_FAILED') {
    return { kind: 'submit_failed', text: note ?? 'GitHub refused the submission, so nothing was opened.' };
  }
  if (first.state === 'REVIEW' && note && backFromSendOf(first)) return { kind: 'bounced', text: note };
  if (first.state === 'STOPPED') return stoppedEndingOf(first);
  return null;
}

/**
 * Why a run stopped before its pull request: a no-go the agent decided gives its own reason; any other stop says why
 * in words, with its detail when the API gave one (a check that ran out with no verdict says so alone: its detail is
 * the API's own words for it). Null when the attempt names no reason.
 */
function stoppedEndingOf(first: EndingFields): BoxEnding | null {
  const why = endReasonTextOf(first);
  if (!why) return null;
  const limit = checkLimitOf(first);
  const ranOut = !!limit && !limit.decided;
  const raw = first.endDetail?.trim();
  const detail = raw && raw !== 'not_empty' && !ranOut && !claimRefusedOf(first) ? raw : null;
  if (first.endReason === 'NO_GO' && detail) return { kind: 'no_go', text: detailText(noGoReasonOf(detail)) };
  return { kind: 'stopped', text: detail ? `${why} Detail: ${sentenceOf(detailText(detail))}` : why };
}

/** Said under a run that stopped before its pull request. */
export const NOTHING_SENT = 'Nothing reached GitHub, and it does not count against you.';

/** The text with a full stop, unless it already ends a sentence. */
export const sentenceOf = (text: string) => (/[.!?…]$/.test(text) ? text : `${text}.`);
