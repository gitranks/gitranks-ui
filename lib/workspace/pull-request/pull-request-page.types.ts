import type {
  IssueLessonFieldsFragment,
  PullRequestApprovalFieldsFragment,
  PullRequestChangeFieldsFragment,
  PullRequestCheckFieldsFragment,
  PullRequestChecksFieldsFragment,
  PullRequestFileFieldsFragment,
  PullRequestListMergedQuery,
  PullRequestListQuery,
  PullRequestListRowFieldsFragment,
  PullRequestOnlyYouFieldsFragment,
  PullRequestPageFieldsFragment,
  PullRequestProgressFieldsFragment,
  PullRequestReplyFieldsFragment,
  PullRequestRoundAskFieldsFragment,
  PullRequestRoundFieldsFragment,
  PullRequestWalkthroughCardFieldsFragment,
  PullRequestWaysOnFieldsFragment,
} from '@/lib/workspace/graphql/pull-request.generated';

/**
 * A pull request's page, Approve and the list of pull requests, as `pull-request-read.ts` reads the API's answer: one
 * page for Learn and Contribute. The parts in `components/workspace/pr-parts/` draw them from this data alone.
 */

/** A part of an answer once it is read: each field is there, null when the API left it empty. */
type Read<Part> = { [Field in Exclude<keyof Part, '__typename'>]-?: Exclude<Part[Field], undefined> };

export type LearnIssueLesson = Read<IssueLessonFieldsFragment>;
export type PullRequestRoundAsk = Read<PullRequestRoundAskFieldsFragment>;
export type PullRequestReply = Read<PullRequestReplyFieldsFragment>;
export type PullRequestCheck = Read<PullRequestCheckFieldsFragment>;
export type PullRequestWalkthroughCard = Read<PullRequestWalkthroughCardFieldsFragment>;
export type PullRequestChange = Read<PullRequestChangeFieldsFragment>;
export type PullRequestOnlyYou = Read<PullRequestOnlyYouFieldsFragment>;
export type PullRequestWaysOn = Read<PullRequestWaysOnFieldsFragment>;
export type PullRequestFile = Read<PullRequestFileFieldsFragment>;
export type PullRequestProgress = Read<PullRequestProgressFieldsFragment>;

export type PullRequestRound = Omit<Read<PullRequestRoundFieldsFragment>, 'asked' | 'replies' | 'since'> & {
  asked: PullRequestRoundAsk[];
  replies: PullRequestReply[];
  since: PullRequestRoundAsk[];
};

export type PullRequestChecks = Omit<Read<PullRequestChecksFieldsFragment>, 'rows'> & { rows: PullRequestCheck[] };

/** The page's parts, each as it is read. */
type PageParts = {
  lesson: LearnIssueLesson | null;
  onlyYou: PullRequestOnlyYou[];
  change: PullRequestChange | null;
  walkthrough: PullRequestWalkthroughCard | null;
  rounds: PullRequestRound[];
  since: PullRequestRoundAsk[];
  checks: PullRequestChecks | null;
  waysOn: PullRequestWaysOn | null;
  progress: PullRequestProgress | null;
};
export type PullRequestPage = Omit<Read<PullRequestPageFieldsFragment>, keyof PageParts> & PageParts;

export type PullRequestApproval = Omit<
  Read<PullRequestApprovalFieldsFragment>,
  'lessonLater' | 'change' | 'files' | 'filesTotal'
> & {
  lessonLater: LearnIssueLesson | null;
  change: PullRequestChange;
  files: PullRequestFile[];
  filesTotal: number;
};

/**
 * What a pull request the person's own agent opened needs, and what to say to the agent about it; both null when nothing
 * waits. `since`: when the current wait started. `unread`: what it needs could not be read, so something may wait.
 */
export type OwnOpened = { needs: string | null; say: string | null; since?: string; unread?: true };

/**
 * A row of the list. The reader leaves out a `path` and a `stoppedAtLimit` the API did not send: a row without `path` is
 * on its issue's page.
 */
export type PullRequestListRow = Omit<Read<PullRequestListRowFieldsFragment>, 'lesson' | 'stoppedAtLimit' | 'path'> & {
  lesson: LearnIssueLesson | null;
  stoppedAtLimit?: boolean;
  path?: string | null;
  /** Not the API's row: its walkthrough waits for another pass by the person's agent, read apart. */
  walkthroughBlocked?: { reason: string | null };
  /** Not the API's row: the person's own agent opened the pull request itself, read apart. */
  ownOpened?: OwnOpened;
};

export type PullRequestList = Omit<Read<NonNullable<PullRequestListQuery['pullRequestList']>>, 'rows'> & {
  rows: PullRequestListRow[];
};

/**
 * The person's newest merged pull request, of every one sent through GitRanks, as the first page of their list answers
 * it for Contribute home.
 */
export type PullRequestsMerged = Omit<
  Read<NonNullable<NonNullable<PullRequestListMergedQuery['pullRequestList']>['merged']>>,
  'newest'
> & { newest: PullRequestListRow | null };

/** The first page of the person's list with its newest merged pull request; `merged` null when the API sent none. */
export type PullRequestListWithMerged = PullRequestList & { merged: PullRequestsMerged | null };
