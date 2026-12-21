'use server';

import { revalidateTag } from 'next/cache';

import { objectIdOf, parsePrLink } from './pr-feedback';
import { run } from '@/lib/workspace/action-run';
import type { ContributeAttempt } from '@/lib/workspace/contribute.types';
import type { ContributeActionResult } from '@/lib/workspace/errors';
import { SendBackToAgentDocument } from '@/lib/workspace/graphql/agent.generated';
import {
  ApproveAttemptDocument,
  ApproveAttemptWithTimelineDocument,
  DiscardAttemptDocument,
  FixContributePullRequestDocument,
  type FixContributePullRequestMutation,
  RetryAttemptDocument,
  SetPrTimelineDocument,
  VetoAutopilotDocument,
} from '@/lib/workspace/graphql/attempt.generated';
import type { ContributePrNoteFieldsFragment } from '@/lib/workspace/graphql/maintainer.generated';
import { HideContributePrNoteDocument } from '@/lib/workspace/graphql/maintainer.generated';
import { SEND_BACK_NOTE_MAX } from '@/lib/workspace/mcp/token';
import { prTimelineAttemptTagOf, prTimelineTagOf } from '@/lib/workspace/pr-timeline/pr-timeline-path';
import { PR_BODY_MAX, PR_TITLE_MAX } from '@/lib/workspace/session/attempt-format';
import { FOLLOW_UP_NOTE_MAX } from '@/lib/workspace/session/follow-up-format';
import { ContributePrFixKind } from '@/types/generated/graphql';

export type ApproveAttemptInput = {
  id: string;
  title: string;
  body: string;
  dco: boolean;
  /** The PR timeline's checkbox, only when the form showed it. */
  timeline?: boolean;
};

/** Approves an attempt in review with the pull request's title and body as edited: the submission starts. */
export async function approveAttempt(input: ApproveAttemptInput): Promise<ContributeActionResult<ContributeAttempt>> {
  const title = String(input.title ?? '').trim();
  const body = String(input.body ?? '').trim();
  if (!title) return { ok: false, error: 'INVALID', message: 'Give the pull request a title.' };
  if (title.length > PR_TITLE_MAX) {
    return { ok: false, error: 'INVALID', message: `Keep the title under ${PR_TITLE_MAX} characters.` };
  }
  if (body.length > PR_BODY_MAX) {
    return {
      ok: false,
      error: 'INVALID',
      message: `Keep the description under ${PR_BODY_MAX.toLocaleString('en-US')} characters.`,
    };
  }
  const approval = { id: String(input.id), title, body, dco: input.dco === true };
  if (typeof input.timeline === 'boolean') {
    return run(
      ApproveAttemptWithTimelineDocument,
      { ...approval, timeline: input.timeline },
      (data) => data.approveAttempt,
    );
  }
  return run(ApproveAttemptDocument, approval, (data) => data.approveAttempt);
}

/**
 * Tries a stop again, once, as its `retry` says: a check that ran out, on twice the budget, or a no-go the user works on
 * anyway. A new attempt, queued. `note`: the user's words to the agent, trimmed; none when empty.
 */
export async function retryAttempt(id: string, note?: string): Promise<ContributeActionResult<ContributeAttempt>> {
  const text = typeof note === 'string' ? note.trim() : '';
  if (text.length > FOLLOW_UP_NOTE_MAX) {
    return {
      ok: false,
      error: 'INVALID',
      message: `A note takes ${FOLLOW_UP_NOTE_MAX.toLocaleString('en-US')} characters at most.`,
    };
  }
  return run(RetryAttemptDocument, { id: String(id), note: text || null }, (data) => data.retryAttempt);
}

/**
 * Shows or hides the public timeline of the viewer's pull request (any attempt of it). A Hide takes the cached page
 * down at once (its tag expires now, not after one more serving); the edge keeps its copy a few minutes more.
 */
