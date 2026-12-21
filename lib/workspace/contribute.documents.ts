import type {
  ContributeActivity,
  ContributeAttempt,
  ContributeAttemptDetail,
  ContributeAttemptFollowUpFields,
  ContributeAttemptMode,
  ContributeAttemptState,
  ContributeAttemptSubmit,
  ContributeAutopilot,
  ContributeChanges,
  ContributeCheckLimitView,
  ContributeCheckStatusView,
  ContributeClaimStep,
  ContributeComingSoonProvider,
  ContributeConnectKeyResult,
  ContributeConnectLimits,
  ContributeDeleteDataResult,
  ContributeEmailSettings,
  ContributeEmailSettingsInput,
  ContributeFeedbackContext,
  ContributeFeedbackTopic,
  ContributeFollowUpRound,
  ContributeFollowUps,
  ContributeGoNoGo,
  ContributeGrant,
  ContributeHelpedLike,
  ContributeIssue,
  ContributeIssuePageAnswer,
  ContributeIssueStatus,
  ContributeIssuesFilter,
  ContributeLimits,
  ContributeMaintainerFacts,
  ContributeMaintainerRepoConfig,
  ContributeMaintainerRepos,
  ContributeMcpToken,
  ContributeMcpTokenCreated,
  ContributeNeedsYou,
  ContributeNeedsYouCount,
  ContributeOAuthClientWhere,
  ContributeOAuthRequest,
  ContributeOnboardedVia,
  ContributeOptOutResult,
  ContributeOwnAgentFields,
  ContributePaths,
  ContributePrAction,
  ContributePrCardView,
  ContributePreferences,
  ContributePreferencesInput,
  ContributePrFeedbackResult,
  ContributePrNote,
  ContributePrNotes,
  ContributeProof,
  ContributeProofSession,
  ContributePrSignalKind,
  ContributePrUndoResult,
  ContributeRepliesOneComment,
  ContributeRepliesPlanFields,
  ContributeReplyDraft,
  ContributeReplyDraftFlow,
  ContributeReplyPlanFields,
  ContributeReplyUserDismissReason,
  ContributeReplyWaiting,
  ContributeRepoRules,
  ContributeReportReason,
  ContributeRetry,
  ContributeReviewFeedback,
  ContributeScheduleCounts,
  ContributeSet,
  ContributeSetAddResult,
  ContributeSetFallback,
  ContributeSetList,
  ContributeSetListMode,
  ContributeSetMode,
  ContributeSettings,
  ContributeSettingsInput,
  ContributeSides,
  Contributor,
} from './contribute.types';
import * as activityGql from './graphql/activity.generated';
import * as agentGql from './graphql/agent.generated';
import * as attemptGql from './graphql/attempt.generated';
import * as followUpsGql from './graphql/follow-ups.generated';
import * as issuesGql from './graphql/issues.generated';
import * as maintainerGql from './graphql/maintainer.generated';
import * as overviewGql from './graphql/overview.generated';
import * as proofGql from './graphql/proof.generated';
import * as setGql from './graphql/set.generated';
import * as settingsGql from './graphql/settings.generated';
import * as setupGql from './graphql/setup.generated';
import type { ContributeConventionsFields, ContributePrFixKind } from './pr-conventions';
import type DocumentNode from '@/types/typed-document-node';

/**
 * Contribute's operations (`./graphql/*.gql`) under the hand-written types their callers still use. A caller that takes
 * the generated type imports the document from the generated file, and its line here goes.
 */
const doc = <TData, TVariables extends Record<string, unknown> = Record<string, never>>(document: unknown) =>
  document as DocumentNode<TData, TVariables>;

type FollowUpFieldsOf<T> = T & { attemptId: string };

/** A reply's plan fields, by id, to merge into the drafts read. */
export type ReplyPlanRow = Partial<ContributeReplyPlanFields> & { draftId: string };

type OwnAgentRow = Partial<ContributeOwnAgentFields> & { attemptId: string };

