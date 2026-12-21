'use server';

import { run } from '@/lib/workspace/action-run';
import type { ContributeAttempt, ContributeReplyDraft } from '@/lib/workspace/contribute.types';
import type { ContributeActionResult } from '@/lib/workspace/errors';
import {
  ApproveFollowUpDocument,
  MarkNeedsYouHandledDocument,
  MarkNeedsYouHandledKindsDocument,
  StartFollowUpDocument,
  StartFollowUpOnDocument,
} from '@/lib/workspace/graphql/attempt.generated';
import {
  ApproveRepliesAsOneCommentDocument,
  type ApproveRepliesAsOneCommentMutation,
  ApproveReplyDocument,
  DismissReplyDocument,
  IgnoreReviewThreadsDocument,
} from '@/lib/workspace/graphql/follow-ups.generated';
import { FOLLOW_UP_THREADS_MAX } from '@/lib/workspace/session/follow-up-flow';
import { FOLLOW_UP_NOTE_MAX, PR_SIGNAL_KINDS } from '@/lib/workspace/session/follow-up-format';
import { isRequestKey, ONE_COMMENT_DRAFTS_MAX } from '@/lib/workspace/session/one-comment';
import type { ContributePrSignalKind, ContributeReplyUserDismissReason } from '@/types/generated/graphql';

/**
 * Starts a follow-up run on the user's open pull request (its node id): new commits and drafted replies, for review.
 * With `commentIds`, on those review threads alone; the pull request's other waiting threads are ignored from then on.
 * `reason`: the user's note to the agent, which it puts first.
 */
export async function startFollowUp(
  prId: string,
  commentIds?: string[],
  reason?: string,
): Promise<ContributeActionResult<ContributeAttempt>> {
  const note = typeof reason === 'string' ? reason.trim() : '';
  if (note.length > FOLLOW_UP_NOTE_MAX) {
    return {
      ok: false,
      error: 'INVALID',
      message: `A note takes ${FOLLOW_UP_NOTE_MAX.toLocaleString('en-US')} characters at most.`,
    };
  }
  const ids = Array.isArray(commentIds) ? commentIds.map(String).filter(Boolean) : [];
  if (Array.isArray(commentIds) && !ids.length) {
    return { ok: false, error: 'INVALID', message: 'Choose at least one comment to address.' };
  }
  // Never cut silently: the comments left out would be ignored from then on.
  if (ids.length > FOLLOW_UP_THREADS_MAX) {
    return {
      ok: false,
      error: 'INVALID',
      message: `A run takes ${FOLLOW_UP_THREADS_MAX} comments at most. Ignore the rest for now; you can address them in a later run.`,
    };
  }
  const withNote = note ? { reason: note } : {};
  return ids.length
    ? run(StartFollowUpOnDocument, { prId: String(prId), commentIds: ids, ...withNote }, (data) => data.startFollowUp)
    : run(StartFollowUpDocument, { prId: String(prId), ...withNote }, (data) => data.startFollowUp);
}

/** The longest reply GitHub takes from us (the API's). */
const REPLY_MAX = 8_000;

export type FollowUpReplyInput = { draftId: string; text: string; send: boolean };

/**
 * Approves a follow-up in review with its replies as edited: its commits are pushed to the pull request, then each
 * reply sent is posted ("Fixed in <commit>: …"), and a bot's thread is resolved.
 */
export async function approveFollowUp(
  id: string,
  title: string,
  replies: FollowUpReplyInput[],
): Promise<ContributeActionResult<ContributeAttempt>> {
  const list = (Array.isArray(replies) ? replies : []).map((reply) => ({
    draftId: String(reply.draftId),
    text: String(reply.text ?? '').trim(),
    send: reply.send === true,
  }));
  if (list.some((reply) => reply.text.length > REPLY_MAX)) {
    return {
      ok: false,
      error: 'INVALID',
      message: `Keep each reply under ${REPLY_MAX.toLocaleString('en-US')} characters.`,
    };
  }
  if (list.some((reply) => reply.send && !reply.text)) {
    return {
      ok: false,
      error: 'INVALID',
      message: 'A reply you chose to post has no text. Write it, or leave it out.',
    };
  }
  return run(
    ApproveFollowUpDocument,
    { id: String(id), title: String(title || 'Follow-up'), replies: list },
    (data) => data.approveAttempt,
  );
}

