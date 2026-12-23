import { listOf } from './pull-request-words';
import type { ContributeAttemptDetail, ContributeReplyWaiting } from '@/lib/workspace/contribute.types';
import { ORG_RESTRICTED } from '@/lib/workspace/grant/org-access';
import { reasonKeyOf } from '@/lib/workspace/session/reply-trouble';

/**
 * What to know before a press in the pull request's box, said under its buttons: somebody else may be on the issue
 * ("Try again" on a stopped fix), or the organization refuses the replies "Try again" would post. Each is null while the
 * read it needs is missing, so a lost read never warns of something it does not know. Pure.
 */
export type PressWarnings = {
  /** "Try again" on a stopped fix. */
  retry?: string | null;
  /** "Try again" on replies that did not post. */
  retryReplies?: string | null;
};

/** The agent stopped because somebody else had the issue: who may be working on it, when known. */
export function takenLineOf(first: Pick<ContributeAttemptDetail, 'retry' | 'goNoGo'>): string | null {
  if (first.retry?.kind !== 'OVERRIDE' || first.goNoGo?.release !== 'taken') return null;
  const logins = first.retry.takenBy.map((login) => `@${login}`);
  return `${logins.length ? listOf(logins) : 'Somebody else'} may be working on this issue.`;
}

/** The replies of the pull request that did not post, of the newest run that drafted any. */
export function failedRepliesOf(
  waiting: readonly ContributeReplyWaiting[] | undefined,
  prId: string | null,
): ContributeReplyWaiting[] {
  const failed = (waiting ?? []).filter((reply) => reply.prId === prId && reply.state === 'FAILED');
  return failed.filter((reply) => reply.attemptId === failed.at(-1)?.attemptId);
}

/**
 * The organization does not take replies in review threads, where "Try again" sends them: refused there before, or sent
 * as a comment for that reason (`commentReason`). Silent once the organization takes them again
 * (`threadRepliesBlocked` null), and while that is not known.
 */
export function refusedRepliesLineOf(
  failed: readonly Pick<ContributeReplyWaiting, 'draftId' | 'asComment' | 'lastError'>[],
  first: Pick<ContributeAttemptDetail, 'threadRepliesBlocked' | 'replyDrafts'>,
): string | null {
  const blocked = first.threadRepliesBlocked;
  if (!blocked) return null;
  const outOfThread = new Set(
    first.replyDrafts?.flatMap((draft) => (draft.commentReason === ORG_RESTRICTED ? [draft.draftId] : [])),
  );
  const refused = failed.filter(
    (reply) => outOfThread.has(reply.draftId) || (!reply.asComment && reasonKeyOf(reply) === ORG_RESTRICTED),
  ).length;
  if (!refused) return null;
  const why = `${blocked.org || 'This organization'} does not let GitRanks reply in review threads.`;
  return refused === failed.length
    ? `${why} Trying again will be refused for the same reason.`
    : `${why} Trying again will be refused for ${refused} of these ${failed.length} replies.`;
}