export const ContributeOwnAgentDocument = doc<{
  contribute: { contributor: { paths: ContributePaths } | null; mcpTokens: ContributeMcpToken[] } | null;
}>(agentGql.ContributeOwnAgentDocument);

export const CreateMcpTokenDocument = doc<{ createMcpToken: ContributeMcpTokenCreated }, { name: string }>(
  agentGql.CreateMcpTokenDocument,
);

export const RevokeMcpTokenDocument = doc<{ revokeMcpToken: boolean }, { id: string }>(agentGql.RevokeMcpTokenDocument);

export const ContributeMcpConnectionsDocument = doc<{
  contribute: {
    mcpTokens: { id: string; kind: 'PERSONAL' | 'OAUTH'; clientWhere: ContributeOAuthClientWhere | null }[] | null;
  } | null;
}>(agentGql.ContributeMcpConnectionsDocument);

export const ContributeAgentConnectedDocument = doc<
  { contributeAgentConnected: { onboardedAt: string | null; tokenUsedAt: string | null } | null },
  { tokenId?: string | null; since?: string | null }
>(agentGql.ContributeAgentConnectedDocument);

export const ContributeMcpSignInDocument = doc<{ contributeMcpSignIn: boolean }>(agentGql.ContributeMcpSignInDocument);

export const ContributeOAuthRequestDocument = doc<
  { contributeOAuthRequest: ContributeOAuthRequest | null; contributeSetup: boolean; contributeOpen: boolean },
  { requestId: string }
>(agentGql.ContributeOAuthRequestDocument);

export const ApproveContributeOAuthDocument = doc<
  { approveContributeOAuth: { redirectTo: string } },
  { requestId: string }
>(agentGql.ApproveContributeOAuthDocument);

export const ApproveContributeOAuthAsReviewerDocument = doc<
  { approveContributeOAuthAsReviewer: { redirectTo: string } },
  { requestId: string; username: string; password: string }
>(agentGql.ApproveContributeOAuthAsReviewerDocument);

export const SendBackToAgentDocument = doc<
  { sendBackToAgent: Pick<ContributeAttempt, 'attemptId' | 'state'> },
  { attemptId: string; note: string }
>(agentGql.SendBackToAgentDocument);

export const ContributeAttemptsOwnAgentDocument = doc<
  { contributeAttempts: OwnAgentRow[] | null },
  { state?: ContributeAttemptState; first?: number }
>(agentGql.ContributeAttemptsOwnAgentDocument);

export const ContributeAttemptOwnAgentDocument = doc<
  { contributeAttempt: (OwnAgentRow & { result: { prTitle: string | null } | null }) | null },
  { id: string }
>(agentGql.ContributeAttemptOwnAgentDocument);

export const ContributeOpenDocument = doc<{ contributeOpen: boolean }>(setupGql.ContributeOpenDocument);

export const ContributeSetupDocument = doc<{ contributeSetup: boolean }>(setupGql.ContributeSetupDocument);

export const ContributeSetupStateDocument = doc<{ contributeSetupState: string }>(
  setupGql.ContributeSetupStateDocument,
);

export const RetryContributeSetupDocument = doc<{ retryContributeSetup: string }>(
  setupGql.RetryContributeSetupDocument,
);

export const ContributeFirstFetchDocument = doc<{ contributeFirstFetch: boolean }>(
  setupGql.ContributeFirstFetchDocument,
);

export const ContributePreviewDocument = doc<{
  contribute: { previewAllowed: boolean } | null;
  contributeSetup: boolean;
  contributeSetupState?: string | null;
}>(setupGql.ContributePreviewDocument);

export const ContributeOverviewDocument = doc<{
  contribute: { previewAllowed: boolean; contributor: Contributor | null } | null;
}>(overviewGql.ContributeOverviewDocument);

export const ContributeAutopilotDocument = doc<{
  contribute: {
    contributor: { autopilot: Pick<ContributeAutopilot, 'mergedToUnlock' | 'lockedAt' | 'available'> } | null;
  } | null;
}>(overviewGql.ContributeAutopilotDocument);

