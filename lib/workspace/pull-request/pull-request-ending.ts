import { FAILED_CHECKS, NOT_STARTED } from '@/lib/workspace/agent/runs';
import type { ContributeAttempt } from '@/lib/workspace/contribute.types';
import type { ContributeAttemptEventFieldsFragment } from '@/lib/workspace/graphql/attempt.generated';
import {
  checkLimitOf,
  detailText,
  endReasonLabelOf,
  endReasonTextOf,
  noGoReasonOf,
} from '@/lib/workspace/session/attempt-format';
import type { ContributeAttemptCheckName } from '@/types/generated/graphql';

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
  events?: readonly Pick<ContributeAttemptEventFieldsFragment, 'state' | 'detail'>[];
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

/** A no-go's details that carry no verdict: the session wrote none, or the API filled the reason in. */
const NO_VERDICT = new Set(['no_verdict', 'no_go']);

/** A no-go that carries no verdict: the agent decided nothing. */
const NO_VERDICT_WORDS = 'The run ended without a verdict.';

/** A detail that is only codes (`session_gone`, `max_files, max_changed_lines`): never shown as words. */
const CODES = /^[a-z_]+(?:,\s*[a-z_]+)*$/;

/** A failed check's detail in words: each code the checks know, joined; null when none is known. */
function failedChecksOf(detail: string): string | null {
  const words = detail
    .split(/,\s*/)
    .map((code) => FAILED_CHECKS[code.toUpperCase() as ContributeAttemptCheckName])
    .filter(Boolean);
  return words.length
    ? words.map((word, i) => (i ? word.charAt(0).toLowerCase() + word.slice(1) : word)).join(', ')
    : null;
}

/** A stop's detail as words: the failed checks, why the issue was not open to work, or free text; a bare code none. */
function stopDetailOf(first: EndingFields, detail: string | null): string | null {
  if (!detail) return null;
  if (first.endReason === 'CHECKS_FAILED') return failedChecksOf(detail);
  if (first.endReason === 'CLAIM_LOST') return NOT_STARTED[detail] ?? null;
  return CODES.test(detail) ? null : detail;
}

/**
 * Why a run stopped before its pull request. A no-go the agent decided, or an issue the person's own agent gave back
 * with a note, gives the agent's own reason (`no_go`). Any other stop says why in words (`stopped`), with its detail
 * only when it reads as words (`stopDetailOf`). A no-go with no verdict (none written, or a check that ran out) is a
 * stop. Null when the attempt names no reason.
 */
function stoppedEndingOf(first: EndingFields): BoxEnding | null {
  const why = endReasonTextOf(first);
  if (!why) return null;
  const limit = checkLimitOf(first);
  const detail = first.endDetail?.trim() || null;
  if (first.endReason === 'NO_GO') {
    if (limit && !limit.decided) return { kind: 'stopped', text: why };
    if (!detail || NO_VERDICT.has(detail)) return { kind: 'stopped', text: NO_VERDICT_WORDS };
    return { kind: 'no_go', text: detailText(noGoReasonOf(detail)) };
  }
  if (first.endReason === 'RELEASED') {
    const note = detail?.replace(/^[a-z_]+:\s*/, '').trim();
    return note && !CODES.test(note) ? { kind: 'no_go', text: note } : { kind: 'stopped', text: why };
  }
  const said = stopDetailOf(first, detail);
  return { kind: 'stopped', text: said ? `${why} ${sentenceOf(said)}` : why };
}

/** Said under a run that stopped before its pull request. */
export const NOTHING_SENT = 'Nothing reached GitHub, and it does not count against you.';

/** The text with a full stop, unless it already ends a sentence. */
export const sentenceOf = (text: string) => (/[.!?…]$/.test(text) ? text : `${text}.`);
