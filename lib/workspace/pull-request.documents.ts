import * as pullRequestGql from './graphql/pull-request.generated';
import type DocumentNode from '@/types/typed-document-node';

/*
 * The pull request's page, Approve and the list of pull requests: each read and each call is its own operation, apart
 * from every other page's reads, so an API that does not know one yet fails that one alone.
 */

const doc = <TData, TVariables extends Record<string, unknown> = Record<string, never>>(document: unknown) =>
  document as DocumentNode<TData, TVariables>;

/** A fix of the person's, as the API's `PullRequestRef` takes it: the issue, and its first attempt. */
export type PullRequestRefInput = { owner: string; repo: string; issue: number; attempt: string | null };

export const PullRequestPageDocument = doc<{ pullRequestPage: unknown }, { ref: PullRequestRefInput }>(
  pullRequestGql.PullRequestPageDocument,
);

export const PullRequestApprovalDocument = doc<{ pullRequestApproval: unknown }, { ref: PullRequestRefInput }>(
  pullRequestGql.PullRequestApprovalDocument,
);

export const AttemptFlaggedFilesDocument = doc<{ contributeAttempt: unknown }, { id: string }>(
  pullRequestGql.AttemptFlaggedFilesDocument,
);

export const SetAttemptFileLeftOutDocument = doc<
  { setAttemptFileLeftOut: unknown },
  { attemptId: string; path: string; leftOut: boolean }
>(pullRequestGql.SetAttemptFileLeftOutDocument);

export const PullRequestListDocument = doc<{ pullRequestList: unknown }, { after: string | null }>(
  pullRequestGql.PullRequestListDocument,
);

export const PullRequestListMergedDocument = doc<{ pullRequestList: unknown }>(
  pullRequestGql.PullRequestListMergedDocument,
);

export const AttemptTimelineHideableDocument = doc<{ contributeAttempt: unknown }, { id: string }>(
  pullRequestGql.AttemptTimelineHideableDocument,
);

export const SendPullRequestDocument = doc<
  { sendPullRequest: unknown },
  { input: { ref: PullRequestRefInput; title: string; description: string; signOff: boolean } }
>(pullRequestGql.SendPullRequestDocument);

export const SendPullRequestRoundDocument = doc<
  { sendPullRequestRound: unknown },
  { ref: PullRequestRefInput; round: number }
>(pullRequestGql.SendPullRequestRoundDocument);

export const SetPullRequestReplyDocument = doc<
  { setPullRequestReply: unknown },
  { input: { ref: PullRequestRefInput; round: number; reply: string; leftOut: boolean; text?: string } }
>(pullRequestGql.SetPullRequestReplyDocument);

export const MarkPullRequestRoundNotNeededDocument = doc<
  { markPullRequestRoundNotNeeded: unknown },
  { ref: PullRequestRefInput; round: number; reason: string }
>(pullRequestGql.MarkPullRequestRoundNotNeededDocument);

export const ReopenPullRequestRoundDocument = doc<
  { reopenPullRequestRound: unknown },
  { ref: PullRequestRefInput; round: number }
>(pullRequestGql.ReopenPullRequestRoundDocument);

export const MarkPullRequestCommentAsksDocument = doc<
  { markPullRequestCommentAsks: unknown },
  { ref: PullRequestRefInput; comment: string }
>(pullRequestGql.MarkPullRequestCommentAsksDocument);

export const NeedsYouKindsDocument = doc<{ contributeNeedsYou: unknown }>(pullRequestGql.NeedsYouKindsDocument);

export const BlockedWalkthroughReasonsDocument = doc<{ contributeNeedsYou: unknown }>(
  pullRequestGql.BlockedWalkthroughReasonsDocument,
);
