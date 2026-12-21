import type { ContributeActivityFieldsFragment, ContributeChangesFieldsFragment } from './graphql/activity.generated';
import type {
  ContributeAgentFieldsFragment,
  ContributeAttemptsOwnAgentQuery,
  ContributeMcpConnectionFieldsFragment,
  ContributeMcpTokenFieldsFragment,
  ContributePathsFieldsFragment,
} from './graphql/agent.generated';
import type {
  ContributeAttemptBodyUpdateQuery,
  ContributeAttemptCheckNotesQuery,
  ContributeAttemptCheckStopQuery,
  ContributeAttemptClaimStepsQuery,
  ContributeAttemptDcoQuery,
  ContributeAttemptDecisionsQuery,
  ContributeAttemptDisclosureQuery,
  ContributeAttemptFieldsFragment,
  ContributeAttemptHoldQuery,
  ContributeAttemptLearnQuery,
  ContributeAttemptPullRequestFieldsFragment,
  ContributeAttemptQuery,
  ContributeAttemptRepoRulesQuery,
  ContributeAttemptRetryQuery,
  ContributeAttemptReviewReasonQuery,
  ContributeAttemptSubmitFieldsFragment,
  ContributeAttemptTimelineQuery,
  ContributePrFixFieldsFragment,
  ContributePrIssueFieldsFragment,
  ContributeRepoConventionsFieldsFragment,
  ContributeSubmitClockFieldsFragment,
} from './graphql/attempt.generated';
import type { ContributeFairUseNoticeFieldsFragment } from './graphql/fair-use.generated';
import type {
  ContributeAttemptFollowUpFlowQuery,
  ContributeAttemptOneCommentFirstQuery,
  ContributeAttemptRepliesPlanQuery,
  ContributeAttemptsFollowUpsQuery,
  ContributeAttemptsMovesQuery,
  ContributeFollowUpRoundFieldsFragment,
  ContributeFollowUpsFieldsFragment,
  ContributePrSignalFieldsFragment,
  ContributePrSignalRunFieldsFragment,
  ContributeRepliesWaitingQuery,
  ContributeReplyDraftFieldsFragment,
  ContributeReplyDraftFlowFieldsFragment,
  ContributeReplyPlanFieldsFragment,
} from './graphql/follow-ups.generated';
import type {
  ContributeFeedIssueFieldsFragment,
  ContributeIssueFieldsFragment,
  ContributeIssuesMaskedQuery,
} from './graphql/issues.generated';
import type {
  ContributeAutopilotNoticeQuery,
  ContributeAutopilotQuery,
  ContributeLimitsFieldsFragment,
  ContributorFieldsFragment,
} from './graphql/overview.generated';
import type {
  ContributeAttemptProofQuery,
  ContributeProofAskFieldsFragment,
  ContributeProofSessionFieldsFragment,
} from './graphql/proof.generated';
import type { ContributeGrantFieldsFragment } from './graphql/settings.generated';
import type {
  ContributeOnboardingQuery,
  ContributeSidesFieldsFragment,
  ContributeSignsQuery,
} from './graphql/setup.generated';
import type { ContributeConventionsFields } from './pr-conventions';
import type {
  ContributeAttemptRunner,
  ContributeIssueStatusValue,
  ContributeOpenedBy,
  ContributeProofOutcome,
} from '@/types/generated/graphql';

/** GitRanks Contribute as the GitRanks GraphQL API answers it. */

/**
 * Where a signed-in account's GitRanks setup stands: `none` (nothing to set up: the profile is there), `setting-up`
 * (no profile yet, and its first read is on its way), `failed` (that read ended without a profile, or could not
 * start: "Try again" asks it again), `removed` (GitRanks does not read the account), `managed` (a company-managed
 * GitHub account: neither Contribute nor Learn can work with it).
 */
export type ContributeSetupState = 'none' | 'setting-up' | 'failed' | 'removed' | 'managed';

/** The user's record in one of the reads that ask a part of it. */
type ContributorRead<Q extends { contribute?: { contributor?: unknown } | null }> = NonNullable<
  NonNullable<Q['contribute']>['contributor']