export const ContributeAutopilotNoticeDocument = doc<{
  contribute: { contributor: { autopilot: Pick<ContributeAutopilot, 'noticeTo'> } | null } | null;
}>(overviewGql.ContributeAutopilotNoticeDocument);

export const ContributeAttemptReviewReasonDocument = doc<
  { contributeAttempt: Pick<ContributeAttemptDetail, 'attemptId' | 'reviewReason' | 'reviewAt'> | null },
  { id: string }
>(attemptGql.ContributeAttemptReviewReasonDocument);

export const ContributeAttemptHoldDocument = doc<
  {
    contributeAttempt: { attemptId: string; reviewReasonSource: string | null; newcomersLabel: string | null } | null;
  },
  { id: string }
>(attemptGql.ContributeAttemptHoldDocument);

export const ContributeOnboardingDocument = doc<{
  contribute: {
    contributor: { onboardedAt: string | null; onboardedVia: ContributeOnboardedVia | null } | null;
  } | null;
}>(setupGql.ContributeOnboardingDocument);

export const ContributeSignsDocument = doc<{
  contribute: { contributor: { contributeOnboardedAt: string | null; learnOnboardedAt: string | null } | null } | null;
}>(setupGql.ContributeSignsDocument);

export const MarkContributeOnboardedDocument = doc<{ markContributeOnboarded: boolean }>(
  setupGql.MarkContributeOnboardedDocument,
);

export const ContributeGrantDocument = doc<{ contribute: { grant: ContributeGrant } | null }>(
  settingsGql.ContributeGrantDocument,
);

export const ContributeLimitsDocument = doc<{
  contribute: { contributor: { limits: ContributeLimits } | null } | null;
}>(overviewGql.ContributeLimitsDocument);

export const ContributeIssuesMaskedDocument = doc<
  { contributeIssues: ContributeIssuePageAnswer | null },
  { first?: number; after?: string; filter?: ContributeIssuesFilter }
>(issuesGql.ContributeIssuesMaskedDocument);

export const ContributeAttemptRepoRulesDocument = doc<
  { contributeAttempt: { attemptId: string; repoRules: ContributeRepoRules | null } | null },
  { id: string }
>(attemptGql.ContributeAttemptRepoRulesDocument);

export const ContributeAttemptBodyUpdateDocument = doc<
  { contributeAttempt: { attemptId: string; prBodyUpdate?: string | null } | null },
  { id: string }
>(attemptGql.ContributeAttemptBodyUpdateDocument);

export const ContributeAttemptClaimStepsDocument = doc<
  { contributeAttempt: { attemptId: string; claimSteps: ContributeClaimStep[] } | null },
  { id: string }
>(attemptGql.ContributeAttemptClaimStepsDocument);

/** The pull request's check notes and a run's check verdicts, by attempt, to merge into the attempt read. */
export type CheckNotesRead = Pick<ContributeAttemptDetail, 'attemptId' | 'checkNotes' | 'checkVerdicts'>;

export const ContributeAttemptCheckNotesDocument = doc<{ contributeAttempt: CheckNotesRead | null }, { id: string }>(
  attemptGql.ContributeAttemptCheckNotesDocument,
);

export const ContributeIssueStatusDocument = doc<
  { contributeIssueStatus: ContributeIssueStatus[] | null },
  { issueIds: string[] }
>(issuesGql.ContributeIssueStatusDocument);

export const ConnectClaudeKeyDocument = doc<
  { connectClaudeKey: ContributeConnectKeyResult },
  { key: string; plan: string; renewalDay: number; confirmedLimit: boolean; cycleCapUsd?: number }
>(overviewGql.ConnectClaudeKeyDocument);

export const ConnectClaudeKeyWithLimitsDocument = doc<
  { connectClaudeKey: ContributeConnectKeyResult },
  {
    key: string;
    plan: string;
    renewalDay: number;
    confirmedLimit: boolean;
    cycleCapUsd?: number;
    limits: ContributeConnectLimits;
  }
>(overviewGql.ConnectClaudeKeyWithLimitsDocument);