/**
 * Clears what the pull request's last reads found: the user took care of it. With `kinds`, only those (one card's "I've
 * done it"); without, all of it. Something new raises it again.
 */
export async function markNeedsYouHandled(
  prId: string,
  kinds?: ContributePrSignalKind[],
): Promise<ContributeActionResult<ContributeAttempt>> {
  const only = (Array.isArray(kinds) ? kinds : []).filter((kind) => SIGNAL_KINDS.has(kind));
  if (Array.isArray(kinds) && !only.length) return { ok: false, error: 'INVALID', message: 'Nothing to mark.' };
  return only.length
    ? run(MarkNeedsYouHandledKindsDocument, { prId: String(prId), kinds: only }, (data) => data.markNeedsYouHandled)
    : run(MarkNeedsYouHandledDocument, { prId: String(prId) }, (data) => data.markNeedsYouHandled);
}

const SIGNAL_KINDS = new Set<string>(PR_SIGNAL_KINDS);

/**
 * Ignores review comments on the user's pull request (`ignore: false` brings them back): never addressed or followed up
 * again until someone comments on them after; a follow-up waiting for the user drops its reply to them.
 */
export async function ignoreReviewThreads(
  prId: string,
  commentIds: string[],
  ignore = true,
): Promise<ContributeActionResult<string[]>> {
  const ids = (Array.isArray(commentIds) ? commentIds : []).map(String).filter(Boolean);
  if (!ids.length) return { ok: false, error: 'INVALID', message: 'Choose a comment first.' };
  return run(
    IgnoreReviewThreadsDocument,
    { prId: String(prId), commentIds: ids, ignore: ignore !== false },
    (data) => data.ignoreReviewThreads,
  );
}

/**
 * Approves a drafted reply: it is posted publicly on GitHub, in the user's name. `asComment`: a reply GitHub refused in
 * its review thread goes as a comment on the pull request instead.
 */
export async function approveReply(
  draftId: string,
  asComment = false,
): Promise<ContributeActionResult<ContributeReplyDraft>> {
  return run(
    ApproveReplyDocument,
    { draftId: String(draftId), ...(asComment === true ? { asComment: true } : {}) },
    (data) => data.approveReply,
  );
}

/**
 * Posts a run's thread replies as one comment on the pull request, in the user's name (`draftIds`: one or more), or
 * tries one failed comment again (`batchId`). Each reply is quoted and linked to its thread. `requestId` is the click's
 * key: the same key never posts twice, so a click whose answer was lost is sent again with it.
 */
export async function approveRepliesAsOneComment(
  attemptId: string,
  target: { draftIds: string[] } | { batchId: string },
  requestId: string,
): Promise<ContributeActionResult<ApproveRepliesAsOneCommentMutation['approveRepliesAsOneComment']>> {
  const key = String(requestId ?? '');
  const draftIds =
    target && 'draftIds' in target && Array.isArray(target.draftIds) ? target.draftIds.map(String) : null;
  const batchId = target && 'batchId' in target && typeof target.batchId === 'string' ? target.batchId : null;
  if (
    !attemptId ||
    !isRequestKey(key) ||
    (draftIds ? !draftIds.length || draftIds.length > ONE_COMMENT_DRAFTS_MAX || batchId : !batchId)
  ) {
    return { ok: false, error: 'INVALID', message: 'Those replies cannot go as one comment. Reload the page.' };
  }
  return run(
    ApproveRepliesAsOneCommentDocument,
    { attemptId: String(attemptId), requestId: key, ...(draftIds ? { draftIds } : { batchId: String(batchId) }) },
    (data) => data.approveRepliesAsOneComment,
  );
}

/** Dismisses a drafted or failed reply: it is never posted and no longer waits for the user. */
export async function dismissReply(
  draftId: string,
  reason: ContributeReplyUserDismissReason,
): Promise<ContributeActionResult<ContributeReplyDraft>> {
  if (reason !== 'POSTED_BY_HAND' && reason !== 'NOT_NEEDED') {
    return { ok: false, error: 'INVALID', message: 'Choose why first.' };
  }
  return run(DismissReplyDocument, { draftId: String(draftId), reason }, (data) => data.dismissReply);
}