>;
type AutopilotRead<Q extends { contribute?: { contributor?: { autopilot: unknown } | null } | null }> = Omit<
  NonNullable<NonNullable<Q['contribute']>['contributor']>['autopilot'],
  '__typename'
>;

/** The user's autopilot record. The fields read on their own are left out while the API does not answer them. */
export type ContributeAutopilot = ContributorFieldsFragment['autopilot'] &
  Partial<AutopilotRead<ContributeAutopilotQuery> & AutopilotRead<ContributeAutopilotNoticeQuery>>;

/**
 * The user as the pages read them: the overview, and what is read on its own. A field of those reads is `undefined`
 * while the API does not answer it, or its read failed.
 */
export type Contributor = Omit<ContributorFieldsFragment, 'autopilot'> & {
  autopilot: ContributeAutopilot;
  /** The access level and the limits it sets now. */
  limits?: ContributeLimitsFieldsFragment;
} & Partial<Omit<ContributorRead<ContributeOnboardingQuery> & ContributorRead<ContributeSignsQuery>, '__typename'>>;

/** The fields that name an issue: the API leaves them null on a masked one. */
type NamingField = 'issueId' | 'repositoryId' | 'nameWithOwner' | 'number' | 'url' | 'labels' | 'why';

/**
 * An issue as the lists hold it (`keyedIssueOf`): its naming fields filled, empty on a masked row. The fields
 * `ContributeFeedIssueFields` adds are optional.
 */
export type ContributeIssue = Omit<ContributeIssueFieldsFragment, NamingField> & {
  [Field in NamingField]: NonNullable<ContributeIssueFieldsFragment[Field]>;
} & Partial<Omit<ContributeFeedIssueFieldsFragment, keyof ContributeIssueFieldsFragment>>;

/**
 * Where a shown issue stands: free, the user's own agent is on it, or another contributor took it. One the user's own
 * look holds (`LOOKING`) is still theirs to start: free, to them.
 */
export type LiveStatus = Exclude<ContributeIssueStatusValue, 'LOOKING'>;

/** A page of the feed as the lists hold it. */
export type ContributeIssuePage = Omit<
  NonNullable<ContributeIssuesMaskedQuery['contributeIssues']>,
  'items' | '__typename'
> & { items: ContributeIssue[] };

/** A pull request a fair-use notice names: `owner/name#number` and its page on GitHub. */
export type ContributeFairUsePr = NonNullable<ContributeFairUseNoticeFieldsFragment['vars']['prs']>[number];

/**
 * What the Contribute pages render from. `grant` comes from a field the API may not answer yet: `undefined` is "not
 * available yet", which the pages show as such instead of failing.
 */
export type ContributeView = {
  contributor: Contributor | null;
  /** Which sides the user uses; `undefined` while the API does not answer it. */
  sides?: ContributeSidesFieldsFragment | null;
  grant: ContributeGrantFieldsFragment | undefined;
  /** Pull request access can be granted here (the sign-in store says the GitHub app is configured). */
  grantAvailable: boolean;
  /** The user's own agent: their paths and live tokens; `undefined` while the API does not answer them. */
  ownAgent?: ContributeOwnAgent;
  /**
   * The block's message while a fair-use rule blocks the account (the limits' reason `FAIR_USE`): null when it could not
   * be read, left out otherwise.
   */
  fairUseBlock?: ContributeFairUseNoticeFieldsFragment | null;
};

/** A connection of the user's own agent; `kind` and `clientWhere` are left out while the API does not answer them. */
export type ContributeMcpToken = ContributeMcpTokenFieldsFragment &
  Partial<Omit<ContributeMcpConnectionFieldsFragment, 'id'>>;

export type ContributeOwnAgent = {
  paths: ContributePathsFieldsFragment;
  tokens: ContributeMcpToken[];
  /** Agents sign in with GitHub: the setup leads with the sign-in, a token is the fallback. */
  signIn?: boolean;
};