export const ContributeFeedComputedAtDocument = doc<{ contributeFeedComputedAt: { computedAt: string | null } | null }>(
  issuesGql.ContributeFeedComputedAtDocument,
);

export const ContributeProfileLanguagesDocument = doc<
  { user: { sLangs: { name: string }[] | null } | null },
  { login: string; limit: number }
>(settingsGql.ContributeProfileLanguagesDocument);

export const RemoveLlmKeyDocument = doc<{ removeLlmKey: boolean }>(overviewGql.RemoveLlmKeyDocument);

export const SetContributeSettingsDocument = doc<
  { setContributeSettings: ContributeSettings },
  { settings: ContributeSettingsInput }
>(overviewGql.SetContributeSettingsDocument);

export const SetPreferencesDocument = doc<
  { setPreferences: ContributePreferences },
  { preferences: ContributePreferencesInput }
>(overviewGql.SetPreferencesDocument);

export const NoteProviderInterestDocument = doc<{ noteProviderInterest: boolean }, { provider: string }>(
  settingsGql.NoteProviderInterestDocument,
);

export const WithdrawProviderInterestDocument = doc<{ withdrawProviderInterest: boolean }, { provider: string }>(
  settingsGql.WithdrawProviderInterestDocument,
);

export const ContributeProviderInterestsDocument = doc<{
  contribute: { providerInterests: ContributeComingSoonProvider[] | null } | null;
}>(settingsGql.ContributeProviderInterestsDocument);

export const DeleteContributeDataDocument = doc<{ deleteContributeData: ContributeDeleteDataResult }>(
  settingsGql.DeleteContributeDataDocument,
);

export const RevokeGithubGrantDocument = doc<{ revokeGithubGrant: boolean }>(settingsGql.RevokeGithubGrantDocument);

export const ContributeEmailSettingsDocument = doc<{ contributeEmailSettings: ContributeEmailSettings | null }>(
  settingsGql.ContributeEmailSettingsDocument,
);

export const SetContributeEmailSettingsDocument = doc<
  { setContributeEmailSettings: ContributeEmailSettings },
  ContributeEmailSettingsInput
>(settingsGql.SetContributeEmailSettingsDocument);

export const SkipIssueDocument = doc<{ skipIssue: boolean }, { issueId: string }>(issuesGql.SkipIssueDocument);

export const ContributeAttemptsDocument = doc<
  { contributeAttempts: ContributeAttempt[] | null },
  { state?: ContributeAttemptState; first?: number }
>(attemptGql.ContributeAttemptsDocument);

export const ContributeAttemptDocument = doc<{ contributeAttempt: ContributeAttemptDetail | null }, { id: string }>(
  attemptGql.ContributeAttemptDocument,
);

export const ContributeAttemptSubmitClockDocument = doc<
  { contributeAttempt: { attemptId: string; submit: ContributeAttemptSubmit | null } | null },
  { id: string }
>(attemptGql.ContributeAttemptSubmitClockDocument);

export const ContributeAttemptConventionsDocument = doc<
  {
    contributeAttempt:
      | (Required<ContributeConventionsFields> & { attemptId: string; result: { prTitle: string | null } | null })
      | null;
  },
  { id: string }
>(attemptGql.ContributeAttemptConventionsDocument);

export const FixContributePullRequestDocument = doc<
  { fixContributePullRequest: Required<ContributeConventionsFields> & { attemptId: string } },
  { attemptId: string; kind: ContributePrFixKind; title?: string | null; body?: string | null }
>(attemptGql.FixContributePullRequestDocument);

export const ContributeAttemptDcoDocument = doc<
  { contributeAttempt: { attemptId: string; dcoRequired: boolean } | null },
  { id: string }
>(attemptGql.ContributeAttemptDcoDocument);

export const ContributeAttemptDisclosureDocument = doc<
  { contributeAttempt: { attemptId: string; prFooter: string; prCoAuthored: boolean | null } | null },
  { id: string }
>(attemptGql.ContributeAttemptDisclosureDocument);

