import type { ContributeAttemptDetail, ContributeFollowUps, ContributeNeedsYou } from './contribute.types';
import type { ContributeAttemptCheckNotesQuery, ContributeAttemptConventionsQuery } from './graphql/attempt.generated';
import type { ContributeAttemptFollowUpFlowQuery, ContributeAttemptMovesQuery } from './graphql/follow-ups.generated';

export const settled = <T>(result: PromiseSettledResult<T>): T | undefined =>
  result.status === 'fulfilled' ? result.value : undefined;

/** `extra`'s fields over `item`, the ones it does not hold left out, so they read as "not available yet". */
export const withFields = <T extends object>(item: T, extra: object | undefined): T => {
  if (!extra) return item;
  const fields = Object.fromEntries(
    Object.entries(extra).filter(([key, value]) => key !== 'attemptId' && value !== undefined),
  );
  return { ...item, ...fields };
};

/** Rows of a second read by attempt id, to merge into the first read's. */
export const byAttemptId = <T extends { attemptId: string }>(rows: T[] | null | undefined) =>
  new Map((Array.isArray(rows) ? rows : []).map((row) => [row.attemptId, row]));

/**
 * The attempt with its pull request's check notes and its own check verdicts, each as answered (null included).
 * Another attempt's read, or an API that does not answer them, leaves the attempt as it was.
 */
export function withCheckNotesOf(
  attempt: ContributeAttemptDetail,
  read: ContributeAttemptCheckNotesQuery['contributeAttempt'],
): ContributeAttemptDetail {
  if (!read || read.attemptId !== attempt.attemptId) return attempt;
  return {
    ...attempt,
    ...(read.checkNotes !== undefined ? { checkNotes: read.checkNotes } : {}),
    ...(read.checkVerdicts !== undefined ? { checkVerdicts: read.checkVerdicts } : {}),
  };
}

/**
 * The signals with their runs (`attemptId`, `round`, `outcome`) over the ones the follow-up fields read, and when the
 * last run ended. An API that does not answer them leaves the row as it was.
 */
export function withMovesOf<T extends { needsYou?: ContributeNeedsYou | null; followUps?: ContributeFollowUps | null }>(
  row: T,
  moves: ContributeAttemptMovesQuery['contributeAttempt'],
): T {
  if (!moves) return row;
  const lastEndedAt = moves.followUps?.lastEndedAt;
  return {
    ...row,
    ...(moves.needsYou !== undefined ? { needsYou: moves.needsYou } : {}),
    ...(row.followUps && lastEndedAt !== undefined ? { followUps: { ...row.followUps, lastEndedAt } } : {}),
  };
}

/**
 * The attempt with the repo's PR conventions and the open PR's fixes (`ContributeAttemptConventions`), and the agent's
 * proposed title on its result (the form's default). An API that does not answer them leaves the attempt as it was.
 */
export function withConventionsOf(
  attempt: ContributeAttemptDetail,
  read: ContributeAttemptConventionsQuery['contributeAttempt'],
): ContributeAttemptDetail {
  if (!read) return attempt;
  const { conventions, prIssues, prTitle, prBody, prFix, result } = read;
  const withTitle =
    attempt.result && result?.prTitle && !attempt.result.prTitle
      ? { ...attempt.result, prTitle: result.prTitle }
      : attempt.result;
  return { ...attempt, conventions, prIssues, prTitle, prBody, prFix, result: withTitle };
}

/**
 * The follow-up flow's fields over the review: the checks in a word, the threads waiting, the round and the rounds,
 * each draft's outcome and each test's `notRun`, matched by id (a draft or test the flow read does not name keeps
 * its own fields only).
 */
export function withFollowUpFlow(
  attempt: ContributeAttemptDetail,
  flow: ContributeAttemptFollowUpFlowQuery['contributeAttempt'],
): ContributeAttemptDetail {
  if (!flow) return attempt;
  const drafts = new Map((flow.replyDrafts ?? []).map(({ draftId, ...fields }) => [draftId, fields]));
  const notRun = new Map((flow.result?.tests ?? []).map((test) => [test.command, test.notRun]));
  return {
    ...attempt,
    checkStatus: flow.checkStatus,
    reviewFeedback: flow.reviewFeedback,
    round: flow.round,
    followUps: attempt.followUps
      ? { ...attempt.followUps, history: flow.followUps?.history ?? null }
      : attempt.followUps,
    result: attempt.result
      ? {
          ...attempt.result,
          tests: attempt.result.tests.map((test) => ({ ...test, notRun: notRun.get(test.command) ?? null })),
        }
      : attempt.result,
    replyDrafts: attempt.replyDrafts?.map((draft) => ({ ...draft, ...drafts.get(draft.draftId) })),
  };
}