/** What one read of an attempt answers. Each beside the review is its own, so an API without it leaves the rest. */
type AttemptRead<Q extends { contributeAttempt?: unknown }> = Omit<NonNullable<Q['contributeAttempt']>, '__typename'>;

/** One attempt in a read of several. */
type AttemptRow<Q extends { contributeAttempts?: unknown[] | null }> = Omit<
  NonNullable<Q['contributeAttempts']>[number],
  '__typename'
>;

/** A signal, with its run where that read answered. */
export type ContributePrSignal = ContributePrSignalFieldsFragment &
  Partial<Omit<ContributePrSignalRunFieldsFragment, '__typename'>>;

/** The pull request needs the user: what happened on it since they last acted on it, newest last. */
export type ContributeNeedsYou = { since: string; signals: ContributePrSignal[] };

/** One follow-up run; the replies it `drafted` are asked in the lists' own read. */
export type ContributeFollowUpRound = ContributeFollowUpRoundFieldsFragment & { drafted?: number | null };

/** A pull request's follow-up runs, with the fields the flow's reads add. */
export type ContributeFollowUps = ContributeFollowUpsFieldsFragment & {
  /** Each run so far, oldest first. */
  history?: ContributeFollowUpRound[] | null;
  /** When the last run ended. */
  lastEndedAt?: string | null;
};

/** One attempt: an agent session on one issue, and what came of it. A field of a read of its own is optional. */
export type ContributeAttempt = Omit<ContributeAttemptFieldsFragment, '__typename'> &
  Partial<
    Omit<AttemptRow<ContributeAttemptsFollowUpsQuery>, 'needsYou' | 'followUps'> &
      Omit<AttemptRow<ContributeAttemptsMovesQuery>, 'round'> &
      AttemptRow<ContributeAttemptsOwnAgentQuery> &
      AttemptRead<ContributeAttemptReviewReasonQuery> &
      Omit<AttemptRead<ContributeAttemptHoldQuery>, 'newcomersLabel'> &
      AttemptRead<ContributeAttemptCheckStopQuery> &
      AttemptRead<ContributeAttemptLearnQuery>
  > & {
    needsYou?: ContributeNeedsYou | null;
    followUps?: ContributeFollowUps | null;
    round?: ContributeFollowUpRound | null;
  };

type AttemptReview = AttemptRead<ContributeAttemptQuery>;
type AttemptResult = NonNullable<AttemptReview['result']>;

/** What the run made of it, with what the flow and the conventions add. */
type ContributeAttemptResult = Omit<AttemptResult, 'tests'> & {
  tests: (AttemptResult['tests'][number] & {
    /** It could not run at all (dependencies, a toolchain). */
    notRun?: boolean | null;
  })[];
  /** The title the user's own agent proposed. */
  prTitle?: string | null;
};

/** A hosted session's latest go/no-go, with a no-go's release. */
export type ContributeGoNoGo = NonNullable<AttemptRead<ContributeAttemptDecisionsQuery>['goNoGo']> &
  Partial<Omit<NonNullable<AttemptRead<ContributeAttemptRetryQuery>['goNoGo']>, '__typename'>>;

/** One attempt for the review screen. `patch` is `git format-patch` text: untrusted, rendered as text only. */
export type ContributeAttemptDetail = ContributeAttempt &
  Omit<AttemptReview, 'submit' | 'result'> & {
    /** A submission, with its steps' clock. */
    submit?: (ContributeAttemptSubmitFieldsFragment & Partial<ContributeSubmitClockFieldsFragment>) | null;
    result?: ContributeAttemptResult | null;
    goNoGo?: ContributeGoNoGo | null;
    replyDrafts?: ContributeReplyDraft[];
  } & Partial<
    AttemptRead<ContributeAttemptHoldQuery> &
      AttemptRead<ContributeAttemptDcoQuery> &
      AttemptRead<ContributeAttemptDisclosureQuery> &
      AttemptRead<ContributeAttemptTimelineQuery> &
      AttemptRead<ContributeAttemptBodyUpdateQuery> &
      AttemptRead<ContributeAttemptProofQuery> &
      AttemptRead<ContributeAttemptRepoRulesQuery> &
      AttemptRead<ContributeAttemptClaimStepsQuery> &
      AttemptRead<ContributeAttemptCheckNotesQuery> &
      Omit<AttemptRead<ContributeAttemptRetryQuery>, 'goNoGo'> &
      Omit<AttemptRead<ContributeAttemptDecisionsQuery>, 'goNoGo'> &
      Pick<AttemptRead<ContributeAttemptFollowUpFlowQuery>, 'reviewFeedback'> &
      Omit<AttemptRead<ContributeAttemptRepliesPlanQuery>, 'replyDrafts'> &
      Omit<AttemptRead<ContributeAttemptOneCommentFirstQuery>, 'replyDrafts'>
  > &
  ContributeConventionsFields;