export const ContributeAttemptTimelineDocument = doc<
  {
    contributeAttempt: {
      attemptId: string;
      prFooterTimeline: string | null;
      timeline: { eligible: boolean; shown: boolean | null } | null;
    } | null;
  },
  { id: string }
>(attemptGql.ContributeAttemptTimelineDocument);

export const ContributeAttemptCheckStopDocument = doc<
  { contributeAttempt: { attemptId: string; checkLimit: ContributeCheckLimitView | null } | null },
  { id: string }
>(attemptGql.ContributeAttemptCheckStopDocument);

export const ContributeAttemptRetryDocument = doc<
  {
    contributeAttempt: {
      attemptId: string;
      retry: ContributeRetry | null;
      goNoGo: Pick<ContributeGoNoGo, 'release'> | null;
    } | null;
  },
  { id: string }
>(attemptGql.ContributeAttemptRetryDocument);

export const ContributeAttemptDecisionsDocument = doc<
  {
    contributeAttempt: {
      attemptId: string;
      goNoGo: ContributeGoNoGo | null;
      brief: string | null;
    } | null;
  },
  { id: string }
>(attemptGql.ContributeAttemptDecisionsDocument);

export const ContributeAttemptsFollowUpsDocument = doc<
  { contributeAttempts: FollowUpFieldsOf<ContributeAttemptFollowUpFields>[] | null },
  { state?: ContributeAttemptState; first?: number }
>(followUpsGql.ContributeAttemptsFollowUpsDocument);

export const ContributeAttemptFollowUpsDocument = doc<
  {
    contributeAttempt: FollowUpFieldsOf<
      ContributeAttemptFollowUpFields & { replyDrafts: ContributeReplyDraft[] }
    > | null;
  },
  { id: string }
>(followUpsGql.ContributeAttemptFollowUpsDocument);

/** A run's replies plan: the org's refusal, the probe, what one comment would post, its comments, each reply's plan. */
export type RepliesPlanRead = Partial<ContributeRepliesPlanFields> & {
  attemptId: string;
  replyDrafts?: ReplyPlanRow[] | null;
};

export const ContributeAttemptRepliesPlanDocument = doc<{ contributeAttempt: RepliesPlanRead | null }, { id: string }>(
  followUpsGql.ContributeAttemptRepliesPlanDocument,
);

export const ContributeAttemptOneCommentFirstDocument = doc<
  { contributeAttempt: RepliesPlanRead | null },
  { id: string }
>(followUpsGql.ContributeAttemptOneCommentFirstDocument);

export const ApproveRepliesAsOneCommentDocument = doc<
  { approveRepliesAsOneComment: ContributeRepliesOneComment },
  { attemptId: string; requestId: string; draftIds?: string[]; batchId?: string }
>(followUpsGql.ApproveRepliesAsOneCommentDocument);

export type FollowUpFlowRead = {
  attemptId: string;
  checkStatus: ContributeCheckStatusView | null;
  reviewFeedback: ContributeReviewFeedback | null;
  round: ContributeFollowUpRound | null;
  followUps: { history: ContributeFollowUpRound[] | null } | null;
  result: { tests: { command: string; notRun: boolean | null }[] } | null;
  replyDrafts: (ContributeReplyDraftFlow & { draftId: string })[];
};

export const ContributeAttemptFollowUpFlowDocument = doc<
  { contributeAttempt: FollowUpFlowRead | null },
  { id: string }
>(followUpsGql.ContributeAttemptFollowUpFlowDocument);

export const StartFollowUpOnDocument = doc<
  { startFollowUp: ContributeAttempt },
  { prId: string; commentIds: string[]; reason?: string | null }
>(attemptGql.StartFollowUpOnDocument);

export const ApproveFollowUpDocument = doc<
  { approveAttempt: ContributeAttempt },
  { id: string; title: string; replies: { draftId: string; text: string; send: boolean }[] }
>(attemptGql.ApproveFollowUpDocument);

export const SetResolveHumansDocument = doc<
  { setContributeSettings: { resolveHumanThreads: boolean } },
  { on: boolean }