export async function setPrTimeline(input: {
  attemptId: string;
  shown: boolean;
  nameWithOwner: string;
  number: number;
}): Promise<ContributeActionResult<{ attemptId: string; shown: boolean }>> {
  const result = await run(
    SetPrTimelineDocument,
    { attemptId: String(input.attemptId), shown: input.shown === true },
    (data) => data.setContributePrTimeline,
  );
  if (result.ok) {
    // The PR's own id, as the API answered it: the page is gone whatever address it was opened at.
    if (result.data?.attemptId) revalidateTag(prTimelineAttemptTagOf(result.data.attemptId), { expire: 0 });
    const pr = parsePrLink(`${input.nameWithOwner}#${input.number}`);
    if (pr) revalidateTag(prTimelineTagOf(pr), { expire: 0 });
  }
  return result;
}

/** Discards an attempt in review (or queued): its issue goes back to the pool. */
export async function discardAttempt(id: string): Promise<ContributeActionResult<ContributeAttempt>> {
  return run(DiscardAttemptDocument, { id: String(id) }, (data) => data.discardAttempt);
}

/** Stops autopilot from submitting an attempt in its hour: it goes to the review instead. */
export async function vetoAutopilot(attemptId: string): Promise<ContributeActionResult<ContributeAttempt>> {
  return run(VetoAutopilotDocument, { attemptId: String(attemptId) }, (data) => data.vetoAutopilot);
}

/**
 * A one-click fix to the user's open pull request, on their GitHub access: TITLE retitles it, BODY sets its
 * description (the footer kept), CHANGELOG fixes its changelog line in a commit on its branch, SIGN_OFF rewrites our
 * commits with the user's DCO sign-off (the same code, a force-push), CO_AUTHOR adds the co-author line the project asks
 * for.
 */
export async function fixPullRequest(input: {
  attemptId: string;
  kind: ContributePrFixKind;
  title?: string;
  body?: string;
}): Promise<ContributeActionResult<FixContributePullRequestMutation['fixContributePullRequest']>> {
  const kind = Object.values(ContributePrFixKind).includes(input.kind) ? input.kind : null;
  if (!kind) return { ok: false, error: 'INVALID', message: 'That fix is not one we make.' };
  const title = kind === 'TITLE' ? String(input.title ?? '').trim() : undefined;
  if (kind === 'TITLE' && (!title || title.length > PR_TITLE_MAX)) {
    return {
      ok: false,
      error: 'INVALID',
      message: `Give the pull request a title of ${PR_TITLE_MAX} characters at most.`,
    };
  }
  const body = kind === 'BODY' ? String(input.body ?? '') : undefined;
  if (body !== undefined && body.length > PR_BODY_MAX) {
    return { ok: false, error: 'INVALID', message: `Keep the description to ${PR_BODY_MAX} characters at most.` };
  }
  return run(
    FixContributePullRequestDocument,
    { attemptId: String(input.attemptId), kind, title, body },
    (data) => data.fixContributePullRequest,
  );
}

/** Sends a change made by the user's own agent back to it, with what to change. */
export async function sendBackToAgent(
  attemptId: string,
  note: string,
): Promise<ContributeActionResult<Pick<ContributeAttempt, 'attemptId' | 'state'>>> {
  const trimmed = String(note ?? '').trim();
  if (!trimmed) return { ok: false, error: 'INVALID', message: 'Say what your agent should change.' };
  if (trimmed.length > SEND_BACK_NOTE_MAX) {
    return {
      ok: false,
      error: 'INVALID',
      message: `Keep the note to ${SEND_BACK_NOTE_MAX.toLocaleString('en-US')} characters at most.`,
    };
  }
  return run(SendBackToAgentDocument, { attemptId: String(attemptId), note: trimmed }, (data) => data.sendBackToAgent);
}

/** Hides a "this PR helped" note from the user's pull request page, or shows it again. */
export async function hidePrNote(
  feedbackId: string,
  hidden: boolean,
): Promise<ContributeActionResult<ContributePrNoteFieldsFragment>> {
  const id = objectIdOf(feedbackId);
  if (!id) return { ok: false, error: 'INVALID' };
  return run(
    HideContributePrNoteDocument,
    { feedbackId: id, hidden: hidden === true },
    (data) => data.hideContributePrNote,
  );
}
