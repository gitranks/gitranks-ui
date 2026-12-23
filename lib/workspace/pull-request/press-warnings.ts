import { listOf } from './pull-request-words';
import type { ContributeAttemptDetail, ContributeReplyWaiting } from '@/lib/workspace/contribute.types';
import { ORG_RESTRICTED, type OrgAccess } from '@/lib/workspace/grant/org-access';
import { reasonKeyOf } from '@/lib/workspace/session/reply-trouble';

/** A warning, and where to do something about it. */
export type PressWarning = { text: string; link?: { label: string; url: string } };

/**
 * What to know before a press in the pull request's box, said under its buttons: somebody else may be on the issue
 * ("Try again" on a stopped fix), or the organization refused the replies "Try again" would post. Each is null while the
 * read it needs is missing, so a lost read never warns of something it does not know. Pure.
 */
export type PressWarnings = {
  /** "Try again" on a stopped fix. */
  retry?: PressWarning | null;
  /** "Try again" on replies that did not post. */
  retryReplies?: PressWarning | null;
};

/** The agent stopped because somebody else had the issue: who may be working on it, when known. */
export function takenWarningOf(first: Pick<ContributeAttemptDetail, 'retry' | 'goNoGo'>): PressWarning | null {
  if (first.retry?.kind !== 'OVERRIDE' || first.goNoGo?.release !== 'taken') return null;
  const logins = first.retry.takenBy.map((login) => `@${login}`);
  return { text: `${logins.length ? listOf(logins) : 'Somebody else'} may be working on this issue.` };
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
 * The organization refused these replies in their review threads, where "Try again" sends them again: refused there, or
 * sent as a comment for that reason (`commentReason`). `threadRepliesBlocked` is its last refusal, not its setting now:
 * it may have approved GitRanks since, and a reply that posts is what clears it. Silent once one did (null), and while
 * that was not read. `access`: where to ask the organization to approve GitRanks.
 */
export function refusedRepliesWarningOf(
  failed: readonly Pick<ContributeReplyWaiting, 'draftId' | 'asComment' | 'lastError'>[],
  first: Pick<ContributeAttemptDetail, 'threadRepliesBlocked' | 'replyDrafts'>,
  access: OrgAccess,
): PressWarning | null {
  const blocked = first.threadRepliesBlocked;
  if (!blocked) return null;
  const outOfThread = new Set(
    first.replyDrafts?.flatMap((draft) => (draft.commentReason === ORG_RESTRICTED ? [draft.draftId] : [])),
  );
  const refused = failed.filter(
    (reply) => outOfThread.has(reply.draftId) || (!reply.asComment && reasonKeyOf(reply) === ORG_RESTRICTED),
  ).length;
  if (!refused) return null;
  const org = blocked.org || 'This organization';
  const all = refused === failed.length;
  return {
    text: all
      ? `${org} refused GitRanks’ replies in review threads. Trying again works only if it has approved GitRanks since.`
      : `${org} refused ${refused} of these ${failed.length} replies in their review threads. Trying ${refused === 1 ? 'that one' : 'those'} again works only if it has approved GitRanks since.`,
    link: { label: 'Request access for the organization', url: access.url },
  };
}