>(overviewGql.SetResolveHumansDocument);

export const StartFollowUpDocument = doc<
  { startFollowUp: ContributeAttempt },
  { prId: string; reason?: string | null }
>(attemptGql.StartFollowUpDocument);

export const MarkNeedsYouHandledDocument = doc<{ markNeedsYouHandled: ContributeAttempt }, { prId: string }>(
  attemptGql.MarkNeedsYouHandledDocument,
);

export const MarkNeedsYouHandledKindsDocument = doc<
  { markNeedsYouHandled: ContributeAttempt },
  { prId: string; kinds: ContributePrSignalKind[] }
>(attemptGql.MarkNeedsYouHandledKindsDocument);

/** The signals with their run, and when the last run ended, as they merge into what the follow-up fields read. */
export type NeedsYouMovesRow = {
  attemptId: string;
  needsYou: ContributeNeedsYou | null;
  followUps: Pick<ContributeFollowUps, 'lastEndedAt'> | null;
};

/** A follow-up's round, our checks and its step, in a list. */
export type RunMovesRow = Pick<ContributeAttempt, 'attemptId' | 'round' | 'checkStatus' | 'followUpStep'>;

export const ContributeAttemptsMovesDocument = doc<
  { contributeAttempts: RunMovesRow[] | null },
  { state?: ContributeAttemptState; first?: number }
>(followUpsGql.ContributeAttemptsMovesDocument);

export const ContributeAttemptMovesDocument = doc<{ contributeAttempt: NeedsYouMovesRow | null }, { id: string }>(
  followUpsGql.ContributeAttemptMovesDocument,
);

export const IgnoreReviewThreadsDocument = doc<
  { ignoreReviewThreads: string[] },
  { prId: string; commentIds: string[]; ignore: boolean }
>(followUpsGql.IgnoreReviewThreadsDocument);

export const VetoAutopilotDocument = doc<{ vetoAutopilot: ContributeAttempt }, { attemptId: string }>(
  attemptGql.VetoAutopilotDocument,
);

export const ApproveReplyDocument = doc<
  { approveReply: ContributeReplyDraft },
  { draftId: string; asComment?: boolean }
>(followUpsGql.ApproveReplyDocument);

export const DismissReplyDocument = doc<
  { dismissReply: ContributeReplyDraft },
  { draftId: string; reason: ContributeReplyUserDismissReason }
>(followUpsGql.DismissReplyDocument);

export const ApproveAttemptDocument = doc<
  { approveAttempt: ContributeAttempt },
  { id: string; title: string; body: string; dco: boolean }
>(attemptGql.ApproveAttemptDocument);

export const ApproveAttemptWithTimelineDocument = doc<
  { approveAttempt: ContributeAttempt },
  { id: string; title: string; body: string; dco: boolean; timeline: boolean }
>(attemptGql.ApproveAttemptWithTimelineDocument);

export const RetryAttemptDocument = doc<{ retryAttempt: ContributeAttempt }, { id: string; note: string | null }>(
  attemptGql.RetryAttemptDocument,
);

export const DiscardAttemptDocument = doc<{ discardAttempt: ContributeAttempt }, { id: string }>(
  attemptGql.DiscardAttemptDocument,
);

export const IssuesForProfileDocument = doc<{ issuesForProfile: ContributeIssue[] | null }, { login: string }>(
  issuesGql.IssuesForProfileDocument,
);

export const MaintainerReposDocument = doc<{ maintainerRepos: ContributeMaintainerRepos }, { token: string }>(
  maintainerGql.MaintainerReposDocument,
);

export const MaintainerReposWithRulesDocument = doc<{ maintainerRepos: ContributeMaintainerRepos }, { token: string }>(
  maintainerGql.MaintainerReposWithRulesDocument,
);

export const SetContributeMaintainerConfigDocument = doc<
  { setContributeMaintainerConfig: ContributeMaintainerRepoConfig },
  { token: string; repoId: string; key: string; value: string | null }
>(maintainerGql.SetContributeMaintainerConfigDocument);