/** What the flow's reads and the plan's add to a reply. */
type ReplyExtras = Partial<
  Omit<ContributeReplyDraftFlowFieldsFragment & ContributeReplyPlanFieldsFragment, '__typename'> &
    Pick<AttemptRead<ContributeAttemptOneCommentFirstQuery>['replyDrafts'][number], 'commentReason'>
>;

/** A reply a follow-up drafted; posted on GitHub only once the user approves it. Its text is untrusted. */
export type ContributeReplyDraft = Omit<ContributeReplyDraftFieldsFragment, '__typename'> & ReplyExtras;

/**
 * A reply draft the user can approve now, with its pull request. `inReview`: its follow-up is itself waiting for the
 * user (in review, or about to be submitted by autopilot), so the draft is part of that review. The list's reads answer
 * the plan's fields alone; the flow's are here too, so a helper takes a reply of either kind.
 */
export type ContributeReplyWaiting = Omit<
  NonNullable<ContributeRepliesWaitingQuery['contributeRepliesWaiting']>[number],
  '__typename'
> &
  ReplyExtras;

/** One of the user's pull requests opened through Contribute. */
export type ContributeContribution = {
  attemptId: string;
  issueId: string;
  repositoryId: string;
  nameWithOwner?: string | null;
  issueNumber: number;
  title?: string | null;
  pullRequest: ContributeAttemptPullRequestFieldsFragment;
  costUsd: number;
  /** The open pull request needs the user; `undefined` while the API does not answer it. */
  needsYou?: ContributeNeedsYou | null;
  /** The pull request's follow-up rounds; `undefined` while the API does not answer them. */
  followUps?: ContributeFollowUps;
  /** Who made it: a session on the user's key, or their own agent; `undefined` while the API does not answer it. */
  runner?: ContributeAttemptRunner;
  agent?: ContributeAgentFieldsFragment | null;
  openedBy?: ContributeOpenedBy | null;
  /**
   * The open pull request's last fix, what it fails of the repo's rules, and the agreement to sign; `undefined` while
   * the API does not answer them.
   */
  prFix?: ContributePrFixFieldsFragment | null;
  prIssues?: ContributePrIssueFieldsFragment[];
  conventions?: Pick<ContributeRepoConventionsFieldsFragment, 'cla'> | null;
  /** A review bot's ask for proof and the proof under way, as the lists read them; `undefined` while not answered. */
  proof?: ContributeProofBrief | null;
};

/**
 * A poll's answer: what moved, the work in progress when it was read too, and the count of what needs the user when it
 * was read too (each left out when it was not; null when the API did not answer it).
 */
export type ContributeChangesRead = {
  changes: ContributeChangesFieldsFragment;
  activity?: ContributeActivityFieldsFragment | null;
  needsYou?: number | null;
};

/** The ask and the proof's state alone, as a list reads them. */
export type ContributeProofBrief = {
  ask?: Pick<ContributeProofAskFieldsFragment, 'bot' | 'title' | 'at'> | null;
  session?:
    | (Pick<ContributeProofSessionFieldsFragment, 'id' | 'state' | 'stateAt' | 'endedReason'> & {
        result?: { outcome: ContributeProofOutcome } | null;
      })
    | null;
};