export const OptOutReposDocument = doc<{ optOutRepos: ContributeOptOutResult[] }, { token: string; repoIds: string[] }>(
  maintainerGql.OptOutReposDocument,
);

export const OptInReposDocument = doc<{ optInRepos: ContributeOptOutResult[] }, { token: string; repoIds: string[] }>(
  maintainerGql.OptInReposDocument,
);

export const ContributeMaintainerFactsDocument = doc<{ contributeMaintainerFacts: ContributeMaintainerFacts }>(
  maintainerGql.ContributeMaintainerFactsDocument,
);

export const ContributePrCardDocument = doc<
  { contributePrCard: ContributePrCardView },
  { from?: string; pr?: string; token?: string }
>(maintainerGql.ContributePrCardDocument);

export const ReportContributePrDocument = doc<
  { reportContributePr: ContributePrFeedbackResult },
  {
    token: string;
    from: string;
    reasons: ContributeReportReason[];
    details: string | null;
    replyTo: string | null;
    actions: ContributePrAction[];
  }
>(maintainerGql.ReportContributePrDocument);

export const ContributePrHelpedDocument = doc<
  { contributePrHelped: ContributePrFeedbackResult },
  {
    token: string;
    from: string;
    likes: ContributeHelpedLike[];
    word: string | null;
    mayQuote: boolean;
    replyTo: string | null;
  }
>(maintainerGql.ContributePrHelpedDocument);

export const UndoContributePrActionDocument = doc<
  { undoContributePrAction: ContributePrUndoResult },
  { token: string; feedbackId: string; repoId: string; kind: ContributePrAction }
>(maintainerGql.UndoContributePrActionDocument);

export const ContributePrNotesDocument = doc<{ contributePrNotes: ContributePrNotes | null }, { attemptId: string }>(
  maintainerGql.ContributePrNotesDocument,
);

export const HideContributePrNoteDocument = doc<
  { hideContributePrNote: ContributePrNote },
  { feedbackId: string; hidden: boolean }
>(maintainerGql.HideContributePrNoteDocument);

export const ContributeRepliesWaitingDocument = doc<{ contributeRepliesWaiting: ContributeReplyWaiting[] | null }>(
  followUpsGql.ContributeRepliesWaitingDocument,
);

export const ContributeRepliesWaitingPlanDocument = doc<{ contributeRepliesWaiting: ReplyPlanRow[] | null }>(
  followUpsGql.ContributeRepliesWaitingPlanDocument,
);

export const ContributeScheduleCountsDocument = doc<{
  contribute: { contributor: { scheduleCounts: ContributeScheduleCounts | null } | null } | null;
}>(overviewGql.ContributeScheduleCountsDocument);

export const ContributeSetDocument = doc<{ contributeSet: ContributeSet | null }>(setGql.ContributeSetDocument);

export const ContributeActivityDocument = doc<{ contributeActivity: ContributeActivity | null }>(
  activityGql.ContributeActivityDocument,
);

export const ContributeChangesDocument = doc<{ contributeChanges: ContributeChanges | null }, { since: string | null }>(
  activityGql.ContributeChangesDocument,
);

export const ContributeNeedsYouCountDocument = doc<{ contributeNeedsYou: ContributeNeedsYouCount | null }>(
  activityGql.ContributeNeedsYouCountDocument,
);

export const ContributeAttemptRefDocument = doc<
  {
    contributeAttempt: {
      attemptId: string;
      kind: 'FIRST' | 'FOLLOW_UP';
      mode: ContributeAttemptMode | null;
      nameWithOwner: string | null;
      number: number;
      followUpOf: { attemptId: string } | null;
      pullRequest: { prId: string } | null;
    } | null;
  },
  { id: string }
>(attemptGql.ContributeAttemptRefDocument);

export const ContributeAttemptByIssueDocument = doc<
  {
    contributeAttemptRef: {
      attemptId: string;
      mode: ContributeAttemptMode;
      repo: string;
      number: number;
      earlier: string[] | null;
    } | null;
  },
  { owner: string; repo: string; number: number }
>(attemptGql.ContributeAttemptByIssueDocument);

export const ContributeSidesDocument = doc<{ contribute: { sides: ContributeSides | null } | null }>(
  setupGql.ContributeSidesDocument,
);

export const SetContributeModeDocument = doc<{ setContributeMode: ContributeSet }, { mode: ContributeSetMode }>(
  setGql.SetContributeModeDocument,
);

export const SetContributeFallbackDocument = doc<
  { setContributeFallback: ContributeSet },
  { mode: ContributeSetListMode; fallback: ContributeSetFallback }
>(setGql.SetContributeFallbackDocument);

export const AddToContributeSetDocument = doc<
  { addToContributeSet: ContributeSetAddResult },
  { list: ContributeSetList; input: string }
>(setGql.AddToContributeSetDocument);

export const RemoveFromContributeSetDocument = doc<
  { removeFromContributeSet: ContributeSet },
  { list: ContributeSetList; repositoryIds: string[] }
>(setGql.RemoveFromContributeSetDocument);

export const IgnoreContributeRepoDocument = doc<{ ignoreContributeRepo: ContributeSet }, { repositoryId: string }>(
  setGql.IgnoreContributeRepoDocument,
);

export const UnignoreContributeRepoDocument = doc<{ unignoreContributeRepo: ContributeSet }, { repositoryId: string }>(
  setGql.UnignoreContributeRepoDocument,
);

export const ResolveContributeStackDocument = doc<{ resolveContributeStack: ContributeSet }>(
  setGql.ResolveContributeStackDocument,
);

export const SendContributeFeedbackDocument = doc<
  { sendContributeFeedback: boolean },
  { topic: ContributeFeedbackTopic; text: string; context?: ContributeFeedbackContext }
>(activityGql.SendContributeFeedbackDocument);

type ProofMoved = Pick<ContributeProofSession, 'id' | 'state'>;

export const ContributeAttemptProofDocument = doc<
  { contributeAttempt: { attemptId: string; proof: ContributeProof | null } | null },
  { id: string }
>(proofGql.ContributeAttemptProofDocument);

export const ApproveContributeProofDocument = doc<
  { approveContributeProof: ProofMoved },
  { id: string; checked: boolean }
>(proofGql.ApproveContributeProofDocument);

export const SendBackContributeProofDocument = doc<
  { sendBackContributeProof: ProofMoved },
  { id: string; note: string }
>(proofGql.SendBackContributeProofDocument);

export const DiscardContributeProofDocument = doc<{ discardContributeProof: ProofMoved }, { id: string }>(
  proofGql.DiscardContributeProofDocument,
);

export const TakeBackContributeProofDocument = doc<{ takeBackContributeProof: ProofMoved }, { id: string }>(
  proofGql.TakeBackContributeProofDocument,
);

export const PostContributeProofReplyDocument = doc<
  { postContributeProofReply: ProofMoved },
  { id: string; text: string }
>(proofGql.PostContributeProofReplyDocument);

export const RetryContributeProofDocument = doc<{ retryContributeProof: ProofMoved }, { id: string }>(
  proofGql.RetryContributeProofDocument,
);

export const ContributeAttemptLearnDocument = doc<
  {
    contributeAttempt: {
      attemptId: string;
      mode: ContributeAttemptMode;
      learnActiveAt: string | null;
      learnGatePassed: boolean | null;
    } | null;
  },
  { id: string }
>(attemptGql.ContributeAttemptLearnDocument);

type LearnRow = { attemptId: string; mode: ContributeAttemptMode; learnActiveAt: string | null };

export const ContributeAttemptsLearnDocument = doc<
  { contributeAttempts: LearnRow[] | null },
  { state?: string; first?: number }
>(attemptGql.ContributeAttemptsLearnDocument);

export const SetPrTimelineDocument = doc<
  { setContributePrTimeline: { attemptId: string; shown: boolean } },
  { attemptId: string; shown: boolean }
>(attemptGql.SetPrTimelineDocument);
