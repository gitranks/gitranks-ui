import DocumentNode from '@/types/typed-document-node';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  DateTime: { input: string; output: string; }
  JSON: { input: unknown; output: unknown; }
};

export type Contribute = {
  __typename?: 'Contribute';
  contributor?: Maybe<Contributor>;
  grant?: Maybe<ContributeGrant>;
  mcpTokens?: Maybe<Array<ContributeMcpToken>>;
  previewAllowed: Scalars['Boolean']['output'];
  providerInterests: Array<ContributeComingSoonProvider>;
};

export const ContributeAccessLevel = {
  Reduced: 'REDUCED',
  Standard: 'STANDARD',
  Suspended: 'SUSPENDED'
} as const;

export type ContributeAccessLevel = typeof ContributeAccessLevel[keyof typeof ContributeAccessLevel];
export const ContributeAccessReason = {
  FollowThrough: 'FOLLOW_THROUGH',
  NewAccount: 'NEW_ACCOUNT'
} as const;

export type ContributeAccessReason = typeof ContributeAccessReason[keyof typeof ContributeAccessReason];
export type ContributeActivity = {
  __typename?: 'ContributeActivity';
  items: Array<ContributeActivityItem>;
  readAt: Scalars['String']['output'];
  runs: Array<ContributeAgentRun>;
};

export type ContributeActivityItem = {
  __typename?: 'ContributeActivityItem';
  done?: Maybe<Scalars['Int']['output']>;
  expectedAt?: Maybe<Scalars['String']['output']>;
  kind: ContributeActivityKind;
  label: Scalars['String']['output'];
  repos: Array<ContributeActivityRepo>;
  startedAt: Scalars['String']['output'];
  tabs: Array<ContributeActivityTab>;
  total?: Maybe<Scalars['Int']['output']>;
};

export const ContributeActivityKind = {
  FirstReads: 'FIRST_READS',
  FirstReadsWaiting: 'FIRST_READS_WAITING',
  ReadsPaused: 'READS_PAUSED',
  StackResolve: 'STACK_RESOLVE'
} as const;

export type ContributeActivityKind = typeof ContributeActivityKind[keyof typeof ContributeActivityKind];
export type ContributeActivityRepo = {
  __typename?: 'ContributeActivityRepo';
  nameWithOwner: Scalars['String']['output'];
  repositoryId: Scalars['ID']['output'];
  stage: ContributeActivityRepoStage;
};

export const ContributeActivityRepoStage = {
  Checking: 'CHECKING',
  Paused: 'PAUSED',
  Queued: 'QUEUED',
  Read: 'READ',
  Reading: 'READING',
  Sorting: 'SORTING',
  Waiting: 'WAITING'
} as const;

export type ContributeActivityRepoStage = typeof ContributeActivityRepoStage[keyof typeof ContributeActivityRepoStage];
export const ContributeActivityTab = {
  Issues: 'ISSUES',
  Overview: 'OVERVIEW',
  Settings: 'SETTINGS'
} as const;

export type ContributeActivityTab = typeof ContributeActivityTab[keyof typeof ContributeActivityTab];
export type ContributeAgent = {
  __typename?: 'ContributeAgent';
  model?: Maybe<Scalars['String']['output']>;
  name: ContributeAgentName;
};

export type ContributeAgentConnected = {
  __typename?: 'ContributeAgentConnected';
  onboardedAt?: Maybe<Scalars['String']['output']>;
  tokenUsedAt?: Maybe<Scalars['String']['output']>;
};

export const ContributeAgentName = {
  Aider: 'AIDER',
  Antigravity: 'ANTIGRAVITY',
  ClaudeCode: 'CLAUDE_CODE',
  Cline: 'CLINE',
  Codex: 'CODEX',
  Copilot: 'COPILOT',
  Cursor: 'CURSOR',
  GeminiCli: 'GEMINI_CLI',
  Other: 'OTHER'
} as const;

export type ContributeAgentName = typeof ContributeAgentName[keyof typeof ContributeAgentName];
export type ContributeAgentRun = {
  __typename?: 'ContributeAgentRun';
  active: Scalars['Boolean']['output'];
  attemptId: Scalars['ID']['output'];
  autosubmitAt?: Maybe<Scalars['String']['output']>;
  budgetUsd?: Maybe<Scalars['Float']['output']>;
  elapsedSeconds: Scalars['Int']['output'];
  endReason?: Maybe<ContributeAttemptEndReason>;
  kind: ContributeAttemptKind;
  label: Scalars['String']['output'];
  lastCallAt?: Maybe<Scalars['String']['output']>;
  latestEvent?: Maybe<ContributeAttemptEvent>;
  nameWithOwner?: Maybe<Scalars['String']['output']>;
  number: Scalars['Int']['output'];
  phase: ContributeAgentRunPhase;
  prUrl?: Maybe<Scalars['String']['output']>;
  queuePosition?: Maybe<Scalars['Int']['output']>;
  queuedAt: Scalars['String']['output'];
  runner: ContributeAttemptRunner;
  settledAt?: Maybe<Scalars['String']['output']>;
  spendUsd?: Maybe<Scalars['Float']['output']>;
  startedAt?: Maybe<Scalars['String']['output']>;
  state: ContributeAttemptState;
  title?: Maybe<Scalars['String']['output']>;
};

export const ContributeAgentRunPhase = {
  AddressingReview: 'ADDRESSING_REVIEW',
  CheckingIssue: 'CHECKING_ISSUE',
  Done: 'DONE',
  Queued: 'QUEUED',
  Ready: 'READY',
  RunningChecks: 'RUNNING_CHECKS',
  Stopped: 'STOPPED',
  Submitting: 'SUBMITTING',
  WaitingForYou: 'WAITING_FOR_YOU',
  Working: 'WORKING'
} as const;

export type ContributeAgentRunPhase = typeof ContributeAgentRunPhase[keyof typeof ContributeAgentRunPhase];
export type ContributeAttempt = {
  __typename?: 'ContributeAttempt';
  agent?: Maybe<ContributeAgent>;
  approvedAt?: Maybe<Scalars['String']['output']>;
  attemptId: Scalars['ID']['output'];
  autopilot: Scalars['Boolean']['output'];
  autosubmitAt?: Maybe<Scalars['String']['output']>;
  budgetUsd: Scalars['Float']['output'];
  changesRequested?: Maybe<ContributeChangesRequested>;
  checkLimit?: Maybe<ContributeCheckLimit>;
  checkStatus?: Maybe<ContributeCheckStatusView>;
  checksPassed?: Maybe<Scalars['Boolean']['output']>;
  conventions?: Maybe<ContributeRepoConventions>;
  costUsd: Scalars['Float']['output'];
  createdAt: Scalars['String']['output'];
  endDetail?: Maybe<Scalars['String']['output']>;
  endReason?: Maybe<ContributeAttemptEndReason>;
  followUpOf?: Maybe<ContributeFollowUpOf>;
  followUpStep?: Maybe<ContributeFollowUpStep>;
  followUps?: Maybe<ContributeFollowUps>;
  issueId: Scalars['String']['output'];
  kind: ContributeAttemptKind;
  leaseUntil?: Maybe<Scalars['String']['output']>;
  model?: Maybe<ContributeModel>;
  nameWithOwner?: Maybe<Scalars['String']['output']>;
  needsYou?: Maybe<ContributeNeedsYou>;
  number: Scalars['Int']['output'];
  openedBy?: Maybe<ContributeOpenedBy>;
  prFix?: Maybe<ContributePrFix>;
  prIssues?: Maybe<Array<ContributePrConventionIssue>>;
  pullRequest?: Maybe<ContributeAttemptPullRequest>;
  repositoryId: Scalars['String']['output'];
  reviewAt?: Maybe<Scalars['String']['output']>;
  reviewReason?: Maybe<Scalars['String']['output']>;
  reviewReasonSource?: Maybe<Scalars['String']['output']>;
  round?: Maybe<ContributeFollowUpRound>;
  runner: ContributeAttemptRunner;
  sendBacksLeft: Scalars['Int']['output'];
  state: ContributeAttemptState;
  submit?: Maybe<ContributeAttemptSubmit>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt: Scalars['String']['output'];
  url?: Maybe<Scalars['String']['output']>;
};

export type ContributeAttemptApproval = {
  __typename?: 'ContributeAttemptApproval';
  at: Scalars['String']['output'];
  body: Scalars['String']['output'];
  dco: Scalars['Boolean']['output'];
  title: Scalars['String']['output'];
};

export type ContributeAttemptCheck = {
  __typename?: 'ContributeAttemptCheck';
  detail?: Maybe<Scalars['String']['output']>;
  name: ContributeAttemptCheckName;
  passed: Scalars['Boolean']['output'];
};

export const ContributeAttemptCheckName = {
  BinaryFiles: 'BINARY_FILES',
  CiConfig: 'CI_CONFIG',
  LicenseFiles: 'LICENSE_FILES',
  Lockfiles: 'LOCKFILES',
  MaxChangedLines: 'MAX_CHANGED_LINES',
  MaxFiles: 'MAX_FILES',
  NotEmpty: 'NOT_EMPTY',
  PatchParsed: 'PATCH_PARSED',
  Secrets: 'SECRETS',
  TestsPassed: 'TESTS_PASSED',
  TestTouched: 'TEST_TOUCHED',
  WorkflowPaths: 'WORKFLOW_PATHS'
} as const;

export type ContributeAttemptCheckName = typeof ContributeAttemptCheckName[keyof typeof ContributeAttemptCheckName];
export type ContributeAttemptCost = {
  __typename?: 'ContributeAttemptCost';
  goNoGoUsd: Scalars['Float']['output'];
  runtimeUsd: Scalars['Float']['output'];
  totalUsd: Scalars['Float']['output'];
  workUsd: Scalars['Float']['output'];
};

export type ContributeAttemptDetail = {
  __typename?: 'ContributeAttemptDetail';
  agent?: Maybe<ContributeAgent>;
  approval?: Maybe<ContributeAttemptApproval>;
  approvedAt?: Maybe<Scalars['String']['output']>;
  attemptId: Scalars['ID']['output'];
  autopilot: Scalars['Boolean']['output'];
  autosubmitAt?: Maybe<Scalars['String']['output']>;
  brief?: Maybe<Scalars['String']['output']>;
  budgetUsd: Scalars['Float']['output'];
  changesRequested?: Maybe<ContributeChangesRequested>;
  checkLimit?: Maybe<ContributeCheckLimit>;
  checkStatus?: Maybe<ContributeCheckStatusView>;
  checks: Array<ContributeAttemptCheck>;
  checksPassed?: Maybe<Scalars['Boolean']['output']>;
  claimSteps: Array<ContributeClaimStep>;
  conventions?: Maybe<ContributeRepoConventions>;
  cost: ContributeAttemptCost;
  costUsd: Scalars['Float']['output'];
  createdAt: Scalars['String']['output'];
  dcoRequired: Scalars['Boolean']['output'];
  endDetail?: Maybe<Scalars['String']['output']>;
  endReason?: Maybe<ContributeAttemptEndReason>;
  events: Array<ContributeAttemptEvent>;
  followUpOf?: Maybe<ContributeFollowUpOf>;
  followUpStep?: Maybe<ContributeFollowUpStep>;
  followUps?: Maybe<ContributeFollowUps>;
  goNoGo?: Maybe<ContributeGoNoGo>;
  issueId: Scalars['String']['output'];
  kind: ContributeAttemptKind;
  leaseUntil?: Maybe<Scalars['String']['output']>;
  model?: Maybe<ContributeModel>;
  nameWithOwner?: Maybe<Scalars['String']['output']>;
  needsYou?: Maybe<ContributeNeedsYou>;
  newcomersLabel?: Maybe<Scalars['String']['output']>;
  number: Scalars['Int']['output'];
  openedBy?: Maybe<ContributeOpenedBy>;
  patch?: Maybe<Scalars['String']['output']>;
  prBody?: Maybe<Scalars['String']['output']>;
  prCoAuthored?: Maybe<Scalars['Boolean']['output']>;
  prFix?: Maybe<ContributePrFix>;
  prFooter: Scalars['String']['output'];
  prIssues: Array<ContributePrConventionIssue>;
  prTitle?: Maybe<Scalars['String']['output']>;
  proof?: Maybe<ContributeProof>;
  pullRequest?: Maybe<ContributeAttemptPullRequest>;
  readiness?: Maybe<ContributeRepoReadiness>;
  replyDrafts: Array<ContributeReplyDraft>;
  repoRules?: Maybe<ContributeRepoRules>;
  repositoryId: Scalars['String']['output'];
  result?: Maybe<ContributeAttemptResult>;
  retry?: Maybe<ContributeRetry>;
  reviewAt?: Maybe<Scalars['String']['output']>;
  reviewFeedback?: Maybe<ContributeReviewFeedback>;
  reviewReason?: Maybe<Scalars['String']['output']>;
  reviewReasonSource?: Maybe<Scalars['String']['output']>;
  round?: Maybe<ContributeFollowUpRound>;
  runner: ContributeAttemptRunner;
  sendBacksLeft: Scalars['Int']['output'];
  state: ContributeAttemptState;
  submit?: Maybe<ContributeAttemptSubmit>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt: Scalars['String']['output'];
  url?: Maybe<Scalars['String']['output']>;
};

export const ContributeAttemptEndReason = {
  Budget: 'BUDGET',
  Cancelled: 'CANCELLED',
  ChecksFailed: 'CHECKS_FAILED',
  ClaimLost: 'CLAIM_LOST',
  Exhausted: 'EXHAUSTED',
  Failed: 'FAILED',
  KeyInvalid: 'KEY_INVALID',
  LimitReached: 'LIMIT_REACHED',
  McpExpired: 'MCP_EXPIRED',
  McpIdle: 'MCP_IDLE',
  NoGo: 'NO_GO',
  Released: 'RELEASED',
  ReviewExpired: 'REVIEW_EXPIRED',
  SubmitFailed: 'SUBMIT_FAILED',
  Timeout: 'TIMEOUT',
  User: 'USER'
} as const;

export type ContributeAttemptEndReason = typeof ContributeAttemptEndReason[keyof typeof ContributeAttemptEndReason];
export type ContributeAttemptEvent = {
  __typename?: 'ContributeAttemptEvent';
  at: Scalars['String']['output'];
  detail?: Maybe<Scalars['String']['output']>;
  state: ContributeAttemptState;
};

export const ContributeAttemptKind = {
  First: 'FIRST',
  FollowUp: 'FOLLOW_UP'
} as const;

export type ContributeAttemptKind = typeof ContributeAttemptKind[keyof typeof ContributeAttemptKind];
export type ContributeAttemptPullRequest = {
  __typename?: 'ContributeAttemptPullRequest';
  checks?: Maybe<ContributeChecksState>;
  closedAt?: Maybe<Scalars['String']['output']>;
  mergedAt?: Maybe<Scalars['String']['output']>;
  number: Scalars['Int']['output'];
  openedAt: Scalars['String']['output'];
  prId: Scalars['ID']['output'];
  reviewDecision?: Maybe<ContributeReviewDecision>;
  state: ContributePrState;
  syncedAt?: Maybe<Scalars['String']['output']>;
  url: Scalars['String']['output'];
};

export type ContributeAttemptResult = {
  __typename?: 'ContributeAttemptResult';
  brief?: Maybe<Scalars['String']['output']>;
  filesChanged: Array<Scalars['String']['output']>;
  prBody?: Maybe<Scalars['String']['output']>;
  prTitle?: Maybe<Scalars['String']['output']>;
  risk?: Maybe<ContributeRiskLevel>;
  riskNotes?: Maybe<Scalars['String']['output']>;
  summary: Scalars['String']['output'];
  tests: Array<ContributeAttemptTest>;
  verdict?: Maybe<ContributeAttemptVerdict>;
};

export const ContributeAttemptRunner = {
  ManagedAgents: 'MANAGED_AGENTS',
  Mcp: 'MCP'
} as const;

export type ContributeAttemptRunner = typeof ContributeAttemptRunner[keyof typeof ContributeAttemptRunner];
export const ContributeAttemptState = {
  Checks: 'CHECKS',
  Claiming: 'CLAIMING',
  Closed: 'CLOSED',
  Discarded: 'DISCARDED',
  Done: 'DONE',
  FollowUp: 'FOLLOW_UP',
  Merged: 'MERGED',
  PendingAutosubmit: 'PENDING_AUTOSUBMIT',
  PrOpen: 'PR_OPEN',
  Queued: 'QUEUED',
  Review: 'REVIEW',
  Running: 'RUNNING',
  Stopped: 'STOPPED',
  Submitting: 'SUBMITTING'
} as const;

export type ContributeAttemptState = typeof ContributeAttemptState[keyof typeof ContributeAttemptState];
export type ContributeAttemptSubmit = {
  __typename?: 'ContributeAttemptSubmit';
  branch?: Maybe<Scalars['String']['output']>;
  fork?: Maybe<Scalars['String']['output']>;
  forkPending?: Maybe<Scalars['Boolean']['output']>;
  lastError?: Maybe<ContributeSubmitError>;
  retryAt?: Maybe<Scalars['String']['output']>;
  step: ContributeSubmitStep;
  stepStartedAt?: Maybe<Scalars['String']['output']>;
  steps?: Maybe<Array<ContributeSubmitStepTime>>;
  waitUntil?: Maybe<Scalars['String']['output']>;
};

export type ContributeAttemptTest = {
  __typename?: 'ContributeAttemptTest';
  command: Scalars['String']['output'];
  expect?: Maybe<Scalars['String']['output']>;
  notRun?: Maybe<Scalars['Boolean']['output']>;
  output?: Maybe<Scalars['String']['output']>;
  passed: Scalars['Boolean']['output'];
};

export const ContributeAttemptVerdict = {
  Done: 'DONE',
  NoGo: 'NO_GO',
  Partial: 'PARTIAL'
} as const;

export type ContributeAttemptVerdict = typeof ContributeAttemptVerdict[keyof typeof ContributeAttemptVerdict];
export type ContributeAutopilot = {
  __typename?: 'ContributeAutopilot';
  available: Scalars['Boolean']['output'];
  closedUnmergedStreak: Scalars['Int']['output'];
  lockedAt?: Maybe<Scalars['String']['output']>;
  mergedCount: Scalars['Int']['output'];
  mergedToUnlock: Scalars['Int']['output'];
  noticeTo?: Maybe<Scalars['String']['output']>;
  unlocked: Scalars['Boolean']['output'];
};

export type ContributeBlockedContributor = {
  __typename?: 'ContributeBlockedContributor';
  by: Scalars['String']['output'];
  feedbackId: Scalars['ID']['output'];
  login?: Maybe<Scalars['String']['output']>;
  since: Scalars['String']['output'];
};

export const ContributeChangeArea = {
  Activity: 'ACTIVITY',
  Attempts: 'ATTEMPTS',
  Feed: 'FEED',
  Issues: 'ISSUES',
  Set: 'SET',
  Settings: 'SETTINGS'
} as const;

export type ContributeChangeArea = typeof ContributeChangeArea[keyof typeof ContributeChangeArea];
export const ContributeChangelogKind = {
  Changesets: 'CHANGESETS',
  File: 'FILE',
  Fragments: 'FRAGMENTS'
} as const;

export type ContributeChangelogKind = typeof ContributeChangelogKind[keyof typeof ContributeChangelogKind];
export type ContributeChangelogRule = {
  __typename?: 'ContributeChangelogRule';
  kind: ContributeChangelogKind;
  path: Scalars['String']['output'];
  required: Scalars['Boolean']['output'];
  source: Scalars['String']['output'];
};

export type ContributeChanges = {
  __typename?: 'ContributeChanges';
  activity: Scalars['Boolean']['output'];
  changed: Array<ContributeChangeArea>;
  version: Scalars['String']['output'];
};

export type ContributeChangesRequested = {
  __typename?: 'ContributeChangesRequested';
  at: Scalars['String']['output'];
  note: Scalars['String']['output'];
};

export type ContributeCheckLimit = {
  __typename?: 'ContributeCheckLimit';
  decided: Scalars['Boolean']['output'];
  limit: Scalars['String']['output'];
};

export const ContributeCheckStatus = {
  Blocked: 'BLOCKED',
  Failed: 'FAILED',
  NotRun: 'NOT_RUN',
  Passed: 'PASSED'
} as const;

export type ContributeCheckStatus = typeof ContributeCheckStatus[keyof typeof ContributeCheckStatus];
export type ContributeCheckStatusView = {
  __typename?: 'ContributeCheckStatusView';
  note: Scalars['String']['output'];
  status: ContributeCheckStatus;
};

export const ContributeChecksState = {
  Error: 'ERROR',
  Expected: 'EXPECTED',
  Failure: 'FAILURE',
  Pending: 'PENDING',
  Success: 'SUCCESS'
} as const;

export type ContributeChecksState = typeof ContributeChecksState[keyof typeof ContributeChecksState];
export const ContributeClaCoAuthor = {
  Counted: 'COUNTED',
  Named: 'NAMED'
} as const;

export type ContributeClaCoAuthor = typeof ContributeClaCoAuthor[keyof typeof ContributeClaCoAuthor];
export type ContributeClaRule = {
  __typename?: 'ContributeClaRule';
  agreement?: Maybe<Scalars['String']['output']>;
  check: Scalars['String']['output'];
  signComment?: Maybe<Scalars['String']['output']>;
  signUrl?: Maybe<Scalars['String']['output']>;
};

export type ContributeClaimStep = {
  __typename?: 'ContributeClaimStep';
  at: Scalars['String']['output'];
  key: Scalars['String']['output'];
  state: Scalars['String']['output'];
  words: Scalars['String']['output'];
};

export const ContributeClaudePlan = {
  Credits: 'CREDITS',
  Max_5X: 'MAX_5X',
  Max_20X: 'MAX_20X',
  TeamPremium: 'TEAM_PREMIUM',
  TeamStandard: 'TEAM_STANDARD'
} as const;

export type ContributeClaudePlan = typeof ContributeClaudePlan[keyof typeof ContributeClaudePlan];
export const ContributeComingSoonProvider = {
  Chatgpt: 'CHATGPT',
  Copilot: 'COPILOT',
  CopilotAgent: 'COPILOT_AGENT',
  Cursor: 'CURSOR',
  Deepseek: 'DEEPSEEK',
  Gemini: 'GEMINI',
  Jules: 'JULES',
  Mistral: 'MISTRAL',
  Openai: 'OPENAI',
  Openrouter: 'OPENROUTER',
  Xai: 'XAI'
} as const;

export type ContributeComingSoonProvider = typeof ContributeComingSoonProvider[keyof typeof ContributeComingSoonProvider];
export type ContributeConfigKey = {
  __typename?: 'ContributeConfigKey';
  key: Scalars['String']['output'];
  kind: Scalars['String']['output'];
  live: Scalars['Boolean']['output'];
  max?: Maybe<Scalars['Int']['output']>;
  meaning: Scalars['String']['output'];
  min?: Maybe<Scalars['Int']['output']>;
  page: Scalars['Boolean']['output'];
  values: Scalars['String']['output'];
};

export type ContributeConnectKeyResult = {
  __typename?: 'ContributeConnectKeyResult';
  credential?: Maybe<ContributeCredential>;
  result: ContributeConnectResult;
  retryAfterSec?: Maybe<Scalars['Int']['output']>;
};

export type ContributeConnectLimitsInput = {
  attemptCapUsd?: InputMaybe<Scalars['Float']['input']>;
  dayCapUsd?: InputMaybe<Scalars['Float']['input']>;
  pace?: InputMaybe<ContributeConnectPace>;
  weekCapUsd?: InputMaybe<Scalars['Float']['input']>;
};

export const ContributeConnectPace = {
  Even: 'EVEN',
  Fast: 'FAST'
} as const;

export type ContributeConnectPace = typeof ContributeConnectPace[keyof typeof ContributeConnectPace];
export const ContributeConnectResult = {
  Connected: 'CONNECTED',
  Exhausted: 'EXHAUSTED',
  Invalid: 'INVALID',
  LimitReached: 'LIMIT_REACHED',
  ManagedAgentsUnavailable: 'MANAGED_AGENTS_UNAVAILABLE',
  RateLimited: 'RATE_LIMITED',
  Refused: 'REFUSED',
  Unavailable: 'UNAVAILABLE'
} as const;

export type ContributeConnectResult = typeof ContributeConnectResult[keyof typeof ContributeConnectResult];
export type ContributeContribution = {
  __typename?: 'ContributeContribution';
  agent?: Maybe<ContributeAgent>;
  attemptId: Scalars['ID']['output'];
  conventions?: Maybe<ContributeRepoConventions>;
  costUsd: Scalars['Float']['output'];
  followUps: ContributeFollowUps;
  issueId: Scalars['String']['output'];
  issueNumber: Scalars['Int']['output'];
  nameWithOwner?: Maybe<Scalars['String']['output']>;
  needsYou?: Maybe<ContributeNeedsYou>;
  openedBy?: Maybe<ContributeOpenedBy>;
  prFix?: Maybe<ContributePrFix>;
  prIssues?: Maybe<Array<ContributePrConventionIssue>>;
  proof?: Maybe<ContributeProof>;
  pullRequest: ContributeAttemptPullRequest;
  repositoryId: Scalars['String']['output'];
  runner: ContributeAttemptRunner;
  title?: Maybe<Scalars['String']['output']>;
};

export type ContributeContributionTotals = {
  __typename?: 'ContributeContributionTotals';
  closed: Scalars['Int']['output'];
  costUsd: Scalars['Float']['output'];
  merged: Scalars['Int']['output'];
  open: Scalars['Int']['output'];
  reposHelped: Scalars['Int']['output'];
};

export type ContributeContributions = {
  __typename?: 'ContributeContributions';
  items: Array<ContributeContribution>;
  totals: ContributeContributionTotals;
};

export type ContributeCredential = {
  __typename?: 'ContributeCredential';
  blockedUntil?: Maybe<Scalars['String']['output']>;
  checkedAt: Scalars['String']['output'];
  last4: Scalars['String']['output'];
  lastError?: Maybe<Scalars['String']['output']>;
  orgId?: Maybe<Scalars['String']['output']>;
  provider: ContributeLiveProvider;
  ready: Scalars['Boolean']['output'];
  state: ContributeKeyState;
  workspaceId?: Maybe<Scalars['String']['output']>;
};

export type ContributeDailyCap = {
  __typename?: 'ContributeDailyCap';
  limit: Scalars['Int']['output'];
  reached: Scalars['Boolean']['output'];
};

export const ContributeDcoMode = {
  Ask: 'ASK',
  Standing: 'STANDING'
} as const;

export type ContributeDcoMode = typeof ContributeDcoMode[keyof typeof ContributeDcoMode];
export type ContributeDeleteDataResult = {
  __typename?: 'ContributeDeleteDataResult';
  deleted: Scalars['Boolean']['output'];
  grantRevoked: Scalars['Boolean']['output'];
};

export const ContributeEffort = {
  High: 'HIGH',
  Low: 'LOW',
  Max: 'MAX',
  Medium: 'MEDIUM',
  Xhigh: 'XHIGH'
} as const;

export type ContributeEffort = typeof ContributeEffort[keyof typeof ContributeEffort];
export type ContributeEmail = {
  __typename?: 'ContributeEmail';
  on: Scalars['Boolean']['output'];
  to?: Maybe<Scalars['String']['output']>;
};

export type ContributeFeedComputedAt = {
  __typename?: 'ContributeFeedComputedAt';
  computedAt?: Maybe<Scalars['String']['output']>;
};

export type ContributeFeedbackContextInput = {
  mode?: InputMaybe<ContributeSetMode>;
  reasons?: InputMaybe<Array<ContributeSetReason>>;
  repo?: InputMaybe<Scalars['String']['input']>;
};

export type ContributeFeedbackThread = {
  __typename?: 'ContributeFeedbackThread';
  author?: Maybe<Scalars['String']['output']>;
  bot: Scalars['Boolean']['output'];
  commentId: Scalars['ID']['output'];
  createdAt?: Maybe<Scalars['String']['output']>;
  excerpt: Scalars['String']['output'];
  ignored: Scalars['Boolean']['output'];
  line?: Maybe<Scalars['Int']['output']>;
  path?: Maybe<Scalars['String']['output']>;
  threadId: Scalars['ID']['output'];
  url?: Maybe<Scalars['String']['output']>;
};

export const ContributeFeedbackTopic = {
  Gates: 'GATES',
  Modes: 'MODES',
  Other: 'OTHER'
} as const;

export type ContributeFeedbackTopic = typeof ContributeFeedbackTopic[keyof typeof ContributeFeedbackTopic];
export type ContributeFollowUpOf = {
  __typename?: 'ContributeFollowUpOf';
  attemptId: Scalars['ID']['output'];
  number: Scalars['Int']['output'];
  prId: Scalars['ID']['output'];
  reason?: Maybe<Scalars['String']['output']>;
  trigger?: Maybe<Scalars['String']['output']>;
  url: Scalars['String']['output'];
};

export type ContributeFollowUpRound = {
  __typename?: 'ContributeFollowUpRound';
  at: Scalars['String']['output'];
  attemptId: Scalars['ID']['output'];
  by: Scalars['String']['output'];
  costUsd: Scalars['Float']['output'];
  drafted?: Maybe<Scalars['Int']['output']>;
  endReason?: Maybe<ContributeAttemptEndReason>;
  fixed: Scalars['Int']['output'];
  needsYou: Scalars['Int']['output'];
  pushedSha?: Maybe<Scalars['String']['output']>;
  reason?: Maybe<Scalars['String']['output']>;
  replied: Scalars['Int']['output'];
  resolved: Scalars['Int']['output'];
  round: Scalars['Int']['output'];
  skipped: Scalars['Int']['output'];
  state: ContributeAttemptState;
  trigger?: Maybe<Scalars['String']['output']>;
};

export const ContributeFollowUpStep = {
  Checks: 'CHECKS',
  Fixing: 'FIXING',
  Reading: 'READING',
  Ready: 'READY'
} as const;

export type ContributeFollowUpStep = typeof ContributeFollowUpStep[keyof typeof ContributeFollowUpStep];
export type ContributeFollowUps = {
  __typename?: 'ContributeFollowUps';
  autopilotMax: Scalars['Int']['output'];
  autopilotRuns: Scalars['Int']['output'];
  currentAttemptId?: Maybe<Scalars['ID']['output']>;
  history?: Maybe<Array<ContributeFollowUpRound>>;
  lastEndedAt?: Maybe<Scalars['String']['output']>;
  manualRuns: Scalars['Int']['output'];
  recommended: Scalars['Boolean']['output'];
  used: Scalars['Int']['output'];
};

export type ContributeGoNoGo = {
  __typename?: 'ContributeGoNoGo';
  at: Scalars['String']['output'];
  decidedAtLimit?: Maybe<Scalars['String']['output']>;
  forYou?: Maybe<Scalars['String']['output']>;
  reason: Scalars['String']['output'];
  release?: Maybe<Scalars['String']['output']>;
  verdict: Scalars['String']['output'];
};

export type ContributeGrant = {
  __typename?: 'ContributeGrant';
  connected: Scalars['Boolean']['output'];
  login?: Maybe<Scalars['String']['output']>;
};

export const ContributeHelpedLike = {
  AnsweredReview: 'ANSWERED_REVIEW',
  FollowedRules: 'FOLLOWED_RULES',
  GoodTests: 'GOOD_TESTS',
  SmallAndClear: 'SMALL_AND_CLEAR',
  SolvedWell: 'SOLVED_WELL'
} as const;

export type ContributeHelpedLike = typeof ContributeHelpedLike[keyof typeof ContributeHelpedLike];
export type ContributeIgnoredRepo = {
  __typename?: 'ContributeIgnoredRepo';
  at: Scalars['String']['output'];
  nameWithOwner: Scalars['String']['output'];
  repositoryId: Scalars['ID']['output'];
};

export type ContributeIssue = {
  __typename?: 'ContributeIssue';
  forNewcomers: Scalars['Boolean']['output'];
  issueId: Scalars['ID']['output'];
  kind?: Maybe<ContributeIssueKind>;
  labels: Array<Scalars['String']['output']>;
  language?: Maybe<ContributeLanguage>;
  nameWithOwner: Scalars['String']['output'];
  number: Scalars['Int']['output'];
  rank: Scalars['Int']['output'];
  repoRules?: Maybe<ContributeIssueRepoRules>;
  repositoryId: Scalars['String']['output'];
  score: Scalars['Float']['output'];
  size?: Maybe<ContributeIssueSize>;
  tier: Scalars['Int']['output'];
  title?: Maybe<Scalars['String']['output']>;
  url: Scalars['String']['output'];
  why: Scalars['String']['output'];
};

export const ContributeIssueKind = {
  Bug: 'BUG',
  Docs: 'DOCS',
  Feature: 'FEATURE',
  Performance: 'PERFORMANCE',
  Refactor: 'REFACTOR',
  Tests: 'TESTS'
} as const;

export type ContributeIssueKind = typeof ContributeIssueKind[keyof typeof ContributeIssueKind];
export type ContributeIssuePage = {
  __typename?: 'ContributeIssuePage';
  computedAt?: Maybe<Scalars['String']['output']>;
  dailyCap?: Maybe<ContributeDailyCap>;
  items: Array<ContributeIssue>;
  next?: Maybe<Scalars['String']['output']>;
  total: Scalars['Int']['output'];
};

export type ContributeIssueRepoRule = {
  __typename?: 'ContributeIssueRepoRule';
  kind: ContributeRepoRuleKind;
  source?: Maybe<ContributePrIssueSource>;
  text: Scalars['String']['output'];
};

export type ContributeIssueRepoRules = {
  __typename?: 'ContributeIssueRepoRules';
  lines: Array<ContributeIssueRepoRule>;
  manualOnly: Scalars['Boolean']['output'];
};

export const ContributeIssueSize = {
  L: 'L',
  M: 'M',
  S: 'S'
} as const;

export type ContributeIssueSize = typeof ContributeIssueSize[keyof typeof ContributeIssueSize];
export type ContributeIssueStatus = {
  __typename?: 'ContributeIssueStatus';
  attemptId?: Maybe<Scalars['ID']['output']>;
  issueId: Scalars['ID']['output'];
  status: ContributeIssueStatusValue;
};

export const ContributeIssueStatusValue = {
  Available: 'AVAILABLE',
  ClaimedByYou: 'CLAIMED_BY_YOU',
  Taken: 'TAKEN'
} as const;

export type ContributeIssueStatusValue = typeof ContributeIssueStatusValue[keyof typeof ContributeIssueStatusValue];
export type ContributeIssuesFilter = {
  kinds?: InputMaybe<Array<ContributeIssueKind>>;
  languages?: InputMaybe<Array<ContributeLanguage>>;
  maxSize?: InputMaybe<ContributeIssueSize>;
};

export const ContributeKeyState = {
  Exhausted: 'EXHAUSTED',
  Invalid: 'INVALID',
  LimitReached: 'LIMIT_REACHED',
  Valid: 'VALID'
} as const;

export type ContributeKeyState = typeof ContributeKeyState[keyof typeof ContributeKeyState];
export const ContributeLanguage = {
  Go: 'GO',
  Java: 'JAVA',
  JsTs: 'JS_TS',
  Php: 'PHP',
  Python: 'PYTHON',
  Ruby: 'RUBY',
  Rust: 'RUST'
} as const;

export type ContributeLanguage = typeof ContributeLanguage[keyof typeof ContributeLanguage];
export type ContributeLedger = {
  __typename?: 'ContributeLedger';
  preview?: Maybe<ContributeLedgerPreview>;
  readAt: Scalars['String']['output'];
  recent: Array<ContributeLedgerPr>;
  repos: Array<ContributeLedgerRepo>;
  saidNo: ContributeLedgerSaidNoCounts;
  totals: ContributeLedgerTotals;
  weeks: Array<ContributeLedgerWeek>;
};

export type ContributeLedgerLatest = {
  __typename?: 'ContributeLedgerLatest';
  at: Scalars['String']['output'];
  repo: Scalars['String']['output'];
};

export type ContributeLedgerPr = {
  __typename?: 'ContributeLedgerPr';
  endedAt?: Maybe<Scalars['String']['output']>;
  number: Scalars['Int']['output'];
  openedAt: Scalars['String']['output'];
  repo: Scalars['String']['output'];
  state: ContributeLedgerState;
  title: Scalars['String']['output'];
  url: Scalars['String']['output'];
};

export type ContributeLedgerPreview = {
  __typename?: 'ContributeLedgerPreview';
  goalMerged: Scalars['Int']['output'];
  goalPeopleBesides: Scalars['Int']['output'];
  goalPrs: Scalars['Int']['output'];
  merged: Scalars['Int']['output'];
  peopleBesides: Scalars['Int']['output'];
  prs: Scalars['Int']['output'];
};

export type ContributeLedgerRepo = {
  __typename?: 'ContributeLedgerRepo';
  closed: Scalars['Int']['output'];
  latestOpenedAt: Scalars['String']['output'];
  merged: Scalars['Int']['output'];
  open: Scalars['Int']['output'];
  opened: Scalars['Int']['output'];
  repo: Scalars['String']['output'];
  takesNewPrs: Scalars['Boolean']['output'];
};

export type ContributeLedgerSaidNoCounts = {
  __typename?: 'ContributeLedgerSaidNoCounts';
  aiPolicy: Scalars['Int']['output'];
  closedNoAi: Scalars['Int']['output'];
  hostileClose: Scalars['Int']['output'];
  inPool: Scalars['Int']['output'];
  optedOut: Scalars['Int']['output'];
  outsidePrsClosed: Scalars['Int']['output'];
  paused: Scalars['Int']['output'];
  total: Scalars['Int']['output'];
};

export const ContributeLedgerState = {
  Closed: 'CLOSED',
  Merged: 'MERGED',
  Open: 'OPEN'
} as const;

export type ContributeLedgerState = typeof ContributeLedgerState[keyof typeof ContributeLedgerState];
export type ContributeLedgerTotals = {
  __typename?: 'ContributeLedgerTotals';
  closed: Scalars['Int']['output'];
  latestClosed?: Maybe<ContributeLedgerLatest>;
  latestMerged?: Maybe<ContributeLedgerLatest>;
  mergeRate?: Maybe<Scalars['Float']['output']>;
  merged: Scalars['Int']['output'];
  oldestOpenAt?: Maybe<Scalars['String']['output']>;
  open: Scalars['Int']['output'];
  opened: Scalars['Int']['output'];
  people: Scalars['Int']['output'];
  repos: Scalars['Int']['output'];
};

export type ContributeLedgerWeek = {
  __typename?: 'ContributeLedgerWeek';
  closed: Scalars['Int']['output'];
  merged: Scalars['Int']['output'];
  open: Scalars['Int']['output'];
  weekStart: Scalars['String']['output'];
};

export type ContributeLimits = {
  __typename?: 'ContributeLimits';
  attemptsAtATime: Scalars['Int']['output'];
  claimsPerDay: Scalars['Int']['output'];
  level: ContributeAccessLevel;
  openPrsAtATime: Scalars['Int']['output'];
  openPrsEffective?: Maybe<Scalars['Int']['output']>;
  openPrsOverride?: Maybe<Scalars['Int']['output']>;
  reason?: Maybe<ContributeAccessReason>;
  revealsPerDay: Scalars['Int']['output'];
};

export const ContributeLiveProvider = {
  Anthropic: 'ANTHROPIC'
} as const;

export type ContributeLiveProvider = typeof ContributeLiveProvider[keyof typeof ContributeLiveProvider];
export const ContributeMaintainerConfigSource = {
  File: 'FILE',
  Page: 'PAGE'
} as const;

export type ContributeMaintainerConfigSource = typeof ContributeMaintainerConfigSource[keyof typeof ContributeMaintainerConfigSource];
export type ContributeMaintainerConfigValue = {
  __typename?: 'ContributeMaintainerConfigValue';
  fileReadAt?: Maybe<Scalars['String']['output']>;
  ignoredRaw?: Maybe<Scalars['String']['output']>;
  key: Scalars['String']['output'];
  setBy?: Maybe<Scalars['String']['output']>;
  source?: Maybe<ContributeMaintainerConfigSource>;
  value?: Maybe<Scalars['String']['output']>;
};

export type ContributeMaintainerFacts = {
  __typename?: 'ContributeMaintainerFacts';
  attemptsPerRepo: Scalars['Int']['output'];
  badgeBoost?: Maybe<Scalars['Float']['output']>;
  configKeys: Array<ContributeConfigKey>;
  missesMax: Scalars['Int']['output'];
  monthDays: Scalars['Int']['output'];
  outDays: Scalars['Int']['output'];
  prsPerMonth: Scalars['Int']['output'];
  silentDays: Scalars['Int']['output'];
};

export type ContributeMaintainerRepo = {
  __typename?: 'ContributeMaintainerRepo';
  blockedContributors: Array<ContributeBlockedContributor>;
  config: Array<ContributeMaintainerConfigValue>;
  isArchived: Scalars['Boolean']['output'];
  nameWithOwner: Scalars['String']['output'];
  optedOut: Scalars['Boolean']['output'];
  optedOutAt?: Maybe<Scalars['String']['output']>;
  permission: ContributeRepoPermission;
  repoId: Scalars['ID']['output'];
  rules?: Maybe<ContributeMaintainerRepoRules>;
  stars: Scalars['Int']['output'];
  stoppedPrs: Array<ContributeStoppedPr>;
};

export type ContributeMaintainerRepoConfig = {
  __typename?: 'ContributeMaintainerRepoConfig';
  config: Array<ContributeMaintainerConfigValue>;
  repoId: Scalars['ID']['output'];
  rules?: Maybe<ContributeMaintainerRepoRules>;
};

export type ContributeMaintainerRepoRule = {
  __typename?: 'ContributeMaintainerRepoRule';
  kind: ContributeRepoRuleKind;
  quote?: Maybe<Scalars['String']['output']>;
  setBy?: Maybe<Scalars['String']['output']>;
  source?: Maybe<ContributePrIssueSource>;
  text: Scalars['String']['output'];
};

export type ContributeMaintainerRepoRules = {
  __typename?: 'ContributeMaintainerRepoRules';
  lines: Array<ContributeMaintainerRepoRule>;
  manualOnly: Scalars['Boolean']['output'];
};

export type ContributeMaintainerRepos = {
  __typename?: 'ContributeMaintainerRepos';
  login: Scalars['String']['output'];
  repos: Array<ContributeMaintainerRepo>;
  truncated: Scalars['Boolean']['output'];
};

export type ContributeMcpToken = {
  __typename?: 'ContributeMcpToken';
  clientWhere?: Maybe<ContributeOAuthClientWhere>;
  createdAt: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  kind: ContributeMcpTokenKind;
  last4?: Maybe<Scalars['String']['output']>;
  lastUsedAt?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
};

export type ContributeMcpTokenCreated = {
  __typename?: 'ContributeMcpTokenCreated';
  mcpToken: ContributeMcpToken;
  token: Scalars['String']['output'];
};

export const ContributeMcpTokenKind = {
  Oauth: 'OAUTH',
  Personal: 'PERSONAL'
} as const;

export type ContributeMcpTokenKind = typeof ContributeMcpTokenKind[keyof typeof ContributeMcpTokenKind];
export const ContributeModel = {
  ClaudeHaiku_5_5: 'CLAUDE_HAIKU_5_5',
  ClaudeOpus_5_5: 'CLAUDE_OPUS_5_5',
  ClaudeSonnet_5_5: 'CLAUDE_SONNET_5_5'
} as const;

export type ContributeModel = typeof ContributeModel[keyof typeof ContributeModel];
export type ContributeNeedsYou = {
  __typename?: 'ContributeNeedsYou';
  signals: Array<ContributePrSignal>;
  since: Scalars['String']['output'];
};

export const ContributeNoGoCategory = {
  AlreadyFixed: 'ALREADY_FIXED',
  BotHandled: 'BOT_HANDLED',
  CannotReproduce: 'CANNOT_REPRODUCE',
  NeedsDesign: 'NEEDS_DESIGN',
  Other: 'OTHER',
  OutOfBudget: 'OUT_OF_BUDGET',
  TooBig: 'TOO_BIG'
} as const;

export type ContributeNoGoCategory = typeof ContributeNoGoCategory[keyof typeof ContributeNoGoCategory];
export type ContributeNoGoCount = {
  __typename?: 'ContributeNoGoCount';
  category: ContributeNoGoCategory;
  count: Scalars['Int']['output'];
};

export type ContributeOAuthApproval = {
  __typename?: 'ContributeOAuthApproval';
  redirectTo: Scalars['String']['output'];
};

export type ContributeOAuthClientWhere = {
  __typename?: 'ContributeOAuthClientWhere';
  kind: ContributeOAuthClientWhereKind;
  label: Scalars['String']['output'];
};

export const ContributeOAuthClientWhereKind = {
  Known: 'KNOWN',
  Loopback: 'LOOPBACK',
  Scheme: 'SCHEME',
  Web: 'WEB'
} as const;

export type ContributeOAuthClientWhereKind = typeof ContributeOAuthClientWhereKind[keyof typeof ContributeOAuthClientWhereKind];
export type ContributeOAuthReplaces = {
  __typename?: 'ContributeOAuthReplaces';
  name: Scalars['String']['output'];
};

export type ContributeOAuthRequest = {
  __typename?: 'ContributeOAuthRequest';
  clientName?: Maybe<Scalars['String']['output']>;
  clientWhere?: Maybe<ContributeOAuthClientWhere>;
  previewAllowed: Scalars['Boolean']['output'];
  replaces?: Maybe<ContributeOAuthReplaces>;
  reusesConnection: Scalars['Boolean']['output'];
  status: ContributeOAuthRequestStatus;
  waiting: ContributeOAuthWaiting;
};

export const ContributeOAuthRequestStatus = {
  Approved: 'APPROVED',
  Expired: 'EXPIRED',
  Pending: 'PENDING'
} as const;

export type ContributeOAuthRequestStatus = typeof ContributeOAuthRequestStatus[keyof typeof ContributeOAuthRequestStatus];
export type ContributeOAuthWaiting = {
  __typename?: 'ContributeOAuthWaiting';
  count: Scalars['Int']['output'];
  repos: Array<Scalars['String']['output']>;
};

export const ContributeOnboardedVia = {
  Hosted: 'HOSTED',
  Mcp: 'MCP'
} as const;

export type ContributeOnboardedVia = typeof ContributeOnboardedVia[keyof typeof ContributeOnboardedVia];
export const ContributeOnboardingStep = {
  Done: 'DONE',
  Key: 'KEY',
  Preferences: 'PREFERENCES'
} as const;

export type ContributeOnboardingStep = typeof ContributeOnboardingStep[keyof typeof ContributeOnboardingStep];
export const ContributeOpenedBy = {
  Hand: 'HAND',
  Submit: 'SUBMIT'
} as const;

export type ContributeOpenedBy = typeof ContributeOpenedBy[keyof typeof ContributeOpenedBy];
export const ContributeOptOutRefusal = {
  NotMaintainer: 'NOT_MAINTAINER',
  UnknownRepo: 'UNKNOWN_REPO'
} as const;

export type ContributeOptOutRefusal = typeof ContributeOptOutRefusal[keyof typeof ContributeOptOutRefusal];
export type ContributeOptOutResult = {
  __typename?: 'ContributeOptOutResult';
  nameWithOwner?: Maybe<Scalars['String']['output']>;
  optedOut: Scalars['Boolean']['output'];
  optedOutAt?: Maybe<Scalars['String']['output']>;
  reason?: Maybe<ContributeOptOutRefusal>;
  repoId: Scalars['ID']['output'];
};

export const ContributePace = {
  Even: 'EVEN',
  Fast: 'FAST',
  Queued: 'QUEUED'
} as const;

export type ContributePace = typeof ContributePace[keyof typeof ContributePace];
export type ContributePaths = {
  __typename?: 'ContributePaths';
  hosted: Scalars['Boolean']['output'];
  mcp: Scalars['Boolean']['output'];
};

export const ContributePrAction = {
  BlockContributor: 'BLOCK_CONTRIBUTOR',
  RepoOff: 'REPO_OFF',
  StopPr: 'STOP_PR'
} as const;

export type ContributePrAction = typeof ContributePrAction[keyof typeof ContributePrAction];
export type ContributePrActionState = {
  __typename?: 'ContributePrActionState';
  appliedAt: Scalars['String']['output'];
  kind: ContributePrAction;
  undoneAt?: Maybe<Scalars['String']['output']>;
};

export type ContributePrCard = {
  __typename?: 'ContributePrCard';
  agentPhrase: Scalars['String']['output'];
  attemptId: Scalars['ID']['output'];
  contributorLogin?: Maybe<Scalars['String']['output']>;
  isAuthor: Scalars['Boolean']['output'];
  nameWithOwner: Scalars['String']['output'];
  number: Scalars['Int']['output'];
  openedAt: Scalars['String']['output'];
  repositoryId: Scalars['ID']['output'];
  reviewed: Scalars['Boolean']['output'];
  title?: Maybe<Scalars['String']['output']>;
};

export type ContributePrCardView = {
  __typename?: 'ContributePrCardView';
  card: ContributePrCard;
  viewer?: Maybe<ContributePrViewer>;
};

export type ContributePrConventionIssue = {
  __typename?: 'ContributePrConventionIssue';
  check?: Maybe<Scalars['String']['output']>;
  fields?: Maybe<Array<ContributePrIssueField>>;
  kind: ContributePrIssueKind;
  message: Scalars['String']['output'];
  source?: Maybe<ContributePrIssueSource>;
  steps?: Maybe<Array<Scalars['String']['output']>>;
  suggestion?: Maybe<Scalars['String']['output']>;
  why?: Maybe<Scalars['String']['output']>;
};

export const ContributePrFeedbackKind = {
  Helped: 'HELPED',
  Report: 'REPORT'
} as const;

export type ContributePrFeedbackKind = typeof ContributePrFeedbackKind[keyof typeof ContributePrFeedbackKind];
export type ContributePrFeedbackResult = {
  __typename?: 'ContributePrFeedbackResult';
  actions: Array<ContributePrActionState>;
  added: Scalars['Boolean']['output'];
  feedbackId: Scalars['ID']['output'];
  kind: ContributePrFeedbackKind;
  label: Scalars['String']['output'];
  number: Scalars['Int']['output'];
  role: ContributePrRole;
};

export type ContributePrFix = {
  __typename?: 'ContributePrFix';
  at: Scalars['String']['output'];
  kind: ContributePrFixStep;
  note?: Maybe<Scalars['String']['output']>;
  state: ContributePrFixState;
};

export const ContributePrFixKind = {
  Body: 'BODY',
  Changelog: 'CHANGELOG',
  CoAuthor: 'CO_AUTHOR',
  SignOff: 'SIGN_OFF',
  Title: 'TITLE'
} as const;

export type ContributePrFixKind = typeof ContributePrFixKind[keyof typeof ContributePrFixKind];
export const ContributePrFixState = {
  Done: 'DONE',
  Failed: 'FAILED',
  Sending: 'SENDING'
} as const;

export type ContributePrFixState = typeof ContributePrFixState[keyof typeof ContributePrFixState];
export const ContributePrFixStep = {
  Body: 'BODY',
  Changelog: 'CHANGELOG',
  CoAuthor: 'CO_AUTHOR',
  Link: 'LINK',
  SignOff: 'SIGN_OFF',
  Title: 'TITLE'
} as const;

export type ContributePrFixStep = typeof ContributePrFixStep[keyof typeof ContributePrFixStep];
export type ContributePrIssueField = {
  __typename?: 'ContributePrIssueField';
  label: Scalars['String']['output'];
  note?: Maybe<Scalars['String']['output']>;
  tick?: Maybe<Scalars['Boolean']['output']>;
  value?: Maybe<Scalars['String']['output']>;
};

export const ContributePrIssueKind = {
  Changelog: 'CHANGELOG',
  Cla: 'CLA',
  CoAuthor: 'CO_AUTHOR',
  Template: 'TEMPLATE',
  Title: 'TITLE'
} as const;

export type ContributePrIssueKind = typeof ContributePrIssueKind[keyof typeof ContributePrIssueKind];
export type ContributePrIssueSource = {
  __typename?: 'ContributePrIssueSource';
  label: Scalars['String']['output'];
  url: Scalars['String']['output'];
};

export type ContributePrNote = {
  __typename?: 'ContributePrNote';
  at: Scalars['String']['output'];
  feedbackId: Scalars['ID']['output'];
  hidden: Scalars['Boolean']['output'];
  likes: Array<ContributeHelpedLike>;
  login: Scalars['String']['output'];
  role: ContributePrRole;
  word?: Maybe<Scalars['String']['output']>;
};

export type ContributePrNotes = {
  __typename?: 'ContributePrNotes';
  notes: Array<ContributePrNote>;
  stopped?: Maybe<ContributePrStopped>;
};

export const ContributePrRole = {
  Collaborator: 'COLLABORATOR',
  Maintainer: 'MAINTAINER',
  User: 'USER'
} as const;

export type ContributePrRole = typeof ContributePrRole[keyof typeof ContributePrRole];
export type ContributePrSignal = {
  __typename?: 'ContributePrSignal';
  at: Scalars['String']['output'];
  attemptId?: Maybe<Scalars['ID']['output']>;
  coAuthor?: Maybe<ContributeClaCoAuthor>;
  detail?: Maybe<Scalars['String']['output']>;
  kind: ContributePrSignalKind;
  outcome?: Maybe<ContributeRunEndedOutcome>;
  round?: Maybe<Scalars['Int']['output']>;
};

export const ContributePrSignalKind = {
  BotBlocked: 'BOT_BLOCKED',
  ChangesRequested: 'CHANGES_REQUESTED',
  CheckFailed: 'CHECK_FAILED',
  Cla: 'CLA',
  Comment: 'COMMENT',
  Dco: 'DCO',
  RepoOut: 'REPO_OUT',
  RunEnded: 'RUN_ENDED',
  Silent: 'SILENT',
  Title: 'TITLE'
} as const;

export type ContributePrSignalKind = typeof ContributePrSignalKind[keyof typeof ContributePrSignalKind];
export const ContributePrState = {
  Closed: 'CLOSED',
  Merged: 'MERGED',
  Open: 'OPEN'
} as const;

export type ContributePrState = typeof ContributePrState[keyof typeof ContributePrState];
export type ContributePrStopped = {
  __typename?: 'ContributePrStopped';
  at: Scalars['String']['output'];
  login: Scalars['String']['output'];
};

export type ContributePrUndoResult = {
  __typename?: 'ContributePrUndoResult';
  actions: Array<ContributePrActionState>;
  feedbackId: Scalars['ID']['output'];
};

export type ContributePrViewer = {
  __typename?: 'ContributePrViewer';
  login?: Maybe<Scalars['String']['output']>;
  replyTo?: Maybe<Scalars['String']['output']>;
  restrictedOrg?: Maybe<Scalars['String']['output']>;
  role: ContributePrRole;
  roleConfirmed: Scalars['Boolean']['output'];
};

export type ContributePreferences = {
  __typename?: 'ContributePreferences';
  kinds: Array<ContributeIssueKind>;
  languages: Array<ContributeLanguage>;
  maxSize?: Maybe<ContributeIssueSize>;
  /** @deprecated The repos list replaced it (contributeSet); always empty */
  reposIn: Array<Scalars['String']['output']>;
  /** @deprecated The ignore list replaced it (contributeSet); always empty */
  reposOut: Array<Scalars['String']['output']>;
  topicIds: Array<Scalars['String']['output']>;
};

export type ContributePreferencesInput = {
  kinds?: InputMaybe<Array<ContributeIssueKind>>;
  languages?: InputMaybe<Array<ContributeLanguage>>;
  maxSize?: InputMaybe<ContributeIssueSize>;
  topicIds?: InputMaybe<Array<Scalars['String']['input']>>;
};

export type ContributeProof = {
  __typename?: 'ContributeProof';
  ask?: Maybe<ContributeProofAsk>;
  prHeadSha?: Maybe<Scalars['String']['output']>;
  session?: Maybe<ContributeProofSession>;
};

export type ContributeProofAsk = {
  __typename?: 'ContributeProofAsk';
  at: Scalars['String']['output'];
  bot: Scalars['String']['output'];
  detail: Scalars['String']['output'];
  headSha?: Maybe<Scalars['String']['output']>;
  reReview?: Maybe<Scalars['String']['output']>;
  title: Scalars['String']['output'];
};

export const ContributeProofEndReason = {
  AskCleared: 'ASK_CLEARED',
  Discarded: 'DISCARDED',
  FixBroken: 'FIX_BROKEN',
  PrClosed: 'PR_CLOSED',
  Superseded: 'SUPERSEDED'
} as const;

export type ContributeProofEndReason = typeof ContributeProofEndReason[keyof typeof ContributeProofEndReason];
export type ContributeProofFile = {
  __typename?: 'ContributeProofFile';
  bytes: Scalars['Int']['output'];
  caption: Scalars['String']['output'];
  height?: Maybe<Scalars['Int']['output']>;
  name: Scalars['String']['output'];
  slot: Scalars['Int']['output'];
  width?: Maybe<Scalars['Int']['output']>;
};

export const ContributeProofOutcome = {
  CannotProve: 'CANNOT_PROVE',
  FixBroken: 'FIX_BROKEN',
  Proved: 'PROVED'
} as const;

export type ContributeProofOutcome = typeof ContributeProofOutcome[keyof typeof ContributeProofOutcome];
export type ContributeProofPost = {
  __typename?: 'ContributeProofPost';
  bodyAt?: Maybe<Scalars['String']['output']>;
  commentUrl?: Maybe<Scalars['String']['output']>;
  commitSha?: Maybe<Scalars['String']['output']>;
  error?: Maybe<Scalars['String']['output']>;
  step: ContributeProofPostStep;
};

export const ContributeProofPostStep = {
  Body: 'BODY',
  Comment: 'COMMENT',
  Files: 'FILES'
} as const;

export type ContributeProofPostStep = typeof ContributeProofPostStep[keyof typeof ContributeProofPostStep];
export type ContributeProofResult = {
  __typename?: 'ContributeProofResult';
  files: Array<ContributeProofFile>;
  headSha?: Maybe<Scalars['String']['output']>;
  note?: Maybe<Scalars['String']['output']>;
  outcome: ContributeProofOutcome;
  redactions: Array<Scalars['String']['output']>;
  reply?: Maybe<Scalars['String']['output']>;
  section?: Maybe<ContributeProofSection>;
  summary: Scalars['String']['output'];
};

export type ContributeProofSection = {
  __typename?: 'ContributeProofSection';
  heading: Scalars['String']['output'];
  markdown: Scalars['String']['output'];
};

export type ContributeProofSendBack = {
  __typename?: 'ContributeProofSendBack';
  note: Scalars['String']['output'];
};

export type ContributeProofSession = {
  __typename?: 'ContributeProofSession';
  agent?: Maybe<ContributeAgent>;
  checkError?: Maybe<Scalars['String']['output']>;
  endedReason?: Maybe<ContributeProofEndReason>;
  id: Scalars['ID']['output'];
  leaseUntil?: Maybe<Scalars['String']['output']>;
  post?: Maybe<ContributeProofPost>;
  result?: Maybe<ContributeProofResult>;
  round: Scalars['Int']['output'];
  sendBack?: Maybe<ContributeProofSendBack>;
  startedAt: Scalars['String']['output'];
  state: ContributeProofState;
  stateAt: Scalars['String']['output'];
};

export const ContributeProofState = {
  Checking: 'CHECKING',
  Discarded: 'DISCARDED',
  Failed: 'FAILED',
  Posted: 'POSTED',
  Posting: 'POSTING',
  Review: 'REVIEW',
  Running: 'RUNNING',
  Uploading: 'UPLOADING',
  Waiting: 'WAITING'
} as const;

export type ContributeProofState = typeof ContributeProofState[keyof typeof ContributeProofState];
export const ContributeReplyDismissReason = {
  NotNeeded: 'NOT_NEEDED',
  PostedByHand: 'POSTED_BY_HAND',
  ThreadResolved: 'THREAD_RESOLVED'
} as const;

export type ContributeReplyDismissReason = typeof ContributeReplyDismissReason[keyof typeof ContributeReplyDismissReason];
export type ContributeReplyDraft = {
  __typename?: 'ContributeReplyDraft';
  asComment: Scalars['Boolean']['output'];
  attemptId: Scalars['ID']['output'];
  body?: Maybe<Scalars['String']['output']>;
  bot: Scalars['Boolean']['output'];
  canPostAsComment: Scalars['Boolean']['output'];
  comment?: Maybe<ContributeReplyTarget>;
  commentUrl?: Maybe<Scalars['String']['output']>;
  createdAt: Scalars['String']['output'];
  dismissedAt?: Maybe<Scalars['String']['output']>;
  dismissedReason?: Maybe<ContributeReplyDismissReason>;
  draftId: Scalars['ID']['output'];
  lastError?: Maybe<ContributeSubmitError>;
  outcome?: Maybe<ContributeThreadOutcome>;
  posted: Scalars['Boolean']['output'];
  postedAt?: Maybe<Scalars['String']['output']>;
  prId: Scalars['ID']['output'];
  prefix?: Maybe<Scalars['String']['output']>;
  reason?: Maybe<Scalars['String']['output']>;
  resolve: Scalars['Boolean']['output'];
  resolveState: ContributeResolveState;
  send: Scalars['Boolean']['output'];
  state: ContributeReplyState;
  text: Scalars['String']['output'];
  updatedAt: Scalars['String']['output'];
  url?: Maybe<Scalars['String']['output']>;
};

export type ContributeReplyInput = {
  draftId: Scalars['ID']['input'];
  send: Scalars['Boolean']['input'];
  text: Scalars['String']['input'];
};

export const ContributeReplyState = {
  Dismissed: 'DISMISSED',
  Draft: 'DRAFT',
  Failed: 'FAILED',
  Posted: 'POSTED',
  Posting: 'POSTING'
} as const;

export type ContributeReplyState = typeof ContributeReplyState[keyof typeof ContributeReplyState];
export type ContributeReplyTarget = {
  __typename?: 'ContributeReplyTarget';
  author?: Maybe<Scalars['String']['output']>;
  commentId: Scalars['ID']['output'];
  excerpt: Scalars['String']['output'];
  line?: Maybe<Scalars['Int']['output']>;
  path?: Maybe<Scalars['String']['output']>;
};

export const ContributeReplyUserDismissReason = {
  NotNeeded: 'NOT_NEEDED',
  PostedByHand: 'POSTED_BY_HAND'
} as const;

export type ContributeReplyUserDismissReason = typeof ContributeReplyUserDismissReason[keyof typeof ContributeReplyUserDismissReason];
export type ContributeReplyWaiting = {
  __typename?: 'ContributeReplyWaiting';
  asComment: Scalars['Boolean']['output'];
  attemptId: Scalars['ID']['output'];
  body?: Maybe<Scalars['String']['output']>;
  bot: Scalars['Boolean']['output'];
  canPostAsComment: Scalars['Boolean']['output'];
  comment?: Maybe<ContributeReplyTarget>;
  commentUrl?: Maybe<Scalars['String']['output']>;
  createdAt: Scalars['String']['output'];
  dismissedAt?: Maybe<Scalars['String']['output']>;
  dismissedReason?: Maybe<ContributeReplyDismissReason>;
  draftId: Scalars['ID']['output'];
  inReview: Scalars['Boolean']['output'];
  lastError?: Maybe<ContributeSubmitError>;
  nameWithOwner?: Maybe<Scalars['String']['output']>;
  outcome?: Maybe<ContributeThreadOutcome>;
  posted: Scalars['Boolean']['output'];
  postedAt?: Maybe<Scalars['String']['output']>;
  prId: Scalars['ID']['output'];
  prNumber: Scalars['Int']['output'];
  prefix?: Maybe<Scalars['String']['output']>;
  reason?: Maybe<Scalars['String']['output']>;
  resolve: Scalars['Boolean']['output'];
  resolveState: ContributeResolveState;
  send: Scalars['Boolean']['output'];
  state: ContributeReplyState;
  text: Scalars['String']['output'];
  updatedAt: Scalars['String']['output'];
  url?: Maybe<Scalars['String']['output']>;
};

export type ContributeRepoConventions = {
  __typename?: 'ContributeRepoConventions';
  agentMarker?: Maybe<Scalars['String']['output']>;
  changelog?: Maybe<ContributeChangelogRule>;
  cla?: Maybe<ContributeClaRule>;
  dco: Scalars['Boolean']['output'];
  generated: Array<Scalars['String']['output']>;
  notes: Array<Scalars['String']['output']>;
  template?: Maybe<ContributeTemplateAsks>;
  templateByHuman?: Maybe<Scalars['Boolean']['output']>;
  title?: Maybe<ContributeTitleRule>;
  titleExamples: Array<Scalars['String']['output']>;
  titlePrefix?: Maybe<Scalars['String']['output']>;
};

export const ContributeRepoPermission = {
  Admin: 'ADMIN',
  Maintain: 'MAINTAIN',
  Read: 'READ',
  Triage: 'TRIAGE',
  Write: 'WRITE'
} as const;

export type ContributeRepoPermission = typeof ContributeRepoPermission[keyof typeof ContributeRepoPermission];
export type ContributeRepoReadiness = {
  __typename?: 'ContributeRepoReadiness';
  build?: Maybe<Scalars['String']['output']>;
  install?: Maybe<Scalars['String']['output']>;
  notes?: Maybe<Scalars['String']['output']>;
  test?: Maybe<Scalars['String']['output']>;
  toolchain?: Maybe<Scalars['String']['output']>;
};

export type ContributeRepoRule = {
  __typename?: 'ContributeRepoRule';
  kind: ContributeRepoRuleKind;
  quote?: Maybe<Scalars['String']['output']>;
  source?: Maybe<ContributePrIssueSource>;
  text: Scalars['String']['output'];
};

export type ContributeRepoRuleCaps = {
  __typename?: 'ContributeRepoRuleCaps';
  files: Scalars['Int']['output'];
  filesSource?: Maybe<Scalars['String']['output']>;
  lines: Scalars['Int']['output'];
  linesSource?: Maybe<Scalars['String']['output']>;
};

export const ContributeRepoRuleKind = {
  ApprovedContributorsOnly: 'APPROVED_CONTRIBUTORS_ONLY',
  Autopilot: 'AUTOPILOT',
  Ban: 'BAN',
  Caps: 'CAPS',
  ContributorBar: 'CONTRIBUTOR_BAR',
  CoordinateFirst: 'COORDINATE_FIRST',
  Disclosure: 'DISCLOSURE',
  FirstTimers: 'FIRST_TIMERS',
  HumanWords: 'HUMAN_WORDS',
  IssueGate: 'ISSUE_GATE',
  NoAutonomous: 'NO_AUTONOMOUS',
  NoBulk: 'NO_BULK',
  NoGfi: 'NO_GFI'
} as const;

export type ContributeRepoRuleKind = typeof ContributeRepoRuleKind[keyof typeof ContributeRepoRuleKind];
export type ContributeRepoRules = {
  __typename?: 'ContributeRepoRules';
  caps?: Maybe<ContributeRepoRuleCaps>;
  lines: Array<ContributeRepoRule>;
  manualOnly: Scalars['Boolean']['output'];
};

export const ContributeReportReason = {
  IgnoresContributing: 'IGNORES_CONTRIBUTING',
  LowQuality: 'LOW_QUALITY',
  Other: 'OTHER',
  SpamOrDuplicate: 'SPAM_OR_DUPLICATE',
  Unresponsive: 'UNRESPONSIVE'
} as const;

export type ContributeReportReason = typeof ContributeReportReason[keyof typeof ContributeReportReason];
export const ContributeResolveState = {
  Failed: 'FAILED',
  None: 'NONE',
  Resolved: 'RESOLVED',
  Resolving: 'RESOLVING'
} as const;

export type ContributeResolveState = typeof ContributeResolveState[keyof typeof ContributeResolveState];
export type ContributeRetry = {
  __typename?: 'ContributeRetry';
  kind: ContributeRetryKind;
  takenBy: Array<Scalars['String']['output']>;
};

export const ContributeRetryKind = {
  Boost: 'BOOST',
  Override: 'OVERRIDE'
} as const;

export type ContributeRetryKind = typeof ContributeRetryKind[keyof typeof ContributeRetryKind];
export const ContributeReviewDecision = {
  Approved: 'APPROVED',
  ChangesRequested: 'CHANGES_REQUESTED',
  ReviewRequired: 'REVIEW_REQUIRED'
} as const;

export type ContributeReviewDecision = typeof ContributeReviewDecision[keyof typeof ContributeReviewDecision];
export type ContributeReviewFeedback = {
  __typename?: 'ContributeReviewFeedback';
  readAt?: Maybe<Scalars['String']['output']>;
  threads: Array<ContributeFeedbackThread>;
};

export const ContributeRiskLevel = {
  High: 'HIGH',
  Low: 'LOW',
  Medium: 'MEDIUM'
} as const;

export type ContributeRiskLevel = typeof ContributeRiskLevel[keyof typeof ContributeRiskLevel];
export type ContributeRun = {
  __typename?: 'ContributeRun';
  agent?: Maybe<ContributeAgent>;
  attemptId: Scalars['ID']['output'];
  costUsd: Scalars['Float']['output'];
  createdAt: Scalars['String']['output'];
  effort?: Maybe<ContributeEffort>;
  endDetail?: Maybe<Scalars['String']['output']>;
  endReason?: Maybe<ContributeAttemptEndReason>;
  finishedAt?: Maybe<Scalars['String']['output']>;
  followUpOf?: Maybe<ContributeRunFollowUpOf>;
  followUps: Scalars['Int']['output'];
  goNoGoUsd: Scalars['Float']['output'];
  kind: ContributeAttemptKind;
  model?: Maybe<ContributeModel>;
  nameWithOwner?: Maybe<Scalars['String']['output']>;
  noGoCategory?: Maybe<ContributeNoGoCategory>;
  number: Scalars['Int']['output'];
  outcome: ContributeRunOutcome;
  pullRequest?: Maybe<ContributeRunPullRequest>;
  queuedBy: Scalars['String']['output'];
  runner: ContributeAttemptRunner;
  startedAt?: Maybe<Scalars['String']['output']>;
  state: ContributeAttemptState;
  title?: Maybe<Scalars['String']['output']>;
  workUsd: Scalars['Float']['output'];
};

export const ContributeRunEndedOutcome = {
  NoGo: 'NO_GO',
  PushFailed: 'PUSH_FAILED',
  Stopped: 'STOPPED'
} as const;

export type ContributeRunEndedOutcome = typeof ContributeRunEndedOutcome[keyof typeof ContributeRunEndedOutcome];
export type ContributeRunFollowUpOf = {
  __typename?: 'ContributeRunFollowUpOf';
  attemptId: Scalars['ID']['output'];
  number: Scalars['Int']['output'];
};

export const ContributeRunOutcome = {
  ChecksFailed: 'CHECKS_FAILED',
  Closed: 'CLOSED',
  Discarded: 'DISCARDED',
  Merged: 'MERGED',
  NotStarted: 'NOT_STARTED',
  NoGo: 'NO_GO',
  PrOpen: 'PR_OPEN',
  Pushed: 'PUSHED',
  Review: 'REVIEW',
  Running: 'RUNNING',
  Stopped: 'STOPPED'
} as const;

export type ContributeRunOutcome = typeof ContributeRunOutcome[keyof typeof ContributeRunOutcome];
export type ContributeRunOutcomeCount = {
  __typename?: 'ContributeRunOutcomeCount';
  count: Scalars['Int']['output'];
  outcome: ContributeRunOutcomeCountKey;
};

export const ContributeRunOutcomeCountKey = {
  All: 'ALL',
  ChecksFailed: 'CHECKS_FAILED',
  NotStarted: 'NOT_STARTED',
  NoGo: 'NO_GO',
  Pr: 'PR',
  Stopped: 'STOPPED'
} as const;

export type ContributeRunOutcomeCountKey = typeof ContributeRunOutcomeCountKey[keyof typeof ContributeRunOutcomeCountKey];
export const ContributeRunOutcomeFilter = {
  ChecksFailed: 'CHECKS_FAILED',
  NotStarted: 'NOT_STARTED',
  NoGo: 'NO_GO',
  Pr: 'PR',
  Stopped: 'STOPPED'
} as const;

export type ContributeRunOutcomeFilter = typeof ContributeRunOutcomeFilter[keyof typeof ContributeRunOutcomeFilter];
export type ContributeRunPullRequest = {
  __typename?: 'ContributeRunPullRequest';
  number: Scalars['Int']['output'];
  url?: Maybe<Scalars['String']['output']>;
};

export type ContributeRuns = {
  __typename?: 'ContributeRuns';
  days: Array<ContributeRunsDay>;
  items: Array<ContributeRun>;
  nextCursor?: Maybe<Scalars['String']['output']>;
  outcomeCounts: Array<ContributeRunOutcomeCount>;
  repos: Array<Scalars['String']['output']>;
  totals: ContributeRunsTotals;
};

export type ContributeRunsDay = {
  __typename?: 'ContributeRunsDay';
  costUsd: Scalars['Float']['output'];
  day: Scalars['String']['output'];
  prs: Scalars['Int']['output'];
  runs: Scalars['Int']['output'];
};

export type ContributeRunsFilter = {
  category?: InputMaybe<ContributeNoGoCategory>;
  from?: InputMaybe<Scalars['String']['input']>;
  outcome?: InputMaybe<ContributeRunOutcomeFilter>;
  repo?: InputMaybe<Scalars['String']['input']>;
  runner?: InputMaybe<ContributeAttemptRunner>;
  to?: InputMaybe<Scalars['String']['input']>;
};

export type ContributeRunsTotals = {
  __typename?: 'ContributeRunsTotals';
  closed: Scalars['Int']['output'];
  costUsd: Scalars['Float']['output'];
  merged: Scalars['Int']['output'];
  noGo: Scalars['Int']['output'];
  noGoByCategory: Array<ContributeNoGoCount>;
  noGoCostUsd: Scalars['Float']['output'];
  prs: Scalars['Int']['output'];
  runs: Scalars['Int']['output'];
  started: Scalars['Int']['output'];
};

export type ContributeScheduleCounts = {
  __typename?: 'ContributeScheduleCounts';
  prBound: Scalars['Int']['output'];
  queued: Scalars['Int']['output'];
};

export type ContributeSet = {
  __typename?: 'ContributeSet';
  ignore: Array<ContributeIgnoredRepo>;
  limits: ContributeSetLimits;
  mode: ContributeSetMode;
  repos: ContributeSetRepos;
  stack: ContributeSetStack;
  version: Scalars['Int']['output'];
};

export type ContributeSetAddResult = {
  __typename?: 'ContributeSetAddResult';
  added: Array<ContributeSetRepo>;
  considered: Scalars['Int']['output'];
  full: Scalars['Boolean']['output'];
  passed: Scalars['Int']['output'];
  set: ContributeSet;
  skipped: ContributeSetAddSkipped;
};

export type ContributeSetAddSkipped = {
  __typename?: 'ContributeSetAddSkipped';
  duplicate: Scalars['Int']['output'];
  failed: Array<ContributeSetReasonCount>;
  ignored: Scalars['Int']['output'];
  unsupported: Array<ContributeSetRepo>;
};

export const ContributeSetFallback = {
  SetOnly: 'SET_ONLY',
  ThenAll: 'THEN_ALL'
} as const;

export type ContributeSetFallback = typeof ContributeSetFallback[keyof typeof ContributeSetFallback];
export type ContributeSetLimits = {
  __typename?: 'ContributeSetLimits';
  addsPerDay: Scalars['Int']['output'];
  feedbackMaxChars: Scalars['Int']['output'];
  feedbackPerDay: Scalars['Int']['output'];
  ignore: Scalars['Int']['output'];
  repos: Scalars['Int']['output'];
  resolvesPerDay: Scalars['Int']['output'];
  sources: Scalars['Int']['output'];
  targets: Scalars['Int']['output'];
};

export const ContributeSetList = {
  Repos: 'REPOS',
  Sources: 'SOURCES'
} as const;

export type ContributeSetList = typeof ContributeSetList[keyof typeof ContributeSetList];
export const ContributeSetListMode = {
  Repos: 'REPOS',
  Stack: 'STACK'
} as const;

export type ContributeSetListMode = typeof ContributeSetListMode[keyof typeof ContributeSetListMode];
export const ContributeSetMode = {
  All: 'ALL',
  Repos: 'REPOS',
  Stack: 'STACK'
} as const;

export type ContributeSetMode = typeof ContributeSetMode[keyof typeof ContributeSetMode];
export const ContributeSetReason = {
  AiBan: 'AI_BAN',
  Archived: 'ARCHIVED',
  ClosedNoAi: 'CLOSED_NO_AI',
  ContributeOff: 'CONTRIBUTE_OFF',
  Deleted: 'DELETED',
  Fork: 'FORK',
  GatedContributors: 'GATED_CONTRIBUTORS',
  HostileClose: 'HOSTILE_CLOSE',
  IssuesDisabled: 'ISSUES_DISABLED',
  Language: 'LANGUAGE',
  License: 'LICENSE',
  NoManifest: 'NO_MANIFEST',
  NoPersonActivity: 'NO_PERSON_ACTIVITY',
  OptedOut: 'OPTED_OUT',
  OutsideMerges: 'OUTSIDE_MERGES',
  OutsidePrsClosed: 'OUTSIDE_PRS_CLOSED',
  Private: 'PRIVATE',
  Pushed: 'PUSHED'
} as const;

export type ContributeSetReason = typeof ContributeSetReason[keyof typeof ContributeSetReason];
export type ContributeSetReasonCount = {
  __typename?: 'ContributeSetReasonCount';
  count: Scalars['Int']['output'];
  reason: ContributeSetReason;
};

export type ContributeSetRepo = {
  __typename?: 'ContributeSetRepo';
  addedAt: Scalars['String']['output'];
  language?: Maybe<ContributeLanguage>;
  nameWithOwner: Scalars['String']['output'];
  reasons: Array<ContributeSetReason>;
  repositoryId: Scalars['ID']['output'];
  stars: Scalars['Int']['output'];
  status: ContributeSetRepoStatus;
  via: ContributeSetRepoVia;
};

export const ContributeSetRepoStatus = {
  Active: 'ACTIVE',
  Checking: 'CHECKING',
  Failed: 'FAILED',
  Unsupported: 'UNSUPPORTED'
} as const;

export type ContributeSetRepoStatus = typeof ContributeSetRepoStatus[keyof typeof ContributeSetRepoStatus];
export type ContributeSetRepoVia = {
  __typename?: 'ContributeSetRepoVia';
  kind: ContributeSetRepoViaKind;
  login?: Maybe<Scalars['String']['output']>;
};

export const ContributeSetRepoViaKind = {
  Me: 'ME',
  Owner: 'OWNER',
  Repo: 'REPO'
} as const;

export type ContributeSetRepoViaKind = typeof ContributeSetRepoViaKind[keyof typeof ContributeSetRepoViaKind];
export type ContributeSetRepos = {
  __typename?: 'ContributeSetRepos';
  count: Scalars['Int']['output'];
  fallback: ContributeSetFallback;
  repos: Array<ContributeSetRepo>;
};

export type ContributeSetStack = {
  __typename?: 'ContributeSetStack';
  count: Scalars['Int']['output'];
  fallback: ContributeSetFallback;
  resolve?: Maybe<ContributeStackResolve>;
  sources: Array<ContributeSetRepo>;
};

export type ContributeSettings = {
  __typename?: 'ContributeSettings';
  attemptCapUsd: Scalars['Float']['output'];
  attemptsAtATime: Scalars['Int']['output'];
  autopilot: Scalars['Boolean']['output'];
  cycleCapUsd: Scalars['Float']['output'];
  dayCapUsd?: Maybe<Scalars['Float']['output']>;
  dco: ContributeDcoMode;
  effort: ContributeEffort;
  helperModel: ContributeModel;
  mainModel: ContributeModel;
  maxChangedLines: Scalars['Int']['output'];
  maxFiles: Scalars['Int']['output'];
  openPrsAtATime: Scalars['Int']['output'];
  pace: ContributePace;
  renewalDay: Scalars['Int']['output'];
  resolveHumanThreads: Scalars['Boolean']['output'];
  sweepDays: Scalars['Int']['output'];
  testModel?: Maybe<ContributeModel>;
  weekCapUsd?: Maybe<Scalars['Float']['output']>;
};

export type ContributeSettingsInput = {
  attemptCapUsd?: InputMaybe<Scalars['Float']['input']>;
  attemptsAtATime?: InputMaybe<Scalars['Int']['input']>;
  autopilot?: InputMaybe<Scalars['Boolean']['input']>;
  cycleCapUsd?: InputMaybe<Scalars['Float']['input']>;
  dayCapUsd?: InputMaybe<Scalars['Float']['input']>;
  dco?: InputMaybe<ContributeDcoMode>;
  effort?: InputMaybe<ContributeEffort>;
  helperModel?: InputMaybe<ContributeModel>;
  mainModel?: InputMaybe<ContributeModel>;
  maxChangedLines?: InputMaybe<Scalars['Int']['input']>;
  maxFiles?: InputMaybe<Scalars['Int']['input']>;
  openPrsAtATime?: InputMaybe<Scalars['Int']['input']>;
  pace?: InputMaybe<ContributePace>;
  renewalDay?: InputMaybe<Scalars['Int']['input']>;
  resolveHumanThreads?: InputMaybe<Scalars['Boolean']['input']>;
  sweepDays?: InputMaybe<Scalars['Int']['input']>;
  testModel?: InputMaybe<ContributeModel>;
  weekCapUsd?: InputMaybe<Scalars['Float']['input']>;
};

export type ContributeSpend = {
  __typename?: 'ContributeSpend';
  allowanceUsd: Scalars['Float']['output'];
  cycleEnd: Scalars['String']['output'];
  cycleStart: Scalars['String']['output'];
  cycleUsd: Scalars['Float']['output'];
  nextAttemptAt?: Maybe<Scalars['String']['output']>;
  todayUsd: Scalars['Float']['output'];
  weekUsd: Scalars['Float']['output'];
};

export type ContributeStackFailedRepo = {
  __typename?: 'ContributeStackFailedRepo';
  nameWithOwner: Scalars['String']['output'];
  reasons: Array<ContributeSetReason>;
  repositoryId: Scalars['ID']['output'];
  usage: Scalars['Int']['output'];
};

export type ContributeStackResolve = {
  __typename?: 'ContributeStackResolve';
  endedAt?: Maybe<Scalars['String']['output']>;
  failed: Array<ContributeStackFailedRepo>;
  packages: Scalars['Int']['output'];
  startedAt: Scalars['String']['output'];
  state: ContributeStackResolveState;
  targets: Array<ContributeStackTarget>;
  unlinked: Scalars['Int']['output'];
};

export const ContributeStackResolveState = {
  Failed: 'FAILED',
  Ready: 'READY',
  Resolving: 'RESOLVING'
} as const;

export type ContributeStackResolveState = typeof ContributeStackResolveState[keyof typeof ContributeStackResolveState];
export type ContributeStackTarget = {
  __typename?: 'ContributeStackTarget';
  addedAt: Scalars['String']['output'];
  language?: Maybe<ContributeLanguage>;
  nameWithOwner: Scalars['String']['output'];
  packages: Array<Scalars['String']['output']>;
  reasons: Array<ContributeSetReason>;
  repositoryId: Scalars['ID']['output'];
  stars: Scalars['Int']['output'];
  status: ContributeSetRepoStatus;
  usage: Scalars['Int']['output'];
  via: ContributeSetRepoVia;
};

export type ContributeStoppedPr = {
  __typename?: 'ContributeStoppedPr';
  by: Scalars['String']['output'];
  feedbackId: Scalars['ID']['output'];
  number: Scalars['Int']['output'];
  since: Scalars['String']['output'];
};

export type ContributeSubmitError = {
  __typename?: 'ContributeSubmitError';
  at: Scalars['String']['output'];
  note: Scalars['String']['output'];
  reason: Scalars['String']['output'];
};

export const ContributeSubmitStep = {
  Fork: 'FORK',
  PullRequest: 'PULL_REQUEST',
  Push: 'PUSH',
  Queued: 'QUEUED',
  Sync: 'SYNC',
  WaitingCap: 'WAITING_CAP'
} as const;

export type ContributeSubmitStep = typeof ContributeSubmitStep[keyof typeof ContributeSubmitStep];
export type ContributeSubmitStepTime = {
  __typename?: 'ContributeSubmitStepTime';
  doneAt?: Maybe<Scalars['String']['output']>;
  startedAt: Scalars['String']['output'];
  step: ContributeSubmitStep;
};

export type ContributeTemplateAsks = {
  __typename?: 'ContributeTemplateAsks';
  aiAsks: Array<Scalars['String']['output']>;
  path: Scalars['String']['output'];
};

export const ContributeThreadOutcome = {
  Fixed: 'FIXED',
  NeedsYou: 'NEEDS_YOU',
  Skipped: 'SKIPPED'
} as const;

export type ContributeThreadOutcome = typeof ContributeThreadOutcome[keyof typeof ContributeThreadOutcome];
export type ContributeTitleRule = {
  __typename?: 'ContributeTitleRule';
  hard: Scalars['Boolean']['output'];
  pattern?: Maybe<Scalars['String']['output']>;
  requireScope: Scalars['Boolean']['output'];
  scopes?: Maybe<Array<Scalars['String']['output']>>;
  source: Scalars['String']['output'];
  types?: Maybe<Array<Scalars['String']['output']>>;
};

export type Contribution = {
  __typename?: 'Contribution';
  linesAdded?: Maybe<Scalars['Int']['output']>;
  linesRemoved?: Maybe<Scalars['Int']['output']>;
  mergedPrsCount?: Maybe<Scalars['Int']['output']>;
  prsCount?: Maybe<Scalars['Int']['output']>;
  repoId?: Maybe<Scalars['String']['output']>;
  repository?: Maybe<Repository>;
  year: Scalars['Int']['output'];
};

export type Contributor = {
  __typename?: 'Contributor';
  autopilot: ContributeAutopilot;
  createdAt: Scalars['String']['output'];
  credentials: Array<ContributeCredential>;
  limits: ContributeLimits;
  login: Scalars['String']['output'];
  onboardedAt?: Maybe<Scalars['String']['output']>;
  onboardedVia?: Maybe<ContributeOnboardedVia>;
  paths: ContributePaths;
  paused: Scalars['Boolean']['output'];
  plan?: Maybe<ContributeClaudePlan>;
  preferences?: Maybe<ContributePreferences>;
  scheduleCounts: ContributeScheduleCounts;
  settings?: Maybe<ContributeSettings>;
  spend?: Maybe<ContributeSpend>;
  status: ContributorStatus;
  step: ContributeOnboardingStep;
};

export const ContributorStatus = {
  Active: 'ACTIVE',
  Onboarding: 'ONBOARDING',
  Paused: 'PAUSED'
} as const;

export type ContributorStatus = typeof ContributorStatus[keyof typeof ContributorStatus];
export type ContributorsWall = {
  __typename?: 'ContributorsWall';
  entries: Array<ContributorsWallEntry>;
  repos?: Maybe<Scalars['Int']['output']>;
  total: Scalars['Int']['output'];
};

export type ContributorsWallEntry = {
  __typename?: 'ContributorsWallEntry';
  avatarUrl: Scalars['String']['output'];
  level?: Maybe<Scalars['Int']['output']>;
  login: Scalars['String']['output'];
  tier?: Maybe<Scalars['Int']['output']>;
};

export const ContributorsWallOrder = {
  Contributions: 'CONTRIBUTIONS',
  Newest: 'NEWEST',
  Popular: 'POPULAR'
} as const;

export type ContributorsWallOrder = typeof ContributorsWallOrder[keyof typeof ContributorsWallOrder];
export type Country = {
  __typename?: 'Country';
  altSpellings: Array<Scalars['String']['output']>;
  area: Scalars['Float']['output'];
  code: Scalars['String']['output'];
  flag: Scalars['String']['output'];
  name: Scalars['String']['output'];
  population: Scalars['Int']['output'];
  states: Array<Scalars['String']['output']>;
  summary?: Maybe<CountrySummaryBasic>;
  topCities: Array<Scalars['String']['output']>;
};

export type CountryBasic = {
  __typename?: 'CountryBasic';
  code: Scalars['String']['output'];
  flag: Scalars['String']['output'];
  name: Scalars['String']['output'];
};

export type CountryLanguageSummary = {
  __typename?: 'CountryLanguageSummary';
  country: Scalars['String']['output'];
  date: Scalars['String']['output'];
  language: Scalars['String']['output'];
  languageData?: Maybe<Language>;
  score: Scalars['Float']['output'];
  size: Scalars['Float']['output'];
  topUser?: Maybe<UserBasic>;
  usersCount: Scalars['Int']['output'];
};

export type CountrySummary = {
  __typename?: 'CountrySummary';
  c: Scalars['Float']['output'];
  country: Scalars['String']['output'];
  countryData: CountryBasic;
  date: Scalars['String']['output'];
  f: Scalars['Float']['output'];
  s: Scalars['Float']['output'];
  topUsers?: Maybe<CountryTopUsers>;
  usersCount: Scalars['Int']['output'];
};

export type CountrySummaryBasic = {
  __typename?: 'CountrySummaryBasic';
  c: Scalars['Float']['output'];
  country: Scalars['String']['output'];
  date: Scalars['String']['output'];
  f: Scalars['Float']['output'];
  s: Scalars['Float']['output'];
  topUsers?: Maybe<CountryTopUsers>;
  usersCount: Scalars['Int']['output'];
};

export const CountrySummaryOrder = {
  Contributions: 'CONTRIBUTIONS',
  Followers: 'FOLLOWERS',
  Stars: 'STARS',
  Users: 'USERS'
} as const;

export type CountrySummaryOrder = typeof CountrySummaryOrder[keyof typeof CountrySummaryOrder];
export type CountryTopUsers = {
  __typename?: 'CountryTopUsers';
  c?: Maybe<UserBasic>;
  f?: Maybe<UserBasic>;
  s?: Maybe<UserBasic>;
};

export const DailyUpdateReason = {
  Badge: 'BADGE',
  Owner: 'OWNER',
  Pick: 'PICK'
} as const;

export type DailyUpdateReason = typeof DailyUpdateReason[keyof typeof DailyUpdateReason];
export type DailyUpdates = {
  __typename?: 'DailyUpdates';
  lastUpdatedAt?: Maybe<Scalars['DateTime']['output']>;
  nextUpdateAt?: Maybe<Scalars['DateTime']['output']>;
  reasons: Array<DailyUpdateReason>;
};

export type Entities = {
  __typename?: 'Entities';
  links?: Maybe<Scalars['JSON']['output']>;
  mentions?: Maybe<Scalars['JSON']['output']>;
};

export const InsightCategory = {
  CountryAnalysis: 'COUNTRY_ANALYSIS',
  CountryCrowns: 'COUNTRY_CROWNS',
  CountryTrends: 'COUNTRY_TRENDS',
  LanguageAnalysis: 'LANGUAGE_ANALYSIS',
  LanguageTrends: 'LANGUAGE_TRENDS',
  MonthInNumbers: 'MONTH_IN_NUMBERS',
  OrgScoreChange: 'ORG_SCORE_CHANGE',
  PackageAdoption: 'PACKAGE_ADOPTION',
  PackageRising: 'PACKAGE_RISING',
  ProfileScoreChange: 'PROFILE_SCORE_CHANGE',
  RepoAnniversary: 'REPO_ANNIVERSARY',
  RisingRepos: 'RISING_REPOS',
  ScoreMilestone: 'SCORE_MILESTONE',
  StarBurst: 'STAR_BURST',
  Top_100Climber: 'TOP_100_CLIMBER',
  TopStarGainers: 'TOP_STAR_GAINERS'
} as const;

export type InsightCategory = typeof InsightCategory[keyof typeof InsightCategory];
export type InsightPost = {
  __typename?: 'InsightPost';
  category: InsightCategory;
  createdAt: Scalars['DateTime']['output'];
  entities?: Maybe<Entities>;
  id: Scalars['ID']['output'];
  replies: Array<InsightReply>;
  segments: Array<Segment>;
  socialPosts?: Maybe<Scalars['JSON']['output']>;
};

export type InsightReply = {
  __typename?: 'InsightReply';
  createdAt: Scalars['DateTime']['output'];
  entities?: Maybe<Entities>;
  segments: Array<Segment>;
  socialPosts?: Maybe<Scalars['JSON']['output']>;
};

export type Language = {
  __typename?: 'Language';
  color?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
};

export type LanguageEntity = {
  __typename?: 'LanguageEntity';
  color?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  size: Scalars['Float']['output'];
};

export type LanguageSummary = {
  __typename?: 'LanguageSummary';
  date: Scalars['String']['output'];
  language: Scalars['String']['output'];
  languageData?: Maybe<Language>;
  score: Scalars['Float']['output'];
  size: Scalars['Float']['output'];
  topUser?: Maybe<UserBasic>;
  usersCount: Scalars['Int']['output'];
};

export const LanguageSummaryOrder = {
  Score: 'SCORE',
  Size: 'SIZE',
  Users: 'USERS'
} as const;

export type LanguageSummaryOrder = typeof LanguageSummaryOrder[keyof typeof LanguageSummaryOrder];
export type Mutation = {
  __typename?: 'Mutation';
  addToContributeSet: ContributeSetAddResult;
  approveAttempt: ContributeAttempt;
  approveContributeOAuth: ContributeOAuthApproval;
  approveContributeProof: ContributeProofSession;
  approveReply: ContributeReplyDraft;
  connectClaudeKey: ContributeConnectKeyResult;
  contributePrHelped: ContributePrFeedbackResult;
  createMcpToken: ContributeMcpTokenCreated;
  deleteContributeData: ContributeDeleteDataResult;
  discardAttempt: ContributeAttempt;
  discardContributeProof: ContributeProofSession;
  dismissReply: ContributeReplyDraft;
  fixContributePullRequest: ContributeAttemptDetail;
  hideContributePrNote: ContributePrNote;
  ignoreContributeRepo: ContributeSet;
  ignoreReviewThreads: Array<Scalars['ID']['output']>;
  markNeedsYouHandled: ContributeAttempt;
  noteProviderInterest: Scalars['Boolean']['output'];
  optInRepos: Array<ContributeOptOutResult>;
  optOutRepos: Array<ContributeOptOutResult>;
  pauseContributing: Scalars['Boolean']['output'];
  postContributeProofReply: ContributeProofSession;
  removeFromContributeSet: ContributeSet;
  removeLlmKey: Scalars['Boolean']['output'];
  reportContributePr: ContributePrFeedbackResult;
  resolveContributeStack: ContributeSet;
  resumeContributing: Scalars['Boolean']['output'];
  retryAttempt: ContributeAttempt;
  retryContributeProof: ContributeProofSession;
  revokeGithubGrant: Scalars['Boolean']['output'];
  revokeMcpToken: Scalars['Boolean']['output'];
  sendBackContributeProof: ContributeProofSession;
  sendBackToAgent: ContributeAttempt;
  sendContributeFeedback: Scalars['Boolean']['output'];
  setContributeEmail: ContributeEmail;
  setContributeFallback: ContributeSet;
  setContributeMaintainerConfig: ContributeMaintainerRepoConfig;
  setContributeMode: ContributeSet;
  setContributeSettings: ContributeSettings;
  setPreferences: ContributePreferences;
  skipIssue: Scalars['Boolean']['output'];
  startFollowUp: ContributeAttempt;
  takeBackContributeProof: ContributeProofSession;
  undoContributePrAction: ContributePrUndoResult;
  unignoreContributeRepo: ContributeSet;
  vetoAutopilot: ContributeAttempt;
  withdrawProviderInterest: Scalars['Boolean']['output'];
};


export type MutationAddToContributeSetArgs = {
  input: Scalars['String']['input'];
  list: ContributeSetList;
};


export type MutationApproveAttemptArgs = {
  body: Scalars['String']['input'];
  dco: Scalars['Boolean']['input'];
  id: Scalars['ID']['input'];
  replies?: InputMaybe<Array<ContributeReplyInput>>;
  title: Scalars['String']['input'];
};


export type MutationApproveContributeOAuthArgs = {
  requestId: Scalars['String']['input'];
};


export type MutationApproveContributeProofArgs = {
  checked: Scalars['Boolean']['input'];
  id: Scalars['ID']['input'];
};


export type MutationApproveReplyArgs = {
  asComment?: InputMaybe<Scalars['Boolean']['input']>;
  draftId: Scalars['ID']['input'];
};


export type MutationConnectClaudeKeyArgs = {
  confirmedLimit: Scalars['Boolean']['input'];
  cycleCapUsd?: InputMaybe<Scalars['Float']['input']>;
  key: Scalars['String']['input'];
  limits?: InputMaybe<ContributeConnectLimitsInput>;
  plan: ContributeClaudePlan;
  renewalDay: Scalars['Int']['input'];
};


export type MutationContributePrHelpedArgs = {
  from: Scalars['ID']['input'];
  likes?: InputMaybe<Array<ContributeHelpedLike>>;
  mayQuote?: InputMaybe<Scalars['Boolean']['input']>;
  replyTo?: InputMaybe<Scalars['String']['input']>;
  token: Scalars['String']['input'];
  word?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCreateMcpTokenArgs = {
  name: Scalars['String']['input'];
};


export type MutationDiscardAttemptArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDiscardContributeProofArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDismissReplyArgs = {
  draftId: Scalars['ID']['input'];
  reason: ContributeReplyUserDismissReason;
};


export type MutationFixContributePullRequestArgs = {
  attemptId: Scalars['ID']['input'];
  body?: InputMaybe<Scalars['String']['input']>;
  kind: ContributePrFixKind;
  title?: InputMaybe<Scalars['String']['input']>;
};


export type MutationHideContributePrNoteArgs = {
  feedbackId: Scalars['ID']['input'];
  hidden: Scalars['Boolean']['input'];
};


export type MutationIgnoreContributeRepoArgs = {
  repositoryId: Scalars['ID']['input'];
};


export type MutationIgnoreReviewThreadsArgs = {
  commentIds: Array<Scalars['ID']['input']>;
  ignore?: Scalars['Boolean']['input'];
  prId: Scalars['ID']['input'];
};


export type MutationMarkNeedsYouHandledArgs = {
  kinds?: InputMaybe<Array<ContributePrSignalKind>>;
  prId: Scalars['ID']['input'];
};


export type MutationNoteProviderInterestArgs = {
  provider: ContributeComingSoonProvider;
};


export type MutationOptInReposArgs = {
  repoIds: Array<Scalars['ID']['input']>;
  token: Scalars['String']['input'];
};


export type MutationOptOutReposArgs = {
  repoIds: Array<Scalars['ID']['input']>;
  token: Scalars['String']['input'];
};


export type MutationPostContributeProofReplyArgs = {
  id: Scalars['ID']['input'];
  text: Scalars['String']['input'];
};


export type MutationRemoveFromContributeSetArgs = {
  list: ContributeSetList;
  repositoryIds: Array<Scalars['ID']['input']>;
};


export type MutationRemoveLlmKeyArgs = {
  provider: ContributeLiveProvider;
};


export type MutationReportContributePrArgs = {
  actions?: InputMaybe<Array<ContributePrAction>>;
  details?: InputMaybe<Scalars['String']['input']>;
  from: Scalars['ID']['input'];
  reasons: Array<ContributeReportReason>;
  replyTo?: InputMaybe<Scalars['String']['input']>;
  token: Scalars['String']['input'];
};


export type MutationRetryAttemptArgs = {
  id: Scalars['ID']['input'];
  note?: InputMaybe<Scalars['String']['input']>;
};


export type MutationRetryContributeProofArgs = {
  id: Scalars['ID']['input'];
};


export type MutationRevokeMcpTokenArgs = {
  id: Scalars['ID']['input'];
};


export type MutationSendBackContributeProofArgs = {
  id: Scalars['ID']['input'];
  note: Scalars['String']['input'];
};


export type MutationSendBackToAgentArgs = {
  attemptId: Scalars['ID']['input'];
  note: Scalars['String']['input'];
};


export type MutationSendContributeFeedbackArgs = {
  context?: InputMaybe<ContributeFeedbackContextInput>;
  text: Scalars['String']['input'];
  topic: ContributeFeedbackTopic;
};


export type MutationSetContributeEmailArgs = {
  on: Scalars['Boolean']['input'];
};


export type MutationSetContributeFallbackArgs = {
  fallback: ContributeSetFallback;
  mode: ContributeSetListMode;
};


export type MutationSetContributeMaintainerConfigArgs = {
  key: Scalars['String']['input'];
  repoId: Scalars['ID']['input'];
  token: Scalars['String']['input'];
  value?: InputMaybe<Scalars['String']['input']>;
};


export type MutationSetContributeModeArgs = {
  mode: ContributeSetMode;
};


export type MutationSetContributeSettingsArgs = {
  settings: ContributeSettingsInput;
};


export type MutationSetPreferencesArgs = {
  preferences: ContributePreferencesInput;
};


export type MutationSkipIssueArgs = {
  issueId: Scalars['ID']['input'];
};


export type MutationStartFollowUpArgs = {
  commentIds?: InputMaybe<Array<Scalars['ID']['input']>>;
  prId: Scalars['ID']['input'];
  reason?: InputMaybe<Scalars['String']['input']>;
};


export type MutationTakeBackContributeProofArgs = {
  id: Scalars['ID']['input'];
};


export type MutationUndoContributePrActionArgs = {
  feedbackId: Scalars['ID']['input'];
  kind: ContributePrAction;
  repoId: Scalars['ID']['input'];
  token: Scalars['String']['input'];
};


export type MutationUnignoreContributeRepoArgs = {
  repositoryId: Scalars['ID']['input'];
};


export type MutationVetoAutopilotArgs = {
  attemptId: Scalars['ID']['input'];
};


export type MutationWithdrawProviderInterestArgs = {
  provider: ContributeComingSoonProvider;
};

export const OrgActivityGroupBy = {
  Kind: 'KIND',
  Language: 'LANGUAGE',
  Type: 'TYPE'
} as const;

export type OrgActivityGroupBy = typeof OrgActivityGroupBy[keyof typeof OrgActivityGroupBy];
export type OrgPulseContributor = {
  __typename?: 'OrgPulseContributor';
  activeMonths: Scalars['Int']['output'];
  avatarUrl: Scalars['String']['output'];
  commits: Scalars['Int']['output'];
  githubId?: Maybe<Scalars['ID']['output']>;
  hasProfile: Scalars['Boolean']['output'];
  linesAdded: Scalars['Float']['output'];
  linesDeleted: Scalars['Float']['output'];
  login: Scalars['String']['output'];
  pullRequests: Scalars['Int']['output'];
  topLabels: Array<Scalars['String']['output']>;
};

export type OrgPulseContributorPage = {
  __typename?: 'OrgPulseContributorPage';
  items: Array<OrgPulseContributor>;
  labels: Array<Scalars['String']['output']>;
  total: Scalars['Int']['output'];
  unlinkedAuthors: Scalars['Int']['output'];
};

export const OrgPulseContributorSort = {
  Commits: 'COMMITS',
  Lines: 'LINES',
  PullRequests: 'PULL_REQUESTS'
} as const;

export type OrgPulseContributorSort = typeof OrgPulseContributorSort[keyof typeof OrgPulseContributorSort];
export type OrgPulseCountry = {
  __typename?: 'OrgPulseCountry';
  contributors: Scalars['Int']['output'];
  country?: Maybe<Scalars['String']['output']>;
  flag?: Maybe<Scalars['String']['output']>;
  group: OrgPulseCountryGroup;
};

export const OrgPulseCountryGroup = {
  Country: 'COUNTRY',
  NotOnGitranks: 'NOT_ON_GITRANKS',
  NoLocation: 'NO_LOCATION'
} as const;

export type OrgPulseCountryGroup = typeof OrgPulseCountryGroup[keyof typeof OrgPulseCountryGroup];
export type OrgPulseFacts = {
  __typename?: 'OrgPulseFacts';
  computedAt: Scalars['DateTime']['output'];
  contributors60: Scalars['Int']['output'];
  countries: Array<OrgPulseCountry>;
  countryCount: Scalars['Int']['output'];
  last12: OrgPulseTotals;
  lastMonth: Scalars['String']['output'];
  scopeNote: Scalars['String']['output'];
  sharedContributorOrgs: Array<OrgPulseSharedOrg>;
  snapshot: Array<OrgPulseLabelLines>;
  topContributors: Array<OrgPulseContributor>;
  unlinkedAuthors12: Scalars['Int']['output'];
};

export type OrgPulseLabelLines = {
  __typename?: 'OrgPulseLabelLines';
  label: Scalars['String']['output'];
  lines: Scalars['Float']['output'];
  share: Scalars['Float']['output'];
};

export const OrgPulsePeriod = {
  Last_3Months: 'LAST_3_MONTHS',
  Last_12Months: 'LAST_12_MONTHS',
  Last_60Months: 'LAST_60_MONTHS'
} as const;

export type OrgPulsePeriod = typeof OrgPulsePeriod[keyof typeof OrgPulsePeriod];
export type OrgPulseSeries = {
  __typename?: 'OrgPulseSeries';
  activeAnonymous: Array<Scalars['Int']['output']>;
  activeLinked: Array<Scalars['Int']['output']>;
  added: Array<Array<Scalars['Float']['output']>>;
  commits: Array<Scalars['Int']['output']>;
  crossLines: Array<Scalars['Float']['output']>;
  deleted: Array<Array<Scalars['Float']['output']>>;
  labels: Array<Scalars['String']['output']>;
  largestChange: Array<Scalars['Float']['output']>;
  largestChangeShare: Array<Scalars['Float']['output']>;
  months: Array<Scalars['String']['output']>;
  newContributors: Array<Maybe<Scalars['Int']['output']>>;
  pullRequests: Array<Scalars['Int']['output']>;
  snapshot: Array<Array<Scalars['Float']['output']>>;
};

export type OrgPulseSharedOrg = {
  __typename?: 'OrgPulseSharedOrg';
  login: Scalars['String']['output'];
  organization?: Maybe<Organization>;
  share: Scalars['Float']['output'];
  sharedContributors: Scalars['Int']['output'];
};

export type OrgPulseTotals = {
  __typename?: 'OrgPulseTotals';
  activeContributors: Scalars['Int']['output'];
  added: Scalars['Float']['output'];
  commits: Scalars['Int']['output'];
  deleted: Scalars['Float']['output'];
  net: Scalars['Float']['output'];
  newContributors: Scalars['Int']['output'];
  pullRequests: Scalars['Int']['output'];
};

export type Organization = {
  __typename?: 'Organization';
  avatarUrl?: Maybe<Scalars['String']['output']>;
  contributorsWall?: Maybe<ContributorsWall>;
  country?: Maybe<Scalars['String']['output']>;
  countryFlag?: Maybe<Scalars['String']['output']>;
  createdAt: Scalars['DateTime']['output'];
  email?: Maybe<Scalars['String']['output']>;
  githubCreatedAt?: Maybe<Scalars['DateTime']['output']>;
  githubId: Scalars['ID']['output'];
  githubUpdatedAt?: Maybe<Scalars['DateTime']['output']>;
  hasActivity: Scalars['Boolean']['output'];
  isVerified?: Maybe<Scalars['Boolean']['output']>;
  location?: Maybe<Scalars['String']['output']>;
  login?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  pulse?: Maybe<OrgPulseFacts>;
  pulseContributors?: Maybe<OrgPulseContributorPage>;
  pulseSeries?: Maybe<OrgPulseSeries>;
  rankOrg?: Maybe<RankOrgWithoutOrganization>;
  reposCount?: Maybe<Scalars['Int']['output']>;
  reposOver1k: Scalars['Int']['output'];
  s?: Maybe<Scalars['Int']['output']>;
  snapshots?: Maybe<Scalars['JSON']['output']>;
  starsNotCounted?: Maybe<StarsNotCounted>;
  topRepos: Array<Repo>;
  twitterUsername?: Maybe<Scalars['String']['output']>;
  updatedAt: Scalars['DateTime']['output'];
  usersCount?: Maybe<Scalars['Int']['output']>;
  websiteUrl?: Maybe<Scalars['String']['output']>;
};


export type OrganizationContributorsWallArgs = {
  order?: ContributorsWallOrder;
};


export type OrganizationPulseContributorsArgs = {
  first?: Scalars['Int']['input'];
  label?: InputMaybe<Scalars['String']['input']>;
  offset?: Scalars['Int']['input'];
  period?: OrgPulsePeriod;
  sortBy?: OrgPulseContributorSort;
};


export type OrganizationPulseSeriesArgs = {
  groupBy?: OrgActivityGroupBy;
};


export type OrganizationTopReposArgs = {
  first?: Scalars['Int']['input'];
};

export type OrganizationBasic = {
  __typename?: 'OrganizationBasic';
  avatarUrl?: Maybe<Scalars['String']['output']>;
  country?: Maybe<Scalars['String']['output']>;
  isVerified?: Maybe<Scalars['Boolean']['output']>;
  location?: Maybe<Scalars['String']['output']>;
  login?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  s?: Maybe<Scalars['Int']['output']>;
  starsNotCounted?: Maybe<StarsNotCounted>;
};

export type PackageRankRow = {
  __typename?: 'PackageRankRow';
  change?: Maybe<Scalars['Float']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  displayName?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  ownerAvatarUrl?: Maybe<Scalars['String']['output']>;
  previousRank?: Maybe<Scalars['Int']['output']>;
  rank: Scalars['Int']['output'];
  repo?: Maybe<Repo>;
  repositoryName?: Maybe<Scalars['String']['output']>;
  value: Scalars['Float']['output'];
};

export type PackageRankingFacts = {
  __typename?: 'PackageRankingFacts';
  dependentsReadAt?: Maybe<Scalars['DateTime']['output']>;
  downloadsMonth?: Maybe<Scalars['String']['output']>;
  downloadsNextAt?: Maybe<Scalars['DateTime']['output']>;
  downloadsThrough?: Maybe<Scalars['DateTime']['output']>;
  nextDependentsReadAt?: Maybe<Scalars['DateTime']['output']>;
  ranked: Scalars['Int']['output'];
  ranksAt?: Maybe<Scalars['DateTime']['output']>;
};

export const PackageRankingType = {
  Dependents: 'DEPENDENTS',
  DependentsStars: 'DEPENDENTS_STARS',
  Downloads: 'DOWNLOADS'
} as const;

export type PackageRankingType = typeof PackageRankingType[keyof typeof PackageRankingType];
export const PackageRegistry = {
  Crates: 'CRATES',
  Go: 'GO',
  Maven: 'MAVEN',
  Npm: 'NPM',
  Nuget: 'NUGET',
  Packagist: 'PACKAGIST',
  Pub: 'PUB',
  Pypi: 'PYPI',
  Rubygems: 'RUBYGEMS'
} as const;

export type PackageRegistry = typeof PackageRegistry[keyof typeof PackageRegistry];
export type ProfileForSitemap = {
  __typename?: 'ProfileForSitemap';
  avatarUrl?: Maybe<Scalars['String']['output']>;
  c?: Maybe<Scalars['Int']['output']>;
  f?: Maybe<Scalars['Int']['output']>;
  login: Scalars['String']['output'];
  s?: Maybe<Scalars['Int']['output']>;
};

export type Query = {
  __typename?: 'Query';
  contribute?: Maybe<Contribute>;
  contributeActivity?: Maybe<ContributeActivity>;
  contributeAgentConnected?: Maybe<ContributeAgentConnected>;
  contributeAttempt?: Maybe<ContributeAttemptDetail>;
  contributeAttempts?: Maybe<Array<ContributeAttempt>>;
  contributeChanges?: Maybe<ContributeChanges>;
  contributeContributions?: Maybe<ContributeContributions>;
  contributeEmail?: Maybe<ContributeEmail>;
  contributeFeedComputedAt?: Maybe<ContributeFeedComputedAt>;
  contributeIssueStatus?: Maybe<Array<ContributeIssueStatus>>;
  contributeIssues?: Maybe<ContributeIssuePage>;
  contributeLedger?: Maybe<ContributeLedger>;
  contributeLedgerOpen: Scalars['Boolean']['output'];
  contributeMaintainerFacts: ContributeMaintainerFacts;
  contributeMcpSignIn: Scalars['Boolean']['output'];
  contributeOAuthRequest?: Maybe<ContributeOAuthRequest>;
  contributeOpen: Scalars['Boolean']['output'];
  contributePrCard: ContributePrCardView;
  contributePrNotes?: Maybe<ContributePrNotes>;
  contributePreferences?: Maybe<ContributePreferences>;
  contributeRepliesWaiting?: Maybe<Array<ContributeReplyWaiting>>;
  contributeReplyDrafts?: Maybe<Array<ContributeReplyDraft>>;
  contributeRuns?: Maybe<ContributeRuns>;
  contributeSet?: Maybe<ContributeSet>;
  contributeSettings?: Maybe<ContributeSettings>;
  country?: Maybe<Array<Country>>;
  countryLanguageRankings: Array<RankCountryLanguageWithUser>;
  countryLanguageSummary: Array<CountryLanguageSummary>;
  countryRankByLogin?: Maybe<RankCountry>;
  countryRankings: Array<RankCountry>;
  countrySummary: Array<CountrySummary>;
  globalRankByLogin?: Maybe<RankGlobal>;
  globalRankings: Array<RankGlobal>;
  insight?: Maybe<InsightPost>;
  insights: Array<InsightPost>;
  issuesForProfile: Array<ContributeIssue>;
  languageRankings: Array<RankLanguageWithUser>;
  languageSummary: Array<LanguageSummary>;
  maintainerRepos: ContributeMaintainerRepos;
  orgRankTotal: Scalars['Int']['output'];
  orgRankings: Array<RankOrg>;
  orgSitemapParts: Scalars['Int']['output'];
  organization?: Maybe<Organization>;
  orgsForSitemap: Array<Scalars['String']['output']>;
  packageRankingFacts?: Maybe<PackageRankingFacts>;
  packageRankings?: Maybe<Array<PackageRankRow>>;
  packageSitemapParts?: Maybe<Scalars['Int']['output']>;
  packagesForSitemap?: Maybe<Array<Scalars['String']['output']>>;
  profilesForSitemap: Array<ProfileForSitemap>;
  rankTiersByName?: Maybe<RankTier>;
  repo?: Maybe<Repo>;
  repoLanguages: Array<RepoLanguageSummary>;
  repoRankTiers?: Maybe<RepoRankTiers>;
  repoRankings: Array<RankRepo>;
  repoSitemapParts: Scalars['Int']['output'];
  repoTabSitemapParts?: Maybe<Scalars['Int']['output']>;
  repoTabsForSitemap?: Maybe<Array<Scalars['String']['output']>>;
  reposForSitemap: Array<Scalars['String']['output']>;
  socialWeekReports: Array<SocialWeekReport>;
  user?: Maybe<User>;
  users?: Maybe<Array<User>>;
};


export type QueryContributeAgentConnectedArgs = {
  since?: InputMaybe<Scalars['DateTime']['input']>;
  tokenId?: InputMaybe<Scalars['ID']['input']>;
};


export type QueryContributeAttemptArgs = {
  id: Scalars['ID']['input'];
};


export type QueryContributeAttemptsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  state?: InputMaybe<ContributeAttemptState>;
  states?: InputMaybe<Array<ContributeAttemptState>>;
};


export type QueryContributeChangesArgs = {
  since?: InputMaybe<Scalars['String']['input']>;
};


export type QueryContributeContributionsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryContributeIssueStatusArgs = {
  issueIds: Array<Scalars['ID']['input']>;
};


export type QueryContributeIssuesArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  filter?: InputMaybe<ContributeIssuesFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryContributeOAuthRequestArgs = {
  requestId: Scalars['String']['input'];
};


export type QueryContributePrCardArgs = {
  from?: InputMaybe<Scalars['ID']['input']>;
  pr?: InputMaybe<Scalars['String']['input']>;
  token?: InputMaybe<Scalars['String']['input']>;
};


export type QueryContributePrNotesArgs = {
  attemptId: Scalars['ID']['input'];
};


export type QueryContributeReplyDraftsArgs = {
  prId: Scalars['ID']['input'];
};


export type QueryContributeRunsArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  filter?: InputMaybe<ContributeRunsFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryCountryLanguageRankingsArgs = {
  country: Scalars['String']['input'];
  language: Scalars['String']['input'];
  limit?: Scalars['Int']['input'];
  offset?: Scalars['Int']['input'];
};


export type QueryCountryLanguageSummaryArgs = {
  country: Scalars['String']['input'];
  date?: InputMaybe<Scalars['String']['input']>;
  limit?: Scalars['Int']['input'];
  offset?: Scalars['Int']['input'];
  order?: LanguageSummaryOrder;
};


export type QueryCountryRankByLoginArgs = {
  login: Scalars['String']['input'];
};


export type QueryCountryRankingsArgs = {
  country: Scalars['String']['input'];
  limit?: Scalars['Int']['input'];
  offset?: Scalars['Int']['input'];
  order?: RankOrder;
};


export type QueryCountrySummaryArgs = {
  date?: InputMaybe<Scalars['String']['input']>;
  order?: CountrySummaryOrder;
};


export type QueryGlobalRankByLoginArgs = {
  login: Scalars['String']['input'];
};


export type QueryGlobalRankingsArgs = {
  limit?: Scalars['Int']['input'];
  offset?: Scalars['Int']['input'];
  order?: RankOrder;
};


export type QueryInsightArgs = {
  id: Scalars['ID']['input'];
};


export type QueryInsightsArgs = {
  limit?: Scalars['Int']['input'];
  skip?: Scalars['Int']['input'];
};


export type QueryIssuesForProfileArgs = {
  login: Scalars['String']['input'];
};


export type QueryLanguageRankingsArgs = {
  language: Scalars['String']['input'];
  limit?: Scalars['Int']['input'];
  offset?: Scalars['Int']['input'];
};


export type QueryLanguageSummaryArgs = {
  date?: InputMaybe<Scalars['String']['input']>;
  limit?: Scalars['Int']['input'];
  offset?: Scalars['Int']['input'];
  order?: LanguageSummaryOrder;
};


export type QueryMaintainerReposArgs = {
  token: Scalars['String']['input'];
};


export type QueryOrgRankingsArgs = {
  limit?: Scalars['Int']['input'];
  offset?: Scalars['Int']['input'];
};


export type QueryOrganizationArgs = {
  login: Scalars['String']['input'];
};


export type QueryOrgsForSitemapArgs = {
  part: Scalars['Int']['input'];
};


export type QueryPackageRankingFactsArgs = {
  registry: PackageRegistry;
};


export type QueryPackageRankingsArgs = {
  by: PackageRankingType;
  limit?: Scalars['Int']['input'];
  offset?: Scalars['Int']['input'];
  registry: PackageRegistry;
};


export type QueryPackageSitemapPartsArgs = {
  registry: PackageRegistry;
};


export type QueryPackagesForSitemapArgs = {
  part: Scalars['Int']['input'];
  registry: PackageRegistry;
};


export type QueryRankTiersByNameArgs = {
  name: Scalars['String']['input'];
};


export type QueryRepoArgs = {
  name: Scalars['String']['input'];
  owner: Scalars['String']['input'];
};


export type QueryRepoRankTiersArgs = {
  language?: InputMaybe<Scalars['String']['input']>;
  noLanguage?: InputMaybe<Scalars['Boolean']['input']>;
};


export type QueryRepoRankingsArgs = {
  language?: InputMaybe<Scalars['String']['input']>;
  limit?: Scalars['Int']['input'];
  noLanguage?: InputMaybe<Scalars['Boolean']['input']>;
  offset?: Scalars['Int']['input'];
};


export type QueryRepoTabSitemapPartsArgs = {
  tab: RepoSitemapTab;
};


export type QueryRepoTabsForSitemapArgs = {
  part: Scalars['Int']['input'];
  tab: RepoSitemapTab;
};


export type QueryReposForSitemapArgs = {
  part: Scalars['Int']['input'];
};


export type QuerySocialWeekReportsArgs = {
  limit?: Scalars['Int']['input'];
};


export type QueryUserArgs = {
  login: Scalars['String']['input'];
};


export type QueryUsersArgs = {
  logins: Array<Scalars['String']['input']>;
};

export type RankCountry = {
  __typename?: 'RankCountry';
  c?: Maybe<Scalars['Int']['output']>;
  cD?: Maybe<Scalars['Int']['output']>;
  cM?: Maybe<Scalars['Int']['output']>;
  cProvisional?: Maybe<Scalars['Int']['output']>;
  country: Scalars['ID']['output'];
  f?: Maybe<Scalars['Int']['output']>;
  fD?: Maybe<Scalars['Int']['output']>;
  fM?: Maybe<Scalars['Int']['output']>;
  fProvisional?: Maybe<Scalars['Int']['output']>;
  githubId: Scalars['ID']['output'];
  s?: Maybe<Scalars['Int']['output']>;
  sD?: Maybe<Scalars['Int']['output']>;
  sM?: Maybe<Scalars['Int']['output']>;
  sProvisional?: Maybe<Scalars['Int']['output']>;
  snapshots?: Maybe<Scalars['JSON']['output']>;
  user?: Maybe<UserBasic>;
};

export type RankCountryLanguage = {
  __typename?: 'RankCountryLanguage';
  country: Scalars['String']['output'];
  githubId: Scalars['String']['output'];
  language: Scalars['String']['output'];
  s?: Maybe<Scalars['Int']['output']>;
  sD?: Maybe<Scalars['Int']['output']>;
  sM?: Maybe<Scalars['Int']['output']>;
  snapshots?: Maybe<Scalars['JSON']['output']>;
};

export type RankCountryLanguageWithUser = {
  __typename?: 'RankCountryLanguageWithUser';
  country: Scalars['String']['output'];
  githubId: Scalars['String']['output'];
  language: Scalars['String']['output'];
  s?: Maybe<Scalars['Int']['output']>;
  sD?: Maybe<Scalars['Int']['output']>;
  sM?: Maybe<Scalars['Int']['output']>;
  snapshots?: Maybe<Scalars['JSON']['output']>;
  user?: Maybe<UserWithLanguageScore>;
};

export type RankCountryWithoutUser = {
  __typename?: 'RankCountryWithoutUser';
  c?: Maybe<Scalars['Int']['output']>;
  cD?: Maybe<Scalars['Int']['output']>;
  cM?: Maybe<Scalars['Int']['output']>;
  cProvisional?: Maybe<Scalars['Int']['output']>;
  country: Scalars['ID']['output'];
  f?: Maybe<Scalars['Int']['output']>;
  fD?: Maybe<Scalars['Int']['output']>;
  fM?: Maybe<Scalars['Int']['output']>;
  fProvisional?: Maybe<Scalars['Int']['output']>;
  githubId: Scalars['ID']['output'];
  s?: Maybe<Scalars['Int']['output']>;
  sD?: Maybe<Scalars['Int']['output']>;
  sM?: Maybe<Scalars['Int']['output']>;
  sProvisional?: Maybe<Scalars['Int']['output']>;
  snapshots?: Maybe<Scalars['JSON']['output']>;
};

export type RankGlobal = {
  __typename?: 'RankGlobal';
  c?: Maybe<Scalars['Int']['output']>;
  cD?: Maybe<Scalars['Int']['output']>;
  cM?: Maybe<Scalars['Int']['output']>;
  cProvisional?: Maybe<Scalars['Int']['output']>;
  f?: Maybe<Scalars['Int']['output']>;
  fD?: Maybe<Scalars['Int']['output']>;
  fM?: Maybe<Scalars['Int']['output']>;
  fProvisional?: Maybe<Scalars['Int']['output']>;
  githubId: Scalars['ID']['output'];
  s?: Maybe<Scalars['Int']['output']>;
  sD?: Maybe<Scalars['Int']['output']>;
  sM?: Maybe<Scalars['Int']['output']>;
  sProvisional?: Maybe<Scalars['Int']['output']>;
  snapshots?: Maybe<Scalars['JSON']['output']>;
  user?: Maybe<UserBasic>;
};

export type RankGlobalWithoutUser = {
  __typename?: 'RankGlobalWithoutUser';
  c?: Maybe<Scalars['Int']['output']>;
  cD?: Maybe<Scalars['Int']['output']>;
  cM?: Maybe<Scalars['Int']['output']>;
  cProvisional?: Maybe<Scalars['Int']['output']>;
  f?: Maybe<Scalars['Int']['output']>;
  fD?: Maybe<Scalars['Int']['output']>;
  fM?: Maybe<Scalars['Int']['output']>;
  fProvisional?: Maybe<Scalars['Int']['output']>;
  githubId: Scalars['ID']['output'];
  s?: Maybe<Scalars['Int']['output']>;
  sD?: Maybe<Scalars['Int']['output']>;
  sM?: Maybe<Scalars['Int']['output']>;
  sProvisional?: Maybe<Scalars['Int']['output']>;
  snapshots?: Maybe<Scalars['JSON']['output']>;
};

export type RankGoal = {
  __typename?: 'RankGoal';
  country?: Maybe<Scalars['String']['output']>;
  language?: Maybe<Scalars['String']['output']>;
  needed: Scalars['Int']['output'];
  scope: RankGoalScope;
  targetRank: Scalars['Int']['output'];
  unit: RankGoalUnit;
};

export const RankGoalScope = {
  Country: 'COUNTRY',
  Global: 'GLOBAL',
  Language: 'LANGUAGE'
} as const;

export type RankGoalScope = typeof RankGoalScope[keyof typeof RankGoalScope];
export const RankGoalUnit = {
  ContributionStars: 'CONTRIBUTION_STARS',
  Followers: 'FOLLOWERS',
  Stars: 'STARS'
} as const;

export type RankGoalUnit = typeof RankGoalUnit[keyof typeof RankGoalUnit];
export type RankLanguage = {
  __typename?: 'RankLanguage';
  githubId: Scalars['String']['output'];
  language: Scalars['String']['output'];
  s?: Maybe<Scalars['Int']['output']>;
  sD?: Maybe<Scalars['Int']['output']>;
  sM?: Maybe<Scalars['Int']['output']>;
  snapshots?: Maybe<Scalars['JSON']['output']>;
};

export type RankLanguageWithUser = {
  __typename?: 'RankLanguageWithUser';
  githubId: Scalars['String']['output'];
  language: Scalars['String']['output'];
  s?: Maybe<Scalars['Int']['output']>;
  sD?: Maybe<Scalars['Int']['output']>;
  sM?: Maybe<Scalars['Int']['output']>;
  snapshots?: Maybe<Scalars['JSON']['output']>;
  user?: Maybe<UserWithLanguageScore>;
};

export const RankOrder = {
  Contributions: 'CONTRIBUTIONS',
  Followers: 'FOLLOWERS',
  Stars: 'STARS'
} as const;

export type RankOrder = typeof RankOrder[keyof typeof RankOrder];
export type RankOrg = {
  __typename?: 'RankOrg';
  githubId: Scalars['String']['output'];
  organization?: Maybe<OrganizationBasic>;
  s?: Maybe<Scalars['Int']['output']>;
  sD?: Maybe<Scalars['Int']['output']>;
  sM?: Maybe<Scalars['Int']['output']>;
  snapshots?: Maybe<Scalars['JSON']['output']>;
};

export type RankOrgWithoutOrganization = {
  __typename?: 'RankOrgWithoutOrganization';
  githubId: Scalars['String']['output'];
  s?: Maybe<Scalars['Int']['output']>;
  sD?: Maybe<Scalars['Int']['output']>;
  sM?: Maybe<Scalars['Int']['output']>;
  snapshots?: Maybe<Scalars['JSON']['output']>;
};

export type RankRepo = {
  __typename?: 'RankRepo';
  githubId: Scalars['String']['output'];
  l?: Maybe<Scalars['Int']['output']>;
  lD?: Maybe<Scalars['Int']['output']>;
  lM?: Maybe<Scalars['Int']['output']>;
  language?: Maybe<Scalars['String']['output']>;
  languageTier?: Maybe<Tier>;
  repo?: Maybe<Repo>;
  s?: Maybe<Scalars['Int']['output']>;
  sD?: Maybe<Scalars['Int']['output']>;
  sM?: Maybe<Scalars['Int']['output']>;
  tier?: Maybe<Tier>;
};

export type RankTier = {
  __typename?: 'RankTier';
  cTiers: Array<Tier>;
  cUsers: Scalars['Int']['output'];
  entityName: Scalars['String']['output'];
  entityType: Scalars['String']['output'];
  fTiers: Array<Tier>;
  fUsers: Scalars['Int']['output'];
  sTiers: Array<Tier>;
  sUsers: Scalars['Int']['output'];
};

export type Repo = {
  __typename?: 'Repo';
  builtBy?: Maybe<RepoBuiltBy>;
  burstMonths?: Maybe<Array<Scalars['String']['output']>>;
  contributorsWall?: Maybe<ContributorsWall>;
  createdAt?: Maybe<Scalars['DateTime']['output']>;
  dailyUpdates?: Maybe<DailyUpdates>;
  description?: Maybe<Scalars['String']['output']>;
  gainedThisMonth?: Maybe<Scalars['Int']['output']>;
  githubId: Scalars['String']['output'];
  history?: Maybe<RepoHistory>;
  isArchived?: Maybe<Scalars['Boolean']['output']>;
  isInOrganization?: Maybe<Scalars['Boolean']['output']>;
  language?: Maybe<Scalars['String']['output']>;
  monthStarts?: Maybe<Scalars['JSON']['output']>;
  name: Scalars['String']['output'];
  nameWithOwner: Scalars['String']['output'];
  owner: Scalars['String']['output'];
  ownerAvatarUrl?: Maybe<Scalars['String']['output']>;
  ownerId?: Maybe<Scalars['String']['output']>;
  pull?: Maybe<RepoPull>;
  pulse?: Maybe<RepoPulseFacts>;
  pulseContributors?: Maybe<OrgPulseContributorPage>;
  pulseSeries?: Maybe<OrgPulseSeries>;
  pushedAt?: Maybe<Scalars['DateTime']['output']>;
  rank?: Maybe<RankRepo>;
  rankGoal?: Maybe<RankGoal>;
  renamedTo?: Maybe<Scalars['String']['output']>;
  siblings?: Maybe<Array<RepoSibling>>;
  stars: Scalars['Int']['output'];
  starsAt?: Maybe<Scalars['DateTime']['output']>;
  starsBest?: Maybe<RepoStarsBest>;
  starsCheck?: Maybe<RepoStarsCheck>;
};


export type RepoContributorsWallArgs = {
  order?: ContributorsWallOrder;
};


export type RepoPulseContributorsArgs = {
  first?: Scalars['Int']['input'];
  label?: InputMaybe<Scalars['String']['input']>;
  offset?: Scalars['Int']['input'];
  period?: OrgPulsePeriod;
  sortBy?: OrgPulseContributorSort;
};


export type RepoPulseSeriesArgs = {
  groupBy?: OrgActivityGroupBy;
};

export type RepoBuilder = {
  __typename?: 'RepoBuilder';
  avatarUrl?: Maybe<Scalars['String']['output']>;
  level: Scalars['Int']['output'];
  login?: Maybe<Scalars['String']['output']>;
  tier: Scalars['Int']['output'];
};

export type RepoBuiltBy = {
  __typename?: 'RepoBuiltBy';
  accounts: Scalars['Int']['output'];
  counts: Array<TierCount>;
  top: Array<RepoBuilder>;
};

export type RepoHistory = {
  __typename?: 'RepoHistory';
  complete: Scalars['Boolean']['output'];
  current: RepoStarPoint;
  points: Array<RepoStarPoint>;
  readAt: Scalars['DateTime']['output'];
};

export type RepoLanguageSummary = {
  __typename?: 'RepoLanguageSummary';
  language?: Maybe<Scalars['String']['output']>;
  repos: Scalars['Int']['output'];
  stars: Scalars['Float']['output'];
  topRepo?: Maybe<Repo>;
  topRepoId: Scalars['String']['output'];
};

export type RepoPull = {
  __typename?: 'RepoPull';
  failure?: Maybe<Scalars['String']['output']>;
  finishedAt?: Maybe<Scalars['DateTime']['output']>;
  requestedAt: Scalars['DateTime']['output'];
  status: Scalars['String']['output'];
  via: Scalars['String']['output'];
};

export type RepoPulseFacts = {
  __typename?: 'RepoPulseFacts';
  computedAt: Scalars['DateTime']['output'];
  contributors60: Scalars['Int']['output'];
  countries: Array<OrgPulseCountry>;
  countryCount: Scalars['Int']['output'];
  last12: OrgPulseTotals;
  lastMonth: Scalars['String']['output'];
  scopeNote: Scalars['String']['output'];
  snapshot: Array<OrgPulseLabelLines>;
  topContributors: Array<OrgPulseContributor>;
  unlinkedAuthors12: Scalars['Int']['output'];
};

export type RepoRankTiers = {
  __typename?: 'RepoRankTiers';
  repos: Scalars['Int']['output'];
  tiers: Array<Tier>;
};

export type RepoSibling = {
  __typename?: 'RepoSibling';
  repo: Repo;
  share: Scalars['Float']['output'];
  shared: Scalars['Int']['output'];
};

export const RepoSitemapTab = {
  Contributors: 'CONTRIBUTORS',
  UsedBy: 'USED_BY'
} as const;

export type RepoSitemapTab = typeof RepoSitemapTab[keyof typeof RepoSitemapTab];
export type RepoStarPoint = {
  __typename?: 'RepoStarPoint';
  date: Scalars['DateTime']['output'];
  stars: Scalars['Int']['output'];
};

export type RepoStargazer = {
  __typename?: 'RepoStargazer';
  avatarUrl?: Maybe<Scalars['String']['output']>;
  level: Scalars['Int']['output'];
  login?: Maybe<Scalars['String']['output']>;
  tier: Scalars['Int']['output'];
};

export type RepoStarsBest = {
  __typename?: 'RepoStarsBest';
  counts: Array<TierCount>;
  legendRatio?: Maybe<Scalars['Float']['output']>;
  top: Array<RepoStargazer>;
  total: Scalars['Int']['output'];
};

export type RepoStarsCheck = {
  __typename?: 'RepoStarsCheck';
  githubStars: Scalars['Int']['output'];
  notCounted: Scalars['Int']['output'];
};

export type Repository = {
  __typename?: 'Repository';
  createdAt?: Maybe<Scalars['DateTime']['output']>;
  forkCount?: Maybe<Scalars['Int']['output']>;
  githubId: Scalars['String']['output'];
  githubStars?: Maybe<Scalars['Int']['output']>;
  isArchived?: Maybe<Scalars['Boolean']['output']>;
  languages?: Maybe<Array<LanguageEntity>>;
  name?: Maybe<Scalars['String']['output']>;
  pushedAt?: Maybe<Scalars['DateTime']['output']>;
  rank?: Maybe<RankRepo>;
  releasesCount?: Maybe<Scalars['Int']['output']>;
  stargazerCount: Scalars['Int']['output'];
  starsNotCounted?: Maybe<Scalars['Int']['output']>;
  url: Scalars['String']['output'];
};

export type Segment = {
  __typename?: 'Segment';
  display?: Maybe<Scalars['String']['output']>;
  entityKey?: Maybe<Scalars['String']['output']>;
  text?: Maybe<Scalars['String']['output']>;
  type: SegmentType;
};

export const SegmentType = {
  Link: 'LINK',
  Mention: 'MENTION',
  Text: 'TEXT'
} as const;

export type SegmentType = typeof SegmentType[keyof typeof SegmentType];
export type SocialAccount = {
  __typename?: 'SocialAccount';
  nodes?: Maybe<Array<SocialAccountNodeEntity>>;
  totalCount: Scalars['Int']['output'];
};

export type SocialAccountNodeEntity = {
  __typename?: 'SocialAccountNodeEntity';
  displayName?: Maybe<Scalars['String']['output']>;
  provider: Scalars['String']['output'];
  url: Scalars['String']['output'];
};

export type SocialWeekReport = {
  __typename?: 'SocialWeekReport';
  report: Scalars['JSON']['output'];
  week: Scalars['String']['output'];
  weekEnd: Scalars['String']['output'];
  weekStart: Scalars['String']['output'];
};

export type StarsNotCounted = {
  __typename?: 'StarsNotCounted';
  repositories: Scalars['Int']['output'];
  stars: Scalars['Int']['output'];
};

export type StarsReview = {
  __typename?: 'StarsReview';
  reportable: Scalars['Boolean']['output'];
  repositories: Scalars['Int']['output'];
  stars: Scalars['Int']['output'];
  status: StarsReviewStatus;
};

export const StarsReviewStatus = {
  NotCounted: 'NOT_COUNTED',
  Reviewing: 'REVIEWING'
} as const;

export type StarsReviewStatus = typeof StarsReviewStatus[keyof typeof StarsReviewStatus];
export type Tier = {
  __typename?: 'Tier';
  level: Scalars['Int']['output'];
  maxRank: Scalars['Int']['output'];
  minRank: Scalars['Int']['output'];
  minValue: Scalars['Int']['output'];
  tier: Scalars['Int']['output'];
};

export type TierCount = {
  __typename?: 'TierCount';
  count: Scalars['Int']['output'];
  tier: Scalars['Int']['output'];
};

export type Timeline = {
  __typename?: 'Timeline';
  changes: Scalars['JSON']['output'];
  createdAt: Scalars['DateTime']['output'];
};

export type User = {
  __typename?: 'User';
  avatarUrl?: Maybe<Scalars['String']['output']>;
  c?: Maybe<Scalars['Int']['output']>;
  cD?: Maybe<Scalars['Int']['output']>;
  cLangs?: Maybe<Array<UserLanguage>>;
  company?: Maybe<Scalars['String']['output']>;
  contributedRepoCount?: Maybe<Scalars['Int']['output']>;
  contributions?: Maybe<Array<Contribution>>;
  contributorsWall?: Maybe<ContributorsWall>;
  country?: Maybe<Scalars['String']['output']>;
  countryFlag?: Maybe<Scalars['String']['output']>;
  createdAt: Scalars['DateTime']['output'];
  dailyUpdates?: Maybe<DailyUpdates>;
  email?: Maybe<Scalars['String']['output']>;
  f?: Maybe<Scalars['Int']['output']>;
  fD?: Maybe<Scalars['Int']['output']>;
  fetchingStatus?: Maybe<UserFetchingStatus>;
  fetchingUpdatedAt?: Maybe<Scalars['Float']['output']>;
  firstSeenAt?: Maybe<Scalars['DateTime']['output']>;
  followersCount?: Maybe<Scalars['Int']['output']>;
  followingCount?: Maybe<Scalars['Int']['output']>;
  githubCreatedAt?: Maybe<Scalars['DateTime']['output']>;
  githubFetchedAt?: Maybe<Scalars['DateTime']['output']>;
  githubId: Scalars['ID']['output'];
  githubServiceFetchedAt?: Maybe<Scalars['DateTime']['output']>;
  githubUpdatedAt?: Maybe<Scalars['DateTime']['output']>;
  isHireable?: Maybe<Scalars['Boolean']['output']>;
  location?: Maybe<Scalars['String']['output']>;
  login: Scalars['String']['output'];
  name?: Maybe<Scalars['String']['output']>;
  organizations?: Maybe<Array<Organization>>;
  primaryLanguages?: Maybe<Array<Scalars['String']['output']>>;
  rankCountry?: Maybe<RankCountryWithoutUser>;
  rankGlobal?: Maybe<RankGlobalWithoutUser>;
  rankGoal?: Maybe<RankGoal>;
  repositories?: Maybe<Array<Repository>>;
  repositoriesCount?: Maybe<Scalars['Int']['output']>;
  s?: Maybe<Scalars['Int']['output']>;
  sD?: Maybe<Scalars['Int']['output']>;
  sLangs?: Maybe<Array<UserLanguage>>;
  snapshots?: Maybe<Scalars['JSON']['output']>;
  socialAccounts?: Maybe<SocialAccount>;
  starsNotCounted?: Maybe<StarsNotCounted>;
  starsReview?: Maybe<StarsReview>;
  tiersCountry?: Maybe<RankTier>;
  tiersGlobal?: Maybe<RankTier>;
  timeline?: Maybe<Array<Timeline>>;
  updatedAt: Scalars['DateTime']['output'];
  websiteUrl?: Maybe<Scalars['String']['output']>;
};


export type UserCLangsArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: Scalars['Int']['input'];
};


export type UserContributionsArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: Scalars['Int']['input'];
};


export type UserContributorsWallArgs = {
  order?: ContributorsWallOrder;
};


export type UserRankGoalArgs = {
  by?: RankOrder;
  language?: InputMaybe<Scalars['String']['input']>;
};


export type UserRepositoriesArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: Scalars['Int']['input'];
};


export type UserSLangsArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: Scalars['Int']['input'];
};


export type UserSnapshotsArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: Scalars['Int']['input'];
};


export type UserTimelineArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: Scalars['Int']['input'];
};

export type UserBasic = {
  __typename?: 'UserBasic';
  avatarUrl?: Maybe<Scalars['String']['output']>;
  c?: Maybe<Scalars['Int']['output']>;
  cLangs?: Maybe<Array<UserLanguageBasic>>;
  country?: Maybe<Scalars['String']['output']>;
  f?: Maybe<Scalars['Int']['output']>;
  followersCount?: Maybe<Scalars['Int']['output']>;
  githubId: Scalars['ID']['output'];
  location?: Maybe<Scalars['String']['output']>;
  login: Scalars['String']['output'];
  s?: Maybe<Scalars['Int']['output']>;
  sLangs?: Maybe<Array<UserLanguageBasic>>;
  starsNotCounted?: Maybe<StarsNotCounted>;
};

export const UserFetchingStatus = {
  Completed: 'COMPLETED',
  Fetching: 'FETCHING'
} as const;

export type UserFetchingStatus = typeof UserFetchingStatus[keyof typeof UserFetchingStatus];
export type UserLanguage = {
  __typename?: 'UserLanguage';
  color?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  rankCountry?: Maybe<RankCountryLanguage>;
  rankGlobal?: Maybe<RankLanguage>;
  score: Scalars['Int']['output'];
  size: Scalars['Float']['output'];
  sources?: Maybe<Array<UserLanguageSource>>;
  tiersCountry?: Maybe<RankTier>;
  tiersGlobal?: Maybe<RankTier>;
};

export type UserLanguageBasic = {
  __typename?: 'UserLanguageBasic';
  color?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  score: Scalars['Int']['output'];
  size: Scalars['Float']['output'];
  sources?: Maybe<Array<UserLanguageSource>>;
};

export type UserLanguageSource = {
  __typename?: 'UserLanguageSource';
  githubId: Scalars['String']['output'];
  linesAdded?: Maybe<Scalars['Int']['output']>;
  linesRemoved?: Maybe<Scalars['Int']['output']>;
  name: Scalars['String']['output'];
  percentage: Scalars['Float']['output'];
  prsCount?: Maybe<Scalars['Int']['output']>;
  stargazerCount: Scalars['Int']['output'];
  url?: Maybe<Scalars['String']['output']>;
  year?: Maybe<Scalars['Int']['output']>;
};

export type UserWithLanguageScore = {
  __typename?: 'UserWithLanguageScore';
  avatarUrl?: Maybe<Scalars['String']['output']>;
  country?: Maybe<Scalars['String']['output']>;
  languageScore?: Maybe<Scalars['Int']['output']>;
  location?: Maybe<Scalars['String']['output']>;
  login: Scalars['String']['output'];
};

export type AvatarByLoginQueryVariables = Exact<{
  login: Scalars['String']['input'];
}>;


export type AvatarByLoginQuery = { __typename?: 'Query', user?: { __typename?: 'User', avatarUrl?: string | null } | null, organization?: { __typename?: 'Organization', avatarUrl?: string | null } | null };

export type BadgeUserCardQueryVariables = Exact<{
  login: Scalars['String']['input'];
}>;


export type BadgeUserCardQuery = { __typename?: 'Query', user?: { __typename?: 'User', login: string, avatarUrl?: string | null, country?: string | null, s?: number | null, c?: number | null, f?: number | null, snapshots?: unknown | null, rankGlobal?: { __typename?: 'RankGlobalWithoutUser', s?: number | null, c?: number | null, f?: number | null, sM?: number | null, cM?: number | null, fM?: number | null, sProvisional?: number | null, cProvisional?: number | null, fProvisional?: number | null } | null, rankCountry?: { __typename?: 'RankCountryWithoutUser', s?: number | null, c?: number | null, f?: number | null, sM?: number | null, cM?: number | null, fM?: number | null, sProvisional?: number | null, cProvisional?: number | null, fProvisional?: number | null } | null, tiersGlobal?: { __typename?: 'RankTier', sUsers: number, cUsers: number, fUsers: number } | null, tiersCountry?: { __typename?: 'RankTier', sUsers: number, cUsers: number, fUsers: number } | null } | null };

export type BadgeRepoCardQueryVariables = Exact<{
  owner: Scalars['String']['input'];
  name: Scalars['String']['input'];
}>;


export type BadgeRepoCardQuery = { __typename?: 'Query', repo?: { __typename?: 'Repo', nameWithOwner: string, language?: string | null, stars: number, gainedThisMonth?: number | null, monthStarts?: unknown | null, history?: { __typename?: 'RepoHistory', complete: boolean, current: { __typename?: 'RepoStarPoint', date: string, stars: number } } | null, rank?: { __typename?: 'RankRepo', s?: number | null, sM?: number | null, l?: number | null, lM?: number | null, language?: string | null } | null, starsBest?: { __typename?: 'RepoStarsBest', total: number } | null, pulse?: { __typename?: 'RepoPulseFacts', lastMonth: string, countryCount: number, last12: { __typename?: 'OrgPulseTotals', activeContributors: number, newContributors: number } } | null } | null, repoRankTiers?: { __typename?: 'RepoRankTiers', repos: number } | null, repoLanguages: Array<{ __typename?: 'RepoLanguageSummary', language?: string | null, repos: number }> };

export type BadgeOrgCardQueryVariables = Exact<{
  login: Scalars['String']['input'];
}>;


export type BadgeOrgCardQuery = { __typename?: 'Query', orgRankTotal: number, organization?: { __typename?: 'Organization', login?: string | null, avatarUrl?: string | null, s?: number | null, reposCount?: number | null, rankOrg?: { __typename?: 'RankOrgWithoutOrganization', s?: number | null, sM?: number | null } | null, topRepos: Array<{ __typename?: 'Repo', nameWithOwner: string, stars: number, rank?: { __typename?: 'RankRepo', s?: number | null } | null }>, pulse?: { __typename?: 'OrgPulseFacts', lastMonth: string, countryCount: number, last12: { __typename?: 'OrgPulseTotals', activeContributors: number, newContributors: number } } | null, pulseSeries?: { __typename?: 'OrgPulseSeries', months: Array<string> } | null } | null };

export type BadgeOrgQueryVariables = Exact<{
  login: Scalars['String']['input'];
}>;


export type BadgeOrgQuery = { __typename?: 'Query', orgRankTotal: number, organization?: { __typename?: 'Organization', login?: string | null, avatarUrl?: string | null, s?: number | null, reposCount?: number | null, reposOver1k: number, rankOrg?: { __typename?: 'RankOrgWithoutOrganization', s?: number | null, sM?: number | null } | null, topRepos: Array<{ __typename?: 'Repo', nameWithOwner: string, stars: number, rank?: { __typename?: 'RankRepo', s?: number | null } | null }>, pulse?: { __typename?: 'OrgPulseFacts', lastMonth: string, countryCount: number, contributors60: number, last12: { __typename?: 'OrgPulseTotals', activeContributors: number, newContributors: number } } | null, wallPopular?: { __typename?: 'ContributorsWall', total: number, entries: Array<{ __typename?: 'ContributorsWallEntry', login: string, avatarUrl: string, tier?: number | null, level?: number | null }> } | null, wallContributions?: { __typename?: 'ContributorsWall', total: number, entries: Array<{ __typename?: 'ContributorsWallEntry', login: string, avatarUrl: string, tier?: number | null, level?: number | null }> } | null, wallNewest?: { __typename?: 'ContributorsWall', total: number, entries: Array<{ __typename?: 'ContributorsWallEntry', login: string, avatarUrl: string, tier?: number | null, level?: number | null }> } | null, pulseSeries?: { __typename?: 'OrgPulseSeries', months: Array<string>, activeLinked: Array<number>, activeAnonymous: Array<number>, newContributors: Array<number | null> } | null } | null };

export type BadgeProfileWithRanksQueryVariables = Exact<{
  login: Scalars['String']['input'];
  includeRankGlobal?: Scalars['Boolean']['input'];
  includeRankCountry?: Scalars['Boolean']['input'];
}>;


export type BadgeProfileWithRanksQuery = { __typename?: 'Query', user?: { __typename?: 'User', githubId: string, avatarUrl?: string | null, country?: string | null, f?: number | null, s?: number | null, c?: number | null, snapshots?: unknown | null, rankGlobal?: { __typename?: 'RankGlobalWithoutUser', s?: number | null, sProvisional?: number | null, sM?: number | null, c?: number | null, cProvisional?: number | null, cM?: number | null, f?: number | null, fProvisional?: number | null, fM?: number | null } | null, rankCountry?: { __typename?: 'RankCountryWithoutUser', s?: number | null, sProvisional?: number | null, sM?: number | null, c?: number | null, cProvisional?: number | null, cM?: number | null, f?: number | null, fProvisional?: number | null, fM?: number | null } | null } | null };

export type BadgeRepoQueryVariables = Exact<{
  owner: Scalars['String']['input'];
  name: Scalars['String']['input'];
}>;


export type BadgeRepoQuery = { __typename?: 'Query', repo?: { __typename?: 'Repo', githubId: string, nameWithOwner: string, language?: string | null, stars: number, gainedThisMonth?: number | null, monthStarts?: unknown | null, history?: { __typename?: 'RepoHistory', complete: boolean, points: Array<{ __typename?: 'RepoStarPoint', date: string, stars: number }>, current: { __typename?: 'RepoStarPoint', date: string, stars: number } } | null, rank?: { __typename?: 'RankRepo', s?: number | null, sM?: number | null, l?: number | null, lM?: number | null, language?: string | null, tier?: { __typename?: 'Tier', tier: number, level: number } | null } | null, rankGoal?: { __typename?: 'RankGoal', targetRank: number, scope: RankGoalScope, language?: string | null, country?: string | null, needed: number, unit: RankGoalUnit } | null, wallPopular?: { __typename?: 'ContributorsWall', total: number, entries: Array<{ __typename?: 'ContributorsWallEntry', login: string, avatarUrl: string, tier?: number | null, level?: number | null }> } | null, wallContributions?: { __typename?: 'ContributorsWall', total: number, entries: Array<{ __typename?: 'ContributorsWallEntry', login: string, avatarUrl: string, tier?: number | null, level?: number | null }> } | null, wallNewest?: { __typename?: 'ContributorsWall', total: number, entries: Array<{ __typename?: 'ContributorsWallEntry', login: string, avatarUrl: string, tier?: number | null, level?: number | null }> } | null, starsBest?: { __typename?: 'RepoStarsBest', total: number, counts: Array<{ __typename?: 'TierCount', tier: number, count: number }>, top: Array<{ __typename?: 'RepoStargazer', login?: string | null, avatarUrl?: string | null, tier: number, level: number }> } | null, siblings?: Array<{ __typename?: 'RepoSibling', share: number, repo: { __typename?: 'Repo', nameWithOwner: string } }> | null, builtBy?: { __typename?: 'RepoBuiltBy', counts: Array<{ __typename?: 'TierCount', tier: number, count: number }> } | null, pulse?: { __typename?: 'RepoPulseFacts', lastMonth: string, countryCount: number, contributors60: number, last12: { __typename?: 'OrgPulseTotals', activeContributors: number, newContributors: number } } | null, pulseSeries?: { __typename?: 'OrgPulseSeries', months: Array<string>, activeLinked: Array<number>, activeAnonymous: Array<number>, newContributors: Array<number | null> } | null } | null, repoRankTiers?: { __typename?: 'RepoRankTiers', repos: number, tiers: Array<{ __typename?: 'Tier', tier: number, level: number }> } | null, repoLanguages: Array<{ __typename?: 'RepoLanguageSummary', language?: string | null, repos: number }> };

export type BadgeTiersQueryVariables = Exact<{
  tiersName: Scalars['String']['input'];
  includeSTiers?: Scalars['Boolean']['input'];
  includeCTiers?: Scalars['Boolean']['input'];
  includeFTiers?: Scalars['Boolean']['input'];
}>;


export type BadgeTiersQuery = { __typename?: 'Query', rankTiersByName?: { __typename?: 'RankTier', sUsers: number, cUsers: number, fUsers: number, sTiers?: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }>, fTiers?: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }>, cTiers?: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }> } | null };

export type BadgeUserQueryVariables = Exact<{
  login: Scalars['String']['input'];
}>;


export type BadgeUserQuery = { __typename?: 'Query', user?: { __typename?: 'User', login: string, avatarUrl?: string | null, country?: string | null, s?: number | null, c?: number | null, f?: number | null, snapshots?: unknown | null, rankGlobal?: { __typename?: 'RankGlobalWithoutUser', s?: number | null, c?: number | null, f?: number | null, sM?: number | null, cM?: number | null, fM?: number | null, sProvisional?: number | null, cProvisional?: number | null, fProvisional?: number | null, snapshots?: unknown | null } | null, rankCountry?: { __typename?: 'RankCountryWithoutUser', s?: number | null, c?: number | null, f?: number | null, sM?: number | null, cM?: number | null, fM?: number | null, sProvisional?: number | null, cProvisional?: number | null, fProvisional?: number | null } | null, tiersGlobal?: { __typename?: 'RankTier', sUsers: number, cUsers: number, fUsers: number, sTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }>, cTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }>, fTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }> } | null, tiersCountry?: { __typename?: 'RankTier', sUsers: number, cUsers: number, fUsers: number, sTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }>, cTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }>, fTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }> } | null, goalStars?: { __typename?: 'RankGoal', targetRank: number, scope: RankGoalScope, language?: string | null, country?: string | null, needed: number, unit: RankGoalUnit } | null, goalContributions?: { __typename?: 'RankGoal', targetRank: number, scope: RankGoalScope, language?: string | null, country?: string | null, needed: number, unit: RankGoalUnit } | null, goalFollowers?: { __typename?: 'RankGoal', targetRank: number, scope: RankGoalScope, language?: string | null, country?: string | null, needed: number, unit: RankGoalUnit } | null, wallPopular?: { __typename?: 'ContributorsWall', repos?: number | null, total: number, entries: Array<{ __typename?: 'ContributorsWallEntry', login: string, avatarUrl: string, tier?: number | null, level?: number | null }> } | null, wallContributions?: { __typename?: 'ContributorsWall', total: number, entries: Array<{ __typename?: 'ContributorsWallEntry', login: string, avatarUrl: string, tier?: number | null, level?: number | null }> } | null, sLangs?: Array<{ __typename?: 'UserLanguage', name: string, rankGlobal?: { __typename?: 'RankLanguage', s?: number | null, sM?: number | null } | null, tiersGlobal?: { __typename?: 'RankTier', sUsers: number } | null }> | null } | null };

export type BadgeTierListsFragment = { __typename?: 'RankTier', sUsers: number, cUsers: number, fUsers: number, sTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }>, cTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }>, fTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }> };

export type CountryLanguageFactsQueryVariables = Exact<{
  country: Scalars['String']['input'];
  order?: InputMaybe<LanguageSummaryOrder>;
  limit?: InputMaybe<Scalars['Int']['input']>;
}>;


export type CountryLanguageFactsQuery = { __typename?: 'Query', countryLanguageSummary: Array<{ __typename?: 'CountryLanguageSummary', language: string, date: string, usersCount: number }> };

export type CountryLanguageRankingQueryVariables = Exact<{
  offset?: InputMaybe<Scalars['Int']['input']>;
  language: Scalars['String']['input'];
  country: Scalars['String']['input'];
}>;


export type CountryLanguageRankingQuery = { __typename?: 'Query', countryLanguageRankings: Array<{ __typename?: 'RankCountryLanguageWithUser', githubId: string, s?: number | null, sM?: number | null, user?: { __typename?: 'UserWithLanguageScore', login: string, avatarUrl?: string | null, location?: string | null, country?: string | null, s?: number | null } | null }> };

export type CountryLanguageSummaryQueryVariables = Exact<{
  country: Scalars['String']['input'];
  order?: InputMaybe<LanguageSummaryOrder>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
}>;


export type CountryLanguageSummaryQuery = { __typename?: 'Query', countryLanguageSummary: Array<{ __typename?: 'CountryLanguageSummary', language: string, country: string, date: string, usersCount: number, score: number, size: number, topUser?: { __typename?: 'UserBasic', login: string, avatarUrl?: string | null, country?: string | null } | null, languageData?: { __typename?: 'Language', color?: string | null } | null }> };

export type CountryQueryVariables = Exact<{ [key: string]: never; }>;


export type CountryQuery = { __typename?: 'Query', country?: Array<{ __typename?: 'Country', name: string, flag: string }> | null };

export type CountryRankingsQueryVariables = Exact<{
  order?: InputMaybe<RankOrder>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  country: Scalars['String']['input'];
}>;


export type CountryRankingsQuery = { __typename?: 'Query', countryRankings: Array<{ __typename?: 'RankCountry', githubId: string, c?: number | null, cM?: number | null, f?: number | null, fM?: number | null, s?: number | null, sM?: number | null, user?: { __typename?: 'UserBasic', login: string, avatarUrl?: string | null, location?: string | null, country?: string | null, s?: number | null, c?: number | null, f?: number | null, starsNotCounted?: { __typename?: 'StarsNotCounted', stars: number, repositories: number } | null } | null }> };

export type CountrySummaryQueryVariables = Exact<{
  order?: InputMaybe<CountrySummaryOrder>;
  date?: InputMaybe<Scalars['String']['input']>;
}>;


export type CountrySummaryQuery = { __typename?: 'Query', countrySummary: Array<{ __typename?: 'CountrySummary', country: string, usersCount: number, date: string, s: number, c: number, f: number, topUsers?: { __typename?: 'CountryTopUsers', s?: { __typename?: 'UserBasic', login: string, avatarUrl?: string | null } | null, c?: { __typename?: 'UserBasic', login: string, avatarUrl?: string | null } | null, f?: { __typename?: 'UserBasic', login: string, avatarUrl?: string | null } | null } | null, countryData: { __typename?: 'CountryBasic', code: string, name: string, flag: string } }> };

export type BadgeRankGoalFragment = { __typename?: 'RankGoal', targetRank: number, scope: RankGoalScope, language?: string | null, country?: string | null, needed: number, unit: RankGoalUnit };

export type BadgeWallFragment = { __typename?: 'ContributorsWall', total: number, entries: Array<{ __typename?: 'ContributorsWallEntry', login: string, avatarUrl: string, tier?: number | null, level?: number | null }> };

export type ContributionFieldsFragment = { __typename?: 'Contribution', year: number, prsCount?: number | null, mergedPrsCount?: number | null, linesAdded?: number | null, linesRemoved?: number | null, repository?: { __typename?: 'Repository', name?: string | null, url: string, createdAt?: string | null, pushedAt?: string | null, releasesCount?: number | null, stargazerCount: number, githubStars?: number | null, starsNotCounted?: number | null, isArchived?: boolean | null, forkCount?: number | null, languages?: Array<{ __typename?: 'LanguageEntity', name: string, color?: string | null, size: number }> | null, rank?: { __typename?: 'RankRepo', s?: number | null, tier?: { __typename?: 'Tier', tier: number, level: number } | null } | null } | null };

export type UserBaseFieldsFragment = { __typename?: 'User', githubId: string, login: string, name?: string | null, avatarUrl?: string | null, location?: string | null, country?: string | null, countryFlag?: string | null, company?: string | null, email?: string | null, f?: number | null, followingCount?: number | null, githubCreatedAt?: string | null, githubFetchedAt?: string | null, websiteUrl?: string | null, socialAccounts?: { __typename?: 'SocialAccount', totalCount: number, nodes?: Array<{ __typename?: 'SocialAccountNodeEntity', displayName?: string | null, provider: string, url: string }> | null } | null, organizations?: Array<{ __typename?: 'Organization', login?: string | null, avatarUrl?: string | null, name?: string | null }> | null };

export type UserTiersCountryFragment = { __typename?: 'User', tiersCountry?: { __typename?: 'RankTier', sUsers: number, cUsers: number, fUsers: number, sTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }>, fTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }>, cTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }> } | null };

export type UserDailyUpdatesFragment = { __typename?: 'User', dailyUpdates?: { __typename?: 'DailyUpdates', reasons: Array<DailyUpdateReason>, nextUpdateAt?: string | null, lastUpdatedAt?: string | null } | null };

export type UserFetchingStatusFragment = { __typename?: 'User', fetchingStatus?: UserFetchingStatus | null, fetchingUpdatedAt?: number | null };

export type UserTiersGlobalFragment = { __typename?: 'User', tiersGlobal?: { __typename?: 'RankTier', sUsers: number, cUsers: number, fUsers: number, sTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }>, fTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }>, cTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }> } | null };

export type UserSeoFragment = { __typename?: 'User', s?: number | null, c?: number | null, f?: number | null, repositoriesCount?: number | null, contributedRepoCount?: number | null, rankGlobal?: { __typename?: 'RankGlobalWithoutUser', s?: number | null, sProvisional?: number | null, c?: number | null, cProvisional?: number | null } | null };

export type PulseSeriesFieldsFragment = { __typename?: 'OrgPulseSeries', months: Array<string>, labels: Array<string>, snapshot: Array<Array<number>>, added: Array<Array<number>>, deleted: Array<Array<number>>, largestChange: Array<number>, largestChangeShare: Array<number>, crossLines: Array<number>, commits: Array<number>, pullRequests: Array<number>, activeLinked: Array<number>, activeAnonymous: Array<number>, newContributors: Array<number | null> };

export type PulseContributorFieldsFragment = { __typename?: 'OrgPulseContributor', githubId?: string | null, login: string, hasProfile: boolean, avatarUrl: string, linesAdded: number, linesDeleted: number, commits: number, pullRequests: number, activeMonths: number, topLabels: Array<string> };

export type PulseContributorPageFieldsFragment = { __typename?: 'OrgPulseContributorPage', total: number, unlinkedAuthors: number, labels: Array<string>, items: Array<{ __typename?: 'OrgPulseContributor', githubId?: string | null, login: string, hasProfile: boolean, avatarUrl: string, linesAdded: number, linesDeleted: number, commits: number, pullRequests: number, activeMonths: number, topLabels: Array<string> }> };

export type PulseLabelLinesFieldsFragment = { __typename?: 'OrgPulseLabelLines', label: string, lines: number, share: number };

export type PulseTotalsFieldsFragment = { __typename?: 'OrgPulseTotals', added: number, deleted: number, net: number, commits: number, pullRequests: number, activeContributors: number, newContributors: number };

export type PulseCountryFieldsFragment = { __typename?: 'OrgPulseCountry', group: OrgPulseCountryGroup, country?: string | null, flag?: string | null, contributors: number };

export type RepoRowFieldsFragment = { __typename?: 'Repo', githubId: string, owner: string, name: string, nameWithOwner: string, ownerAvatarUrl?: string | null, description?: string | null, language?: string | null, stars: number, gainedThisMonth?: number | null, starsCheck?: { __typename?: 'RepoStarsCheck', notCounted: number, githubStars: number } | null };

export type RepositoryLanguageFieldsFragment = { __typename?: 'LanguageEntity', name: string, color?: string | null, size: number };

export type RepositoryFieldsFragment = { __typename?: 'Repository', name?: string | null, url: string, createdAt?: string | null, pushedAt?: string | null, releasesCount?: number | null, stargazerCount: number, githubStars?: number | null, starsNotCounted?: number | null, isArchived?: boolean | null, forkCount?: number | null, languages?: Array<{ __typename?: 'LanguageEntity', name: string, color?: string | null, size: number }> | null, rank?: { __typename?: 'RankRepo', s?: number | null, tier?: { __typename?: 'Tier', tier: number, level: number } | null } | null };

export type TierFieldsFragment = { __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number };

export type GlobalRankByLoginQueryVariables = Exact<{
  login: Scalars['String']['input'];
}>;


export type GlobalRankByLoginQuery = { __typename?: 'Query', globalRankByLogin?: { __typename?: 'RankGlobal', githubId: string, c?: number | null, cM?: number | null, f?: number | null, fM?: number | null, s?: number | null, sM?: number | null, user?: { __typename?: 'UserBasic', login: string, avatarUrl?: string | null, s?: number | null, c?: number | null, f?: number | null, location?: string | null, country?: string | null } | null } | null };

export type GlobalRankingsQueryVariables = Exact<{
  order?: InputMaybe<RankOrder>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
}>;


export type GlobalRankingsQuery = { __typename?: 'Query', globalRankings: Array<{ __typename?: 'RankGlobal', githubId: string, c?: number | null, cM?: number | null, f?: number | null, fM?: number | null, s?: number | null, sM?: number | null, user?: { __typename?: 'UserBasic', login: string, avatarUrl?: string | null, location?: string | null, country?: string | null, s?: number | null, c?: number | null, f?: number | null, starsNotCounted?: { __typename?: 'StarsNotCounted', stars: number, repositories: number } | null } | null }> };

export type InsightsQueryVariables = Exact<{
  skip: Scalars['Int']['input'];
  limit: Scalars['Int']['input'];
}>;


export type InsightsQuery = { __typename?: 'Query', insights: Array<{ __typename?: 'InsightPost', id: string, category: InsightCategory, createdAt: string, socialPosts?: unknown | null, segments: Array<{ __typename?: 'Segment', type: SegmentType, text?: string | null, entityKey?: string | null, display?: string | null }>, entities?: { __typename?: 'Entities', mentions?: unknown | null, links?: unknown | null } | null, replies: Array<{ __typename?: 'InsightReply', createdAt: string, socialPosts?: unknown | null, segments: Array<{ __typename?: 'Segment', type: SegmentType, text?: string | null, entityKey?: string | null, display?: string | null }>, entities?: { __typename?: 'Entities', mentions?: unknown | null, links?: unknown | null } | null }> }> };

export type InsightQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type InsightQuery = { __typename?: 'Query', insight?: { __typename?: 'InsightPost', id: string, category: InsightCategory, createdAt: string, socialPosts?: unknown | null, segments: Array<{ __typename?: 'Segment', type: SegmentType, text?: string | null, entityKey?: string | null, display?: string | null }>, entities?: { __typename?: 'Entities', mentions?: unknown | null, links?: unknown | null } | null, replies: Array<{ __typename?: 'InsightReply', createdAt: string, socialPosts?: unknown | null, segments: Array<{ __typename?: 'Segment', type: SegmentType, text?: string | null, entityKey?: string | null, display?: string | null }>, entities?: { __typename?: 'Entities', mentions?: unknown | null, links?: unknown | null } | null }> } | null };

export type LanguageFactsQueryVariables = Exact<{
  order?: InputMaybe<LanguageSummaryOrder>;
  limit?: InputMaybe<Scalars['Int']['input']>;
}>;


export type LanguageFactsQuery = { __typename?: 'Query', languageSummary: Array<{ __typename?: 'LanguageSummary', language: string, date: string, usersCount: number }> };

export type LanguageRankingQueryVariables = Exact<{
  offset?: InputMaybe<Scalars['Int']['input']>;
  language: Scalars['String']['input'];
}>;


export type LanguageRankingQuery = { __typename?: 'Query', languageRankings: Array<{ __typename?: 'RankLanguageWithUser', githubId: string, s?: number | null, sM?: number | null, user?: { __typename?: 'UserWithLanguageScore', login: string, avatarUrl?: string | null, location?: string | null, country?: string | null, s?: number | null } | null }> };

export type LanguageSummaryQueryVariables = Exact<{
  order?: InputMaybe<LanguageSummaryOrder>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
}>;


export type LanguageSummaryQuery = { __typename?: 'Query', languageSummary: Array<{ __typename?: 'LanguageSummary', language: string, date: string, usersCount: number, score: number, size: number, topUser?: { __typename?: 'UserBasic', login: string, avatarUrl?: string | null, country?: string | null } | null, languageData?: { __typename?: 'Language', color?: string | null } | null }> };

export type OrgIdByLoginQueryVariables = Exact<{
  login: Scalars['String']['input'];
}>;


export type OrgIdByLoginQuery = { __typename?: 'Query', organization?: { __typename?: 'Organization', githubId: string } | null };

export type OrgPulseContributorsQueryVariables = Exact<{
  login: Scalars['String']['input'];
  period: OrgPulsePeriod;
  sortBy: OrgPulseContributorSort;
  label?: InputMaybe<Scalars['String']['input']>;
  first: Scalars['Int']['input'];
  offset: Scalars['Int']['input'];
}>;


export type OrgPulseContributorsQuery = { __typename?: 'Query', organization?: { __typename?: 'Organization', pulseContributors?: { __typename?: 'OrgPulseContributorPage', total: number, unlinkedAuthors: number, labels: Array<string>, items: Array<{ __typename?: 'OrgPulseContributor', githubId?: string | null, login: string, hasProfile: boolean, avatarUrl: string, linesAdded: number, linesDeleted: number, commits: number, pullRequests: number, activeMonths: number, topLabels: Array<string> }> } | null } | null };

export type OrgPulseSeriesQueryVariables = Exact<{
  login: Scalars['String']['input'];
  groupBy: OrgActivityGroupBy;
}>;


export type OrgPulseSeriesQuery = { __typename?: 'Query', organization?: { __typename?: 'Organization', pulseSeries?: { __typename?: 'OrgPulseSeries', months: Array<string>, labels: Array<string>, snapshot: Array<Array<number>>, added: Array<Array<number>>, deleted: Array<Array<number>>, largestChange: Array<number>, largestChangeShare: Array<number>, crossLines: Array<number>, commits: Array<number>, pullRequests: Array<number>, activeLinked: Array<number>, activeAnonymous: Array<number>, newContributors: Array<number | null> } | null } | null };

export type OrgRankingsQueryVariables = Exact<{
  offset?: InputMaybe<Scalars['Int']['input']>;
}>;


export type OrgRankingsQuery = { __typename?: 'Query', orgRankings: Array<{ __typename?: 'RankOrg', githubId: string, s?: number | null, sM?: number | null, organization?: { __typename?: 'OrganizationBasic', login?: string | null, name?: string | null, avatarUrl?: string | null, location?: string | null, country?: string | null, isVerified?: boolean | null, s?: number | null, starsNotCounted?: { __typename?: 'StarsNotCounted', stars: number, repositories: number } | null } | null }> };

export type OrgSitemapPartsQueryVariables = Exact<{ [key: string]: never; }>;


export type OrgSitemapPartsQuery = { __typename?: 'Query', orgSitemapParts: number };

export type OrgsForSitemapQueryVariables = Exact<{
  part: Scalars['Int']['input'];
}>;


export type OrgsForSitemapQuery = { __typename?: 'Query', orgsForSitemap: Array<string> };

export type PackageRankingsQueryVariables = Exact<{
  registry: PackageRegistry;
  by: PackageRankingType;
  offset?: InputMaybe<Scalars['Int']['input']>;
}>;


export type PackageRankingsQuery = { __typename?: 'Query', packageRankings?: Array<{ __typename?: 'PackageRankRow', rank: number, previousRank?: number | null, value: number, change?: number | null, name: string, displayName?: string | null, description?: string | null, repositoryName?: string | null, ownerAvatarUrl?: string | null, repo?: { __typename?: 'Repo', nameWithOwner: string } | null }> | null };

export type PackageRankingFactsQueryVariables = Exact<{
  registry: PackageRegistry;
}>;


export type PackageRankingFactsQuery = { __typename?: 'Query', packageRankingFacts?: { __typename?: 'PackageRankingFacts', ranked: number, dependentsReadAt?: string | null, nextDependentsReadAt?: string | null, downloadsMonth?: string | null, downloadsNextAt?: string | null, ranksAt?: string | null } | null };

export type PackageSitemapPartsQueryVariables = Exact<{
  registry: PackageRegistry;
}>;


export type PackageSitemapPartsQuery = { __typename?: 'Query', packageSitemapParts?: number | null };

export type PackagesForSitemapQueryVariables = Exact<{
  registry: PackageRegistry;
  part: Scalars['Int']['input'];
}>;


export type PackagesForSitemapQuery = { __typename?: 'Query', packagesForSitemap?: Array<string> | null };

export type RepoTabSitemapPartsQueryVariables = Exact<{
  tab: RepoSitemapTab;
}>;


export type RepoTabSitemapPartsQuery = { __typename?: 'Query', repoTabSitemapParts?: number | null };

export type RepoTabsForSitemapQueryVariables = Exact<{
  tab: RepoSitemapTab;
  part: Scalars['Int']['input'];
}>;


export type RepoTabsForSitemapQuery = { __typename?: 'Query', repoTabsForSitemap?: Array<string> | null };

export type PageOrgQueryVariables = Exact<{
  login: Scalars['String']['input'];
}>;


export type PageOrgQuery = { __typename?: 'Query', organization?: { __typename?: 'Organization', login?: string | null, name?: string | null, githubId: string, avatarUrl?: string | null, email?: string | null, location?: string | null, countryFlag?: string | null, twitterUsername?: string | null, websiteUrl?: string | null, isVerified?: boolean | null, githubCreatedAt?: string | null, githubUpdatedAt?: string | null, s?: number | null, reposCount?: number | null, usersCount?: number | null, updatedAt: string, hasActivity: boolean, rankOrg?: { __typename?: 'RankOrgWithoutOrganization', s?: number | null, sM?: number | null } | null, starsNotCounted?: { __typename?: 'StarsNotCounted', stars: number, repositories: number } | null, topRepos: Array<{ __typename?: 'Repo', githubId: string, owner: string, name: string, nameWithOwner: string, ownerAvatarUrl?: string | null, description?: string | null, language?: string | null, stars: number, gainedThisMonth?: number | null, rank?: { __typename?: 'RankRepo', s?: number | null, tier?: { __typename?: 'Tier', tier: number, level: number } | null } | null, starsCheck?: { __typename?: 'RepoStarsCheck', notCounted: number, githubStars: number } | null }>, pulse?: { __typename?: 'OrgPulseFacts', lastMonth: string, unlinkedAuthors12: number, scopeNote: string, computedAt: string, snapshot: Array<{ __typename?: 'OrgPulseLabelLines', label: string, lines: number, share: number }>, last12: { __typename?: 'OrgPulseTotals', added: number, deleted: number, net: number, commits: number, pullRequests: number, activeContributors: number, newContributors: number }, topContributors: Array<{ __typename?: 'OrgPulseContributor', githubId?: string | null, login: string, hasProfile: boolean, avatarUrl: string, linesAdded: number, linesDeleted: number, commits: number, pullRequests: number, activeMonths: number, topLabels: Array<string> }>, countries: Array<{ __typename?: 'OrgPulseCountry', group: OrgPulseCountryGroup, country?: string | null, flag?: string | null, contributors: number }>, sharedContributorOrgs: Array<{ __typename?: 'OrgPulseSharedOrg', login: string, sharedContributors: number, share: number, organization?: { __typename?: 'Organization', login?: string | null, name?: string | null, avatarUrl?: string | null } | null }> } | null } | null };

export type PageProfileLanguagesQueryVariables = Exact<{
  login: Scalars['String']['input'];
  isGlobalContext?: Scalars['Boolean']['input'];
}>;


export type PageProfileLanguagesQuery = { __typename?: 'Query', user?: { __typename?: 'User', firstSeenAt?: string | null, githubId: string, login: string, name?: string | null, avatarUrl?: string | null, location?: string | null, country?: string | null, countryFlag?: string | null, company?: string | null, email?: string | null, f?: number | null, followingCount?: number | null, githubCreatedAt?: string | null, githubFetchedAt?: string | null, websiteUrl?: string | null, fetchingStatus?: UserFetchingStatus | null, fetchingUpdatedAt?: number | null, s?: number | null, c?: number | null, repositoriesCount?: number | null, contributedRepoCount?: number | null, sLangs?: Array<{ __typename?: 'UserLanguage', name: string, color?: string | null, size: number, score: number, rankGlobal?: { __typename?: 'RankLanguage', s?: number | null, sM?: number | null } | null, tiersGlobal?: { __typename?: 'RankTier', sUsers: number, sTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }> } | null, rankCountry?: { __typename?: 'RankCountryLanguage', s?: number | null, sM?: number | null } | null, tiersCountry?: { __typename?: 'RankTier', sUsers: number, sTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }> } | null }> | null, socialAccounts?: { __typename?: 'SocialAccount', totalCount: number, nodes?: Array<{ __typename?: 'SocialAccountNodeEntity', displayName?: string | null, provider: string, url: string }> | null } | null, organizations?: Array<{ __typename?: 'Organization', login?: string | null, avatarUrl?: string | null, name?: string | null }> | null, dailyUpdates?: { __typename?: 'DailyUpdates', reasons: Array<DailyUpdateReason>, nextUpdateAt?: string | null, lastUpdatedAt?: string | null } | null, rankGlobal?: { __typename?: 'RankGlobalWithoutUser', s?: number | null, sProvisional?: number | null, c?: number | null, cProvisional?: number | null } | null } | null };

export type PageProfileOverviewQueryVariables = Exact<{
  login: Scalars['String']['input'];
  isGlobalContext?: Scalars['Boolean']['input'];
}>;


export type PageProfileOverviewQuery = { __typename?: 'Query', user?: { __typename?: 'User', firstSeenAt?: string | null, snapshots?: unknown | null, githubId: string, login: string, name?: string | null, avatarUrl?: string | null, location?: string | null, country?: string | null, countryFlag?: string | null, company?: string | null, email?: string | null, f?: number | null, followingCount?: number | null, githubCreatedAt?: string | null, githubFetchedAt?: string | null, websiteUrl?: string | null, fetchingStatus?: UserFetchingStatus | null, fetchingUpdatedAt?: number | null, s?: number | null, c?: number | null, repositoriesCount?: number | null, contributedRepoCount?: number | null, starsNotCounted?: { __typename?: 'StarsNotCounted', stars: number, repositories: number } | null, rankGlobal?: { __typename?: 'RankGlobalWithoutUser', s?: number | null, sProvisional?: number | null, sM?: number | null, c?: number | null, cProvisional?: number | null, cM?: number | null, f?: number | null, fProvisional?: number | null, fM?: number | null, snapshots?: unknown | null } | null, rankCountry?: { __typename?: 'RankCountryWithoutUser', s?: number | null, sProvisional?: number | null, sM?: number | null, c?: number | null, cProvisional?: number | null, cM?: number | null, f?: number | null, fProvisional?: number | null, fM?: number | null, snapshots?: unknown | null } | null, sLangs?: Array<{ __typename?: 'UserLanguage', name: string, color?: string | null, size: number, score: number, sources?: Array<{ __typename?: 'UserLanguageSource', name: string, stargazerCount: number, percentage: number, year?: number | null }> | null }> | null, cLangs?: Array<{ __typename?: 'UserLanguage', name: string, color?: string | null, size: number, sources?: Array<{ __typename?: 'UserLanguageSource', name: string, stargazerCount: number, percentage: number, year?: number | null, linesAdded?: number | null, linesRemoved?: number | null, prsCount?: number | null, url?: string | null }> | null }> | null, starsReview?: { __typename?: 'StarsReview', status: StarsReviewStatus, stars: number, repositories: number, reportable: boolean } | null, repositories?: Array<{ __typename?: 'Repository', name?: string | null, url: string, createdAt?: string | null, pushedAt?: string | null, releasesCount?: number | null, stargazerCount: number, githubStars?: number | null, starsNotCounted?: number | null, isArchived?: boolean | null, forkCount?: number | null, languages?: Array<{ __typename?: 'LanguageEntity', name: string, color?: string | null, size: number }> | null, rank?: { __typename?: 'RankRepo', s?: number | null, tier?: { __typename?: 'Tier', tier: number, level: number } | null } | null }> | null, contributions?: Array<{ __typename?: 'Contribution', year: number, prsCount?: number | null, mergedPrsCount?: number | null, linesAdded?: number | null, linesRemoved?: number | null, repository?: { __typename?: 'Repository', name?: string | null, url: string, createdAt?: string | null, pushedAt?: string | null, releasesCount?: number | null, stargazerCount: number, githubStars?: number | null, starsNotCounted?: number | null, isArchived?: boolean | null, forkCount?: number | null, languages?: Array<{ __typename?: 'LanguageEntity', name: string, color?: string | null, size: number }> | null, rank?: { __typename?: 'RankRepo', s?: number | null, tier?: { __typename?: 'Tier', tier: number, level: number } | null } | null } | null }> | null, timeline?: Array<{ __typename?: 'Timeline', changes: unknown, createdAt: string }> | null, socialAccounts?: { __typename?: 'SocialAccount', totalCount: number, nodes?: Array<{ __typename?: 'SocialAccountNodeEntity', displayName?: string | null, provider: string, url: string }> | null } | null, organizations?: Array<{ __typename?: 'Organization', login?: string | null, avatarUrl?: string | null, name?: string | null }> | null, dailyUpdates?: { __typename?: 'DailyUpdates', reasons: Array<DailyUpdateReason>, nextUpdateAt?: string | null, lastUpdatedAt?: string | null } | null, tiersGlobal?: { __typename?: 'RankTier', sUsers: number, cUsers: number, fUsers: number, sTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }>, fTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }>, cTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }> } | null, tiersCountry?: { __typename?: 'RankTier', sUsers: number, cUsers: number, fUsers: number, sTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }>, fTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }>, cTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }> } | null } | null };

export type PageProfileRanksQueryVariables = Exact<{
  login: Scalars['String']['input'];
  isGlobalContext?: Scalars['Boolean']['input'];
}>;


export type PageProfileRanksQuery = { __typename?: 'Query', user?: { __typename?: 'User', githubId: string, login: string, name?: string | null, avatarUrl?: string | null, location?: string | null, country?: string | null, countryFlag?: string | null, company?: string | null, email?: string | null, f?: number | null, followingCount?: number | null, githubCreatedAt?: string | null, githubFetchedAt?: string | null, websiteUrl?: string | null, fetchingStatus?: UserFetchingStatus | null, fetchingUpdatedAt?: number | null, s?: number | null, c?: number | null, repositoriesCount?: number | null, contributedRepoCount?: number | null, starsNotCounted?: { __typename?: 'StarsNotCounted', stars: number, repositories: number } | null, rankGlobal?: { __typename?: 'RankGlobalWithoutUser', s?: number | null, sProvisional?: number | null, sM?: number | null, c?: number | null, cProvisional?: number | null, cM?: number | null, f?: number | null, fProvisional?: number | null, fM?: number | null } | null, rankCountry?: { __typename?: 'RankCountryWithoutUser', s?: number | null, sProvisional?: number | null, sM?: number | null, c?: number | null, cProvisional?: number | null, cM?: number | null, f?: number | null, fProvisional?: number | null, fM?: number | null } | null, socialAccounts?: { __typename?: 'SocialAccount', totalCount: number, nodes?: Array<{ __typename?: 'SocialAccountNodeEntity', displayName?: string | null, provider: string, url: string }> | null } | null, organizations?: Array<{ __typename?: 'Organization', login?: string | null, avatarUrl?: string | null, name?: string | null }> | null, dailyUpdates?: { __typename?: 'DailyUpdates', reasons: Array<DailyUpdateReason>, nextUpdateAt?: string | null, lastUpdatedAt?: string | null } | null, tiersGlobal?: { __typename?: 'RankTier', sUsers: number, cUsers: number, fUsers: number, sTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }>, fTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }>, cTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }> } | null, tiersCountry?: { __typename?: 'RankTier', sUsers: number, cUsers: number, fUsers: number, sTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }>, fTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }>, cTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }> } | null } | null };

export type PageProfileRepositoriesQueryVariables = Exact<{
  login: Scalars['String']['input'];
}>;


export type PageProfileRepositoriesQuery = { __typename?: 'Query', user?: { __typename?: 'User', repositoriesCount?: number | null, githubId: string, login: string, name?: string | null, avatarUrl?: string | null, location?: string | null, country?: string | null, countryFlag?: string | null, company?: string | null, email?: string | null, f?: number | null, followingCount?: number | null, githubCreatedAt?: string | null, githubFetchedAt?: string | null, websiteUrl?: string | null, fetchingStatus?: UserFetchingStatus | null, fetchingUpdatedAt?: number | null, s?: number | null, c?: number | null, contributedRepoCount?: number | null, repositories?: Array<{ __typename?: 'Repository', name?: string | null, url: string, createdAt?: string | null, pushedAt?: string | null, releasesCount?: number | null, stargazerCount: number, githubStars?: number | null, starsNotCounted?: number | null, isArchived?: boolean | null, forkCount?: number | null, languages?: Array<{ __typename?: 'LanguageEntity', name: string, color?: string | null, size: number }> | null, rank?: { __typename?: 'RankRepo', s?: number | null, tier?: { __typename?: 'Tier', tier: number, level: number } | null } | null }> | null, contributions?: Array<{ __typename?: 'Contribution', year: number, prsCount?: number | null, mergedPrsCount?: number | null, linesAdded?: number | null, linesRemoved?: number | null, repository?: { __typename?: 'Repository', name?: string | null, url: string, createdAt?: string | null, pushedAt?: string | null, releasesCount?: number | null, stargazerCount: number, githubStars?: number | null, starsNotCounted?: number | null, isArchived?: boolean | null, forkCount?: number | null, languages?: Array<{ __typename?: 'LanguageEntity', name: string, color?: string | null, size: number }> | null, rank?: { __typename?: 'RankRepo', s?: number | null, tier?: { __typename?: 'Tier', tier: number, level: number } | null } | null } | null }> | null, socialAccounts?: { __typename?: 'SocialAccount', totalCount: number, nodes?: Array<{ __typename?: 'SocialAccountNodeEntity', displayName?: string | null, provider: string, url: string }> | null } | null, organizations?: Array<{ __typename?: 'Organization', login?: string | null, avatarUrl?: string | null, name?: string | null }> | null, dailyUpdates?: { __typename?: 'DailyUpdates', reasons: Array<DailyUpdateReason>, nextUpdateAt?: string | null, lastUpdatedAt?: string | null } | null, rankGlobal?: { __typename?: 'RankGlobalWithoutUser', s?: number | null, sProvisional?: number | null, c?: number | null, cProvisional?: number | null } | null } | null };

export type PageRepoQueryVariables = Exact<{
  owner: Scalars['String']['input'];
  name: Scalars['String']['input'];
}>;


export type PageRepoQuery = { __typename?: 'Query', repo?: { __typename?: 'Repo', isArchived?: boolean | null, isInOrganization?: boolean | null, createdAt?: string | null, renamedTo?: string | null, burstMonths?: Array<string> | null, githubId: string, owner: string, name: string, nameWithOwner: string, ownerAvatarUrl?: string | null, description?: string | null, language?: string | null, stars: number, gainedThisMonth?: number | null, dailyUpdates?: { __typename?: 'DailyUpdates', reasons: Array<DailyUpdateReason>, nextUpdateAt?: string | null, lastUpdatedAt?: string | null } | null, rank?: { __typename?: 'RankRepo', language?: string | null, s?: number | null, sM?: number | null, l?: number | null, lM?: number | null, tier?: { __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number } | null, languageTier?: { __typename?: 'Tier', tier: number, level: number } | null } | null, history?: { __typename?: 'RepoHistory', complete: boolean, readAt: string, points: Array<{ __typename?: 'RepoStarPoint', date: string, stars: number }>, current: { __typename?: 'RepoStarPoint', date: string, stars: number } } | null, pull?: { __typename?: 'RepoPull', status: string, requestedAt: string, finishedAt?: string | null } | null, siblings?: Array<{ __typename?: 'RepoSibling', shared: number, share: number, repo: { __typename?: 'Repo', githubId: string, owner: string, name: string, nameWithOwner: string, ownerAvatarUrl?: string | null, description?: string | null, language?: string | null, stars: number, gainedThisMonth?: number | null, starsCheck?: { __typename?: 'RepoStarsCheck', notCounted: number, githubStars: number } | null } }> | null, builtBy?: { __typename?: 'RepoBuiltBy', accounts: number, counts: Array<{ __typename?: 'TierCount', tier: number, count: number }>, top: Array<{ __typename?: 'RepoBuilder', login?: string | null, avatarUrl?: string | null, tier: number, level: number }> } | null, starsBest?: { __typename?: 'RepoStarsBest', total: number, legendRatio?: number | null, counts: Array<{ __typename?: 'TierCount', tier: number, count: number }>, top: Array<{ __typename?: 'RepoStargazer', login?: string | null, avatarUrl?: string | null, tier: number, level: number }> } | null, starsCheck?: { __typename?: 'RepoStarsCheck', notCounted: number, githubStars: number } | null } | null };

export type ProfileContributionsQueryVariables = Exact<{
  login: Scalars['String']['input'];
  offset?: InputMaybe<Scalars['Int']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
}>;


export type ProfileContributionsQuery = { __typename?: 'Query', user?: { __typename?: 'User', contributions?: Array<{ __typename?: 'Contribution', year: number, prsCount?: number | null, mergedPrsCount?: number | null, linesAdded?: number | null, linesRemoved?: number | null, repository?: { __typename?: 'Repository', name?: string | null, url: string, createdAt?: string | null, pushedAt?: string | null, releasesCount?: number | null, stargazerCount: number, githubStars?: number | null, starsNotCounted?: number | null, isArchived?: boolean | null, forkCount?: number | null, languages?: Array<{ __typename?: 'LanguageEntity', name: string, color?: string | null, size: number }> | null, rank?: { __typename?: 'RankRepo', s?: number | null, tier?: { __typename?: 'Tier', tier: number, level: number } | null } | null } | null }> | null } | null };

export type ProfileFetchingStatusQueryVariables = Exact<{
  login: Scalars['String']['input'];
}>;


export type ProfileFetchingStatusQuery = { __typename?: 'Query', user?: { __typename?: 'User', login: string, fetchingStatus?: UserFetchingStatus | null, fetchingUpdatedAt?: number | null } | null };

export type ProfileIdByLoginQueryVariables = Exact<{
  login: Scalars['String']['input'];
}>;


export type ProfileIdByLoginQuery = { __typename?: 'Query', globalRankByLogin?: { __typename?: 'RankGlobal', githubId: string, s?: number | null, sProvisional?: number | null, c?: number | null, cProvisional?: number | null, f?: number | null, fProvisional?: number | null, user?: { __typename?: 'UserBasic', login: string, s?: number | null, c?: number | null, f?: number | null, country?: string | null } | null } | null, countryRankByLogin?: { __typename?: 'RankCountry', s?: number | null, sProvisional?: number | null, c?: number | null, cProvisional?: number | null, f?: number | null, fProvisional?: number | null } | null };

export type ProfileRepositoriesQueryVariables = Exact<{
  login: Scalars['String']['input'];
  offset?: InputMaybe<Scalars['Int']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
}>;


export type ProfileRepositoriesQuery = { __typename?: 'Query', user?: { __typename?: 'User', repositoriesCount?: number | null, repositories?: Array<{ __typename?: 'Repository', name?: string | null, url: string, createdAt?: string | null, pushedAt?: string | null, releasesCount?: number | null, stargazerCount: number, githubStars?: number | null, starsNotCounted?: number | null, isArchived?: boolean | null, forkCount?: number | null, languages?: Array<{ __typename?: 'LanguageEntity', name: string, color?: string | null, size: number }> | null, rank?: { __typename?: 'RankRepo', s?: number | null, tier?: { __typename?: 'Tier', tier: number, level: number } | null } | null }> | null } | null };

export type ProfileShareCardQueryVariables = Exact<{
  login: Scalars['String']['input'];
}>;


export type ProfileShareCardQuery = { __typename?: 'Query', user?: { __typename?: 'User', login: string, avatarUrl?: string | null, country?: string | null, s?: number | null, c?: number | null, f?: number | null, starsReview?: { __typename?: 'StarsReview', status: StarsReviewStatus } | null, rankGlobal?: { __typename?: 'RankGlobalWithoutUser', s?: number | null, c?: number | null, f?: number | null, sProvisional?: number | null, cProvisional?: number | null, fProvisional?: number | null } | null, rankCountry?: { __typename?: 'RankCountryWithoutUser', s?: number | null, c?: number | null, f?: number | null, sProvisional?: number | null, cProvisional?: number | null, fProvisional?: number | null } | null, tiersGlobal?: { __typename?: 'RankTier', sUsers: number, cUsers: number, fUsers: number, sTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }>, cTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }>, fTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }> } | null, tiersCountry?: { __typename?: 'RankTier', sUsers: number, cUsers: number, fUsers: number, sTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }>, cTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }>, fTiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }> } | null, sLangs?: Array<{ __typename?: 'UserLanguage', name: string, rankGlobal?: { __typename?: 'RankLanguage', s?: number | null } | null, rankCountry?: { __typename?: 'RankCountryLanguage', s?: number | null } | null, tiersGlobal?: { __typename?: 'RankTier', sUsers: number } | null, tiersCountry?: { __typename?: 'RankTier', sUsers: number } | null }> | null } | null };

export type ProfilesForSitemapQueryVariables = Exact<{ [key: string]: never; }>;


export type ProfilesForSitemapQuery = { __typename?: 'Query', profilesForSitemap: Array<{ __typename?: 'ProfileForSitemap', login: string, s?: number | null, c?: number | null, f?: number | null }> };

export type RepoLanguagesQueryVariables = Exact<{ [key: string]: never; }>;


export type RepoLanguagesQuery = { __typename?: 'Query', repoLanguages: Array<{ __typename?: 'RepoLanguageSummary', language?: string | null, repos: number, stars: number, topRepo?: { __typename?: 'Repo', githubId: string, owner: string, name: string, nameWithOwner: string, ownerAvatarUrl?: string | null, description?: string | null, language?: string | null, stars: number, gainedThisMonth?: number | null, starsCheck?: { __typename?: 'RepoStarsCheck', notCounted: number, githubStars: number } | null } | null }> };

export type RepoPulseContributorsQueryVariables = Exact<{
  owner: Scalars['String']['input'];
  name: Scalars['String']['input'];
  period: OrgPulsePeriod;
  sortBy: OrgPulseContributorSort;
  label?: InputMaybe<Scalars['String']['input']>;
  first: Scalars['Int']['input'];
  offset: Scalars['Int']['input'];
}>;


export type RepoPulseContributorsQuery = { __typename?: 'Query', repo?: { __typename?: 'Repo', pulseContributors?: { __typename?: 'OrgPulseContributorPage', total: number, unlinkedAuthors: number, labels: Array<string>, items: Array<{ __typename?: 'OrgPulseContributor', githubId?: string | null, login: string, hasProfile: boolean, avatarUrl: string, linesAdded: number, linesDeleted: number, commits: number, pullRequests: number, activeMonths: number, topLabels: Array<string> }> } | null } | null };

export type RepoPulseFactsQueryVariables = Exact<{
  owner: Scalars['String']['input'];
  name: Scalars['String']['input'];
}>;


export type RepoPulseFactsQuery = { __typename?: 'Query', repo?: { __typename?: 'Repo', pulse?: { __typename?: 'RepoPulseFacts', lastMonth: string, unlinkedAuthors12: number, scopeNote: string, computedAt: string, snapshot: Array<{ __typename?: 'OrgPulseLabelLines', label: string, lines: number, share: number }>, last12: { __typename?: 'OrgPulseTotals', added: number, deleted: number, net: number, commits: number, pullRequests: number, activeContributors: number, newContributors: number }, topContributors: Array<{ __typename?: 'OrgPulseContributor', githubId?: string | null, login: string, hasProfile: boolean, avatarUrl: string, linesAdded: number, linesDeleted: number, commits: number, pullRequests: number, activeMonths: number, topLabels: Array<string> }>, countries: Array<{ __typename?: 'OrgPulseCountry', group: OrgPulseCountryGroup, country?: string | null, flag?: string | null, contributors: number }> } | null } | null };

export type RepoPulseSeriesQueryVariables = Exact<{
  owner: Scalars['String']['input'];
  name: Scalars['String']['input'];
  groupBy: OrgActivityGroupBy;
}>;


export type RepoPulseSeriesQuery = { __typename?: 'Query', repo?: { __typename?: 'Repo', pulseSeries?: { __typename?: 'OrgPulseSeries', months: Array<string>, labels: Array<string>, snapshot: Array<Array<number>>, added: Array<Array<number>>, deleted: Array<Array<number>>, largestChange: Array<number>, largestChangeShare: Array<number>, crossLines: Array<number>, commits: Array<number>, pullRequests: Array<number>, activeLinked: Array<number>, activeAnonymous: Array<number>, newContributors: Array<number | null> } | null } | null };

export type RepoRankTiersQueryVariables = Exact<{
  language?: InputMaybe<Scalars['String']['input']>;
  noLanguage?: InputMaybe<Scalars['Boolean']['input']>;
}>;


export type RepoRankTiersQuery = { __typename?: 'Query', repoRankTiers?: { __typename?: 'RepoRankTiers', repos: number, tiers: Array<{ __typename?: 'Tier', tier: number, level: number, minRank: number, maxRank: number, minValue: number }> } | null };

export type RepoRankingsQueryVariables = Exact<{
  offset?: InputMaybe<Scalars['Int']['input']>;
  language?: InputMaybe<Scalars['String']['input']>;
  noLanguage?: InputMaybe<Scalars['Boolean']['input']>;
}>;


export type RepoRankingsQuery = { __typename?: 'Query', repoRankings: Array<{ __typename?: 'RankRepo', githubId: string, s?: number | null, sM?: number | null, l?: number | null, lM?: number | null, repo?: { __typename?: 'Repo', githubId: string, owner: string, name: string, nameWithOwner: string, ownerAvatarUrl?: string | null, description?: string | null, language?: string | null, stars: number, gainedThisMonth?: number | null, starsCheck?: { __typename?: 'RepoStarsCheck', notCounted: number, githubStars: number } | null } | null }> };

export type RepoSitemapPartsQueryVariables = Exact<{ [key: string]: never; }>;


export type RepoSitemapPartsQuery = { __typename?: 'Query', repoSitemapParts: number };

export type ReposForSitemapQueryVariables = Exact<{
  part: Scalars['Int']['input'];
}>;


export type ReposForSitemapQuery = { __typename?: 'Query', reposForSitemap: Array<string> };

export type StarHistoryRepoQueryVariables = Exact<{
  owner: Scalars['String']['input'];
  name: Scalars['String']['input'];
}>;


export type StarHistoryRepoQuery = { __typename?: 'Query', repo?: { __typename?: 'Repo', nameWithOwner: string, stars: number, gainedThisMonth?: number | null, history?: { __typename?: 'RepoHistory', points: Array<{ __typename?: 'RepoStarPoint', date: string, stars: number }>, current: { __typename?: 'RepoStarPoint', date: string, stars: number } } | null } | null };

export type CountrySummaryRanksQueryVariables = Exact<{
  order?: InputMaybe<CountrySummaryOrder>;
  date?: InputMaybe<Scalars['String']['input']>;
}>;


export type CountrySummaryRanksQuery = { __typename?: 'Query', countrySummary: Array<{ __typename?: 'CountrySummary', country: string, date: string, usersCount: number, s: number, c: number, f: number }> };

export type LanguageSummaryRanksQueryVariables = Exact<{
  order?: InputMaybe<LanguageSummaryOrder>;
  date?: InputMaybe<Scalars['String']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
}>;


export type LanguageSummaryRanksQuery = { __typename?: 'Query', languageSummary: Array<{ __typename?: 'LanguageSummary', language: string, date: string, usersCount: number, score: number, size: number }> };

export type CountryLanguageSummaryRanksQueryVariables = Exact<{
  country: Scalars['String']['input'];
  order?: InputMaybe<LanguageSummaryOrder>;
  date?: InputMaybe<Scalars['String']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
}>;


export type CountryLanguageSummaryRanksQuery = { __typename?: 'Query', countryLanguageSummary: Array<{ __typename?: 'CountryLanguageSummary', language: string, date: string, usersCount: number, score: number, size: number }> };

export type TopLanguagesQueryVariables = Exact<{
  limit?: InputMaybe<Scalars['Int']['input']>;
}>;


export type TopLanguagesQuery = { __typename?: 'Query', languageSummary: Array<{ __typename?: 'LanguageSummary', language: string }> };

export const BadgeTierListsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BadgeTierLists"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"RankTier"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sUsers"}},{"kind":"Field","name":{"kind":"Name","value":"cUsers"}},{"kind":"Field","name":{"kind":"Name","value":"fUsers"}},{"kind":"Field","name":{"kind":"Name","value":"sTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"minRank"}},{"kind":"Field","name":{"kind":"Name","value":"maxRank"}},{"kind":"Field","name":{"kind":"Name","value":"minValue"}}]}},{"kind":"Field","name":{"kind":"Name","value":"cTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"minRank"}},{"kind":"Field","name":{"kind":"Name","value":"maxRank"}},{"kind":"Field","name":{"kind":"Name","value":"minValue"}}]}},{"kind":"Field","name":{"kind":"Name","value":"fTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"minRank"}},{"kind":"Field","name":{"kind":"Name","value":"maxRank"}},{"kind":"Field","name":{"kind":"Name","value":"minValue"}}]}}]}}]} as unknown as DocumentNode<BadgeTierListsFragment, unknown>;
export const BadgeRankGoalFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BadgeRankGoal"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"RankGoal"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"targetRank"}},{"kind":"Field","name":{"kind":"Name","value":"scope"}},{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"country"}},{"kind":"Field","name":{"kind":"Name","value":"needed"}},{"kind":"Field","name":{"kind":"Name","value":"unit"}}]}}]} as unknown as DocumentNode<BadgeRankGoalFragment, unknown>;
export const BadgeWallFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BadgeWall"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ContributorsWall"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"entries"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}}]} as unknown as DocumentNode<BadgeWallFragment, unknown>;
export const RepositoryLanguageFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepositoryLanguageFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"LanguageEntity"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"color"}},{"kind":"Field","name":{"kind":"Name","value":"size"}}]}}]} as unknown as DocumentNode<RepositoryLanguageFieldsFragment, unknown>;
export const RepositoryFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepositoryFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Repository"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"url"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"pushedAt"}},{"kind":"Field","name":{"kind":"Name","value":"releasesCount"}},{"kind":"Field","name":{"kind":"Name","value":"stargazerCount"}},{"kind":"Field","name":{"kind":"Name","value":"githubStars"}},{"kind":"Field","name":{"kind":"Name","value":"starsNotCounted"}},{"kind":"Field","name":{"kind":"Name","value":"isArchived"}},{"kind":"Field","name":{"kind":"Name","value":"forkCount"}},{"kind":"Field","name":{"kind":"Name","value":"languages"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"RepositoryLanguageFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"rank"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"tier"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepositoryLanguageFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"LanguageEntity"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"color"}},{"kind":"Field","name":{"kind":"Name","value":"size"}}]}}]} as unknown as DocumentNode<RepositoryFieldsFragment, unknown>;
export const ContributionFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ContributionFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Contribution"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"year"}},{"kind":"Field","name":{"kind":"Name","value":"prsCount"}},{"kind":"Field","name":{"kind":"Name","value":"mergedPrsCount"}},{"kind":"Field","name":{"kind":"Name","value":"linesAdded"}},{"kind":"Field","name":{"kind":"Name","value":"linesRemoved"}},{"kind":"Field","name":{"kind":"Name","value":"repository"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"RepositoryFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepositoryLanguageFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"LanguageEntity"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"color"}},{"kind":"Field","name":{"kind":"Name","value":"size"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepositoryFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Repository"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"url"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"pushedAt"}},{"kind":"Field","name":{"kind":"Name","value":"releasesCount"}},{"kind":"Field","name":{"kind":"Name","value":"stargazerCount"}},{"kind":"Field","name":{"kind":"Name","value":"githubStars"}},{"kind":"Field","name":{"kind":"Name","value":"starsNotCounted"}},{"kind":"Field","name":{"kind":"Name","value":"isArchived"}},{"kind":"Field","name":{"kind":"Name","value":"forkCount"}},{"kind":"Field","name":{"kind":"Name","value":"languages"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"RepositoryLanguageFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"rank"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"tier"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}}]}}]} as unknown as DocumentNode<ContributionFieldsFragment, unknown>;
export const UserBaseFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"UserBaseFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"User"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"location"}},{"kind":"Field","name":{"kind":"Name","value":"country"}},{"kind":"Field","name":{"kind":"Name","value":"countryFlag"}},{"kind":"Field","name":{"kind":"Name","value":"company"}},{"kind":"Field","name":{"kind":"Name","value":"email"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"followingCount"}},{"kind":"Field","name":{"kind":"Name","value":"githubCreatedAt"}},{"kind":"Field","name":{"kind":"Name","value":"githubFetchedAt"}},{"kind":"Field","name":{"kind":"Name","value":"websiteUrl"}},{"kind":"Field","name":{"kind":"Name","value":"socialAccounts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"totalCount"}},{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"provider"}},{"kind":"Field","name":{"kind":"Name","value":"url"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"organizations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]} as unknown as DocumentNode<UserBaseFieldsFragment, unknown>;
export const TierFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"TierFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Tier"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"minRank"}},{"kind":"Field","name":{"kind":"Name","value":"maxRank"}},{"kind":"Field","name":{"kind":"Name","value":"minValue"}}]}}]} as unknown as DocumentNode<TierFieldsFragment, unknown>;
export const UserTiersCountryFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"UserTiersCountry"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"User"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tiersCountry"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sUsers"}},{"kind":"Field","name":{"kind":"Name","value":"cUsers"}},{"kind":"Field","name":{"kind":"Name","value":"fUsers"}},{"kind":"Field","name":{"kind":"Name","value":"sTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"TierFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"fTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"TierFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"cTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"TierFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"TierFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Tier"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"minRank"}},{"kind":"Field","name":{"kind":"Name","value":"maxRank"}},{"kind":"Field","name":{"kind":"Name","value":"minValue"}}]}}]} as unknown as DocumentNode<UserTiersCountryFragment, unknown>;
export const UserDailyUpdatesFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"UserDailyUpdates"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"User"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dailyUpdates"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"reasons"}},{"kind":"Field","name":{"kind":"Name","value":"nextUpdateAt"}},{"kind":"Field","name":{"kind":"Name","value":"lastUpdatedAt"}}]}}]}}]} as unknown as DocumentNode<UserDailyUpdatesFragment, unknown>;
export const UserFetchingStatusFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"UserFetchingStatus"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"User"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"fetchingStatus"}},{"kind":"Field","name":{"kind":"Name","value":"fetchingUpdatedAt"}}]}}]} as unknown as DocumentNode<UserFetchingStatusFragment, unknown>;
export const UserTiersGlobalFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"UserTiersGlobal"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"User"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tiersGlobal"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sUsers"}},{"kind":"Field","name":{"kind":"Name","value":"cUsers"}},{"kind":"Field","name":{"kind":"Name","value":"fUsers"}},{"kind":"Field","name":{"kind":"Name","value":"sTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"TierFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"fTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"TierFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"cTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"TierFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"TierFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Tier"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"minRank"}},{"kind":"Field","name":{"kind":"Name","value":"maxRank"}},{"kind":"Field","name":{"kind":"Name","value":"minValue"}}]}}]} as unknown as DocumentNode<UserTiersGlobalFragment, unknown>;
export const UserSeoFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"UserSeo"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"User"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"repositoriesCount"}},{"kind":"Field","name":{"kind":"Name","value":"contributedRepoCount"}},{"kind":"Field","name":{"kind":"Name","value":"rankGlobal"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"cProvisional"}}]}}]}}]} as unknown as DocumentNode<UserSeoFragment, unknown>;
export const PulseSeriesFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PulseSeriesFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OrgPulseSeries"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"months"}},{"kind":"Field","name":{"kind":"Name","value":"labels"}},{"kind":"Field","name":{"kind":"Name","value":"snapshot"}},{"kind":"Field","name":{"kind":"Name","value":"added"}},{"kind":"Field","name":{"kind":"Name","value":"deleted"}},{"kind":"Field","name":{"kind":"Name","value":"largestChange"}},{"kind":"Field","name":{"kind":"Name","value":"largestChangeShare"}},{"kind":"Field","name":{"kind":"Name","value":"crossLines"}},{"kind":"Field","name":{"kind":"Name","value":"commits"}},{"kind":"Field","name":{"kind":"Name","value":"pullRequests"}},{"kind":"Field","name":{"kind":"Name","value":"activeLinked"}},{"kind":"Field","name":{"kind":"Name","value":"activeAnonymous"}},{"kind":"Field","name":{"kind":"Name","value":"newContributors"}}]}}]} as unknown as DocumentNode<PulseSeriesFieldsFragment, unknown>;
export const PulseContributorFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PulseContributorFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OrgPulseContributor"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"hasProfile"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"linesAdded"}},{"kind":"Field","name":{"kind":"Name","value":"linesDeleted"}},{"kind":"Field","name":{"kind":"Name","value":"commits"}},{"kind":"Field","name":{"kind":"Name","value":"pullRequests"}},{"kind":"Field","name":{"kind":"Name","value":"activeMonths"}},{"kind":"Field","name":{"kind":"Name","value":"topLabels"}}]}}]} as unknown as DocumentNode<PulseContributorFieldsFragment, unknown>;
export const PulseContributorPageFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PulseContributorPageFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OrgPulseContributorPage"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"unlinkedAuthors"}},{"kind":"Field","name":{"kind":"Name","value":"labels"}},{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PulseContributorFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PulseContributorFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OrgPulseContributor"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"hasProfile"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"linesAdded"}},{"kind":"Field","name":{"kind":"Name","value":"linesDeleted"}},{"kind":"Field","name":{"kind":"Name","value":"commits"}},{"kind":"Field","name":{"kind":"Name","value":"pullRequests"}},{"kind":"Field","name":{"kind":"Name","value":"activeMonths"}},{"kind":"Field","name":{"kind":"Name","value":"topLabels"}}]}}]} as unknown as DocumentNode<PulseContributorPageFieldsFragment, unknown>;
export const PulseLabelLinesFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PulseLabelLinesFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OrgPulseLabelLines"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"label"}},{"kind":"Field","name":{"kind":"Name","value":"lines"}},{"kind":"Field","name":{"kind":"Name","value":"share"}}]}}]} as unknown as DocumentNode<PulseLabelLinesFieldsFragment, unknown>;
export const PulseTotalsFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PulseTotalsFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OrgPulseTotals"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"added"}},{"kind":"Field","name":{"kind":"Name","value":"deleted"}},{"kind":"Field","name":{"kind":"Name","value":"net"}},{"kind":"Field","name":{"kind":"Name","value":"commits"}},{"kind":"Field","name":{"kind":"Name","value":"pullRequests"}},{"kind":"Field","name":{"kind":"Name","value":"activeContributors"}},{"kind":"Field","name":{"kind":"Name","value":"newContributors"}}]}}]} as unknown as DocumentNode<PulseTotalsFieldsFragment, unknown>;
export const PulseCountryFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PulseCountryFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OrgPulseCountry"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"group"}},{"kind":"Field","name":{"kind":"Name","value":"country"}},{"kind":"Field","name":{"kind":"Name","value":"flag"}},{"kind":"Field","name":{"kind":"Name","value":"contributors"}}]}}]} as unknown as DocumentNode<PulseCountryFieldsFragment, unknown>;
export const RepoRowFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepoRowFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Repo"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"owner"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}},{"kind":"Field","name":{"kind":"Name","value":"ownerAvatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"starsCheck"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"notCounted"}},{"kind":"Field","name":{"kind":"Name","value":"githubStars"}}]}},{"kind":"Field","name":{"kind":"Name","value":"gainedThisMonth"}}]}}]} as unknown as DocumentNode<RepoRowFieldsFragment, unknown>;
export const AvatarByLoginDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"AvatarByLogin"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"login"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}}]}},{"kind":"Field","name":{"kind":"Name","value":"organization"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}}]}}]}}]} as unknown as DocumentNode<AvatarByLoginQuery, AvatarByLoginQueryVariables>;
export const BadgeUserCardDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"BadgeUserCard"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"login"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"country"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"snapshots"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"IntValue","value":"25"}}]},{"kind":"Field","name":{"kind":"Name","value":"rankGlobal"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}},{"kind":"Field","name":{"kind":"Name","value":"cM"}},{"kind":"Field","name":{"kind":"Name","value":"fM"}},{"kind":"Field","name":{"kind":"Name","value":"sProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"cProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"fProvisional"}}]}},{"kind":"Field","name":{"kind":"Name","value":"rankCountry"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}},{"kind":"Field","name":{"kind":"Name","value":"cM"}},{"kind":"Field","name":{"kind":"Name","value":"fM"}},{"kind":"Field","name":{"kind":"Name","value":"sProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"cProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"fProvisional"}}]}},{"kind":"Field","name":{"kind":"Name","value":"tiersGlobal"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sUsers"}},{"kind":"Field","name":{"kind":"Name","value":"cUsers"}},{"kind":"Field","name":{"kind":"Name","value":"fUsers"}}]}},{"kind":"Field","name":{"kind":"Name","value":"tiersCountry"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sUsers"}},{"kind":"Field","name":{"kind":"Name","value":"cUsers"}},{"kind":"Field","name":{"kind":"Name","value":"fUsers"}}]}}]}}]}}]} as unknown as DocumentNode<BadgeUserCardQuery, BadgeUserCardQueryVariables>;
export const BadgeRepoCardDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"BadgeRepoCard"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"owner"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"repo"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"owner"},"value":{"kind":"Variable","name":{"kind":"Name","value":"owner"}}},{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}},{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"gainedThisMonth"}},{"kind":"Field","name":{"kind":"Name","value":"monthStarts"}},{"kind":"Field","name":{"kind":"Name","value":"history"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"current"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}}]}},{"kind":"Field","name":{"kind":"Name","value":"complete"}}]}},{"kind":"Field","name":{"kind":"Name","value":"rank"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}},{"kind":"Field","name":{"kind":"Name","value":"l"}},{"kind":"Field","name":{"kind":"Name","value":"lM"}},{"kind":"Field","name":{"kind":"Name","value":"language"}}]}},{"kind":"Field","name":{"kind":"Name","value":"starsBest"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}},{"kind":"Field","name":{"kind":"Name","value":"pulse"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"lastMonth"}},{"kind":"Field","name":{"kind":"Name","value":"last12"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"activeContributors"}},{"kind":"Field","name":{"kind":"Name","value":"newContributors"}}]}},{"kind":"Field","name":{"kind":"Name","value":"countryCount"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"repoRankTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"repos"}}]}},{"kind":"Field","name":{"kind":"Name","value":"repoLanguages"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"repos"}}]}}]}}]} as unknown as DocumentNode<BadgeRepoCardQuery, BadgeRepoCardQueryVariables>;
export const BadgeOrgCardDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"BadgeOrgCard"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"login"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"organization"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"reposCount"}},{"kind":"Field","name":{"kind":"Name","value":"rankOrg"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}}]}},{"kind":"Field","name":{"kind":"Name","value":"topRepos"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"1"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"rank"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"pulse"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"lastMonth"}},{"kind":"Field","name":{"kind":"Name","value":"last12"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"activeContributors"}},{"kind":"Field","name":{"kind":"Name","value":"newContributors"}}]}},{"kind":"Field","name":{"kind":"Name","value":"countryCount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"pulseSeries"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"months"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"orgRankTotal"}}]}}]} as unknown as DocumentNode<BadgeOrgCardQuery, BadgeOrgCardQueryVariables>;
export const BadgeOrgDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"BadgeOrg"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"login"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"organization"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"reposCount"}},{"kind":"Field","name":{"kind":"Name","value":"reposOver1k"}},{"kind":"Field","name":{"kind":"Name","value":"rankOrg"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}}]}},{"kind":"Field","name":{"kind":"Name","value":"topRepos"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"3"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"rank"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"pulse"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"lastMonth"}},{"kind":"Field","name":{"kind":"Name","value":"last12"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"activeContributors"}},{"kind":"Field","name":{"kind":"Name","value":"newContributors"}}]}},{"kind":"Field","name":{"kind":"Name","value":"countryCount"}},{"kind":"Field","name":{"kind":"Name","value":"contributors60"}}]}},{"kind":"Field","alias":{"kind":"Name","value":"wallPopular"},"name":{"kind":"Name","value":"contributorsWall"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"order"},"value":{"kind":"EnumValue","value":"POPULAR"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BadgeWall"}}]}},{"kind":"Field","alias":{"kind":"Name","value":"wallContributions"},"name":{"kind":"Name","value":"contributorsWall"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"order"},"value":{"kind":"EnumValue","value":"CONTRIBUTIONS"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BadgeWall"}}]}},{"kind":"Field","alias":{"kind":"Name","value":"wallNewest"},"name":{"kind":"Name","value":"contributorsWall"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"order"},"value":{"kind":"EnumValue","value":"NEWEST"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BadgeWall"}}]}},{"kind":"Field","name":{"kind":"Name","value":"pulseSeries"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"months"}},{"kind":"Field","name":{"kind":"Name","value":"activeLinked"}},{"kind":"Field","name":{"kind":"Name","value":"activeAnonymous"}},{"kind":"Field","name":{"kind":"Name","value":"newContributors"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"orgRankTotal"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BadgeWall"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ContributorsWall"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"entries"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}}]} as unknown as DocumentNode<BadgeOrgQuery, BadgeOrgQueryVariables>;
export const BadgeProfileWithRanksDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"BadgeProfileWithRanks"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"login"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"includeRankGlobal"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}},"defaultValue":{"kind":"BooleanValue","value":true}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"includeRankCountry"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}},"defaultValue":{"kind":"BooleanValue","value":true}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"country"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"snapshots"}},{"kind":"Field","name":{"kind":"Name","value":"rankGlobal"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"includeRankGlobal"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"cProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"cM"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"fProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"fM"}}]}},{"kind":"Field","name":{"kind":"Name","value":"rankCountry"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"includeRankCountry"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"cProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"cM"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"fProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"fM"}}]}}]}}]}}]} as unknown as DocumentNode<BadgeProfileWithRanksQuery, BadgeProfileWithRanksQueryVariables>;
export const BadgeRepoDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"BadgeRepo"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"owner"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"repo"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"owner"},"value":{"kind":"Variable","name":{"kind":"Name","value":"owner"}}},{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}},{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"gainedThisMonth"}},{"kind":"Field","name":{"kind":"Name","value":"monthStarts"}},{"kind":"Field","name":{"kind":"Name","value":"history"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"points"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}}]}},{"kind":"Field","name":{"kind":"Name","value":"current"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}}]}},{"kind":"Field","name":{"kind":"Name","value":"complete"}}]}},{"kind":"Field","name":{"kind":"Name","value":"rank"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}},{"kind":"Field","name":{"kind":"Name","value":"l"}},{"kind":"Field","name":{"kind":"Name","value":"lM"}},{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"tier"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"rankGoal"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BadgeRankGoal"}}]}},{"kind":"Field","alias":{"kind":"Name","value":"wallPopular"},"name":{"kind":"Name","value":"contributorsWall"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"order"},"value":{"kind":"EnumValue","value":"POPULAR"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BadgeWall"}}]}},{"kind":"Field","alias":{"kind":"Name","value":"wallContributions"},"name":{"kind":"Name","value":"contributorsWall"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"order"},"value":{"kind":"EnumValue","value":"CONTRIBUTIONS"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BadgeWall"}}]}},{"kind":"Field","alias":{"kind":"Name","value":"wallNewest"},"name":{"kind":"Name","value":"contributorsWall"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"order"},"value":{"kind":"EnumValue","value":"NEWEST"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BadgeWall"}}]}},{"kind":"Field","name":{"kind":"Name","value":"starsBest"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"counts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"count"}}]}},{"kind":"Field","name":{"kind":"Name","value":"top"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"siblings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"share"}},{"kind":"Field","name":{"kind":"Name","value":"repo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"builtBy"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"counts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"count"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"pulse"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"lastMonth"}},{"kind":"Field","name":{"kind":"Name","value":"last12"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"activeContributors"}},{"kind":"Field","name":{"kind":"Name","value":"newContributors"}}]}},{"kind":"Field","name":{"kind":"Name","value":"countryCount"}},{"kind":"Field","name":{"kind":"Name","value":"contributors60"}}]}},{"kind":"Field","name":{"kind":"Name","value":"pulseSeries"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"months"}},{"kind":"Field","name":{"kind":"Name","value":"activeLinked"}},{"kind":"Field","name":{"kind":"Name","value":"activeAnonymous"}},{"kind":"Field","name":{"kind":"Name","value":"newContributors"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"repoRankTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"repos"}},{"kind":"Field","name":{"kind":"Name","value":"tiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"repoLanguages"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"repos"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BadgeRankGoal"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"RankGoal"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"targetRank"}},{"kind":"Field","name":{"kind":"Name","value":"scope"}},{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"country"}},{"kind":"Field","name":{"kind":"Name","value":"needed"}},{"kind":"Field","name":{"kind":"Name","value":"unit"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BadgeWall"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ContributorsWall"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"entries"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}}]} as unknown as DocumentNode<BadgeRepoQuery, BadgeRepoQueryVariables>;
export const BadgeTiersDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"BadgeTiers"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"tiersName"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"includeSTiers"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}},"defaultValue":{"kind":"BooleanValue","value":true}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"includeCTiers"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}},"defaultValue":{"kind":"BooleanValue","value":true}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"includeFTiers"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}},"defaultValue":{"kind":"BooleanValue","value":true}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"rankTiersByName"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"tiersName"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sUsers"}},{"kind":"Field","name":{"kind":"Name","value":"cUsers"}},{"kind":"Field","name":{"kind":"Name","value":"fUsers"}},{"kind":"Field","name":{"kind":"Name","value":"sTiers"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"includeSTiers"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"minRank"}},{"kind":"Field","name":{"kind":"Name","value":"maxRank"}},{"kind":"Field","name":{"kind":"Name","value":"minValue"}}]}},{"kind":"Field","name":{"kind":"Name","value":"fTiers"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"includeFTiers"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"minRank"}},{"kind":"Field","name":{"kind":"Name","value":"maxRank"}},{"kind":"Field","name":{"kind":"Name","value":"minValue"}}]}},{"kind":"Field","name":{"kind":"Name","value":"cTiers"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"includeCTiers"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"minRank"}},{"kind":"Field","name":{"kind":"Name","value":"maxRank"}},{"kind":"Field","name":{"kind":"Name","value":"minValue"}}]}}]}}]}}]} as unknown as DocumentNode<BadgeTiersQuery, BadgeTiersQueryVariables>;
export const BadgeUserDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"BadgeUser"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"login"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"country"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"snapshots"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"IntValue","value":"25"}}]},{"kind":"Field","name":{"kind":"Name","value":"rankGlobal"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}},{"kind":"Field","name":{"kind":"Name","value":"cM"}},{"kind":"Field","name":{"kind":"Name","value":"fM"}},{"kind":"Field","name":{"kind":"Name","value":"sProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"cProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"fProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"snapshots"}}]}},{"kind":"Field","name":{"kind":"Name","value":"rankCountry"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}},{"kind":"Field","name":{"kind":"Name","value":"cM"}},{"kind":"Field","name":{"kind":"Name","value":"fM"}},{"kind":"Field","name":{"kind":"Name","value":"sProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"cProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"fProvisional"}}]}},{"kind":"Field","name":{"kind":"Name","value":"tiersGlobal"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BadgeTierLists"}}]}},{"kind":"Field","name":{"kind":"Name","value":"tiersCountry"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BadgeTierLists"}}]}},{"kind":"Field","alias":{"kind":"Name","value":"goalStars"},"name":{"kind":"Name","value":"rankGoal"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"by"},"value":{"kind":"EnumValue","value":"STARS"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BadgeRankGoal"}}]}},{"kind":"Field","alias":{"kind":"Name","value":"goalContributions"},"name":{"kind":"Name","value":"rankGoal"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"by"},"value":{"kind":"EnumValue","value":"CONTRIBUTIONS"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BadgeRankGoal"}}]}},{"kind":"Field","alias":{"kind":"Name","value":"goalFollowers"},"name":{"kind":"Name","value":"rankGoal"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"by"},"value":{"kind":"EnumValue","value":"FOLLOWERS"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BadgeRankGoal"}}]}},{"kind":"Field","alias":{"kind":"Name","value":"wallPopular"},"name":{"kind":"Name","value":"contributorsWall"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"order"},"value":{"kind":"EnumValue","value":"POPULAR"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BadgeWall"}},{"kind":"Field","name":{"kind":"Name","value":"repos"}}]}},{"kind":"Field","alias":{"kind":"Name","value":"wallContributions"},"name":{"kind":"Name","value":"contributorsWall"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"order"},"value":{"kind":"EnumValue","value":"CONTRIBUTIONS"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BadgeWall"}}]}},{"kind":"Field","name":{"kind":"Name","value":"sLangs"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"IntValue","value":"10"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"rankGlobal"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}}]}},{"kind":"Field","name":{"kind":"Name","value":"tiersGlobal"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sUsers"}}]}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BadgeTierLists"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"RankTier"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sUsers"}},{"kind":"Field","name":{"kind":"Name","value":"cUsers"}},{"kind":"Field","name":{"kind":"Name","value":"fUsers"}},{"kind":"Field","name":{"kind":"Name","value":"sTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"minRank"}},{"kind":"Field","name":{"kind":"Name","value":"maxRank"}},{"kind":"Field","name":{"kind":"Name","value":"minValue"}}]}},{"kind":"Field","name":{"kind":"Name","value":"cTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"minRank"}},{"kind":"Field","name":{"kind":"Name","value":"maxRank"}},{"kind":"Field","name":{"kind":"Name","value":"minValue"}}]}},{"kind":"Field","name":{"kind":"Name","value":"fTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"minRank"}},{"kind":"Field","name":{"kind":"Name","value":"maxRank"}},{"kind":"Field","name":{"kind":"Name","value":"minValue"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BadgeRankGoal"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"RankGoal"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"targetRank"}},{"kind":"Field","name":{"kind":"Name","value":"scope"}},{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"country"}},{"kind":"Field","name":{"kind":"Name","value":"needed"}},{"kind":"Field","name":{"kind":"Name","value":"unit"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BadgeWall"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ContributorsWall"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"entries"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}}]} as unknown as DocumentNode<BadgeUserQuery, BadgeUserQueryVariables>;
export const CountryLanguageFactsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"CountryLanguageFacts"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"country"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"order"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"LanguageSummaryOrder"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}},"defaultValue":{"kind":"IntValue","value":"24"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"countryLanguageSummary"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"order"},"value":{"kind":"Variable","name":{"kind":"Name","value":"order"}}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}},{"kind":"Argument","name":{"kind":"Name","value":"country"},"value":{"kind":"Variable","name":{"kind":"Name","value":"country"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"usersCount"}}]}}]}}]} as unknown as DocumentNode<CountryLanguageFactsQuery, CountryLanguageFactsQueryVariables>;
export const CountryLanguageRankingDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"CountryLanguageRanking"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"language"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"country"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"countryLanguageRankings"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"language"},"value":{"kind":"Variable","name":{"kind":"Name","value":"language"}}},{"kind":"Argument","name":{"kind":"Name","value":"country"},"value":{"kind":"Variable","name":{"kind":"Name","value":"country"}}},{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}},{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","alias":{"kind":"Name","value":"s"},"name":{"kind":"Name","value":"languageScore"}},{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"location"}},{"kind":"Field","name":{"kind":"Name","value":"country"}}]}}]}}]}}]} as unknown as DocumentNode<CountryLanguageRankingQuery, CountryLanguageRankingQueryVariables>;
export const CountryLanguageSummaryDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"CountryLanguageSummary"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"country"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"order"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"LanguageSummaryOrder"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}},"defaultValue":{"kind":"IntValue","value":"0"}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}},"defaultValue":{"kind":"IntValue","value":"24"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"countryLanguageSummary"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"order"},"value":{"kind":"Variable","name":{"kind":"Name","value":"order"}}},{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}},{"kind":"Argument","name":{"kind":"Name","value":"country"},"value":{"kind":"Variable","name":{"kind":"Name","value":"country"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"country"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"usersCount"}},{"kind":"Field","name":{"kind":"Name","value":"score"}},{"kind":"Field","name":{"kind":"Name","value":"size"}},{"kind":"Field","name":{"kind":"Name","value":"topUser"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"country"}}]}},{"kind":"Field","name":{"kind":"Name","value":"languageData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"color"}}]}}]}}]}}]} as unknown as DocumentNode<CountryLanguageSummaryQuery, CountryLanguageSummaryQueryVariables>;
export const CountryDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Country"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"country"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"flag"}}]}}]}}]} as unknown as DocumentNode<CountryQuery, CountryQueryVariables>;
export const CountryRankingsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"CountryRankings"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"order"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"RankOrder"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"country"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"countryRankings"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"order"},"value":{"kind":"Variable","name":{"kind":"Name","value":"order"}}},{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}},{"kind":"Argument","name":{"kind":"Name","value":"country"},"value":{"kind":"Variable","name":{"kind":"Name","value":"country"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"cM"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"fM"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}},{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"location"}},{"kind":"Field","name":{"kind":"Name","value":"country"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"starsNotCounted"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"repositories"}}]}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"f"}}]}}]}}]}}]} as unknown as DocumentNode<CountryRankingsQuery, CountryRankingsQueryVariables>;
export const CountrySummaryDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"CountrySummary"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"order"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"CountrySummaryOrder"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"date"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"countrySummary"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"order"},"value":{"kind":"Variable","name":{"kind":"Name","value":"order"}}},{"kind":"Argument","name":{"kind":"Name","value":"date"},"value":{"kind":"Variable","name":{"kind":"Name","value":"date"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"country"}},{"kind":"Field","name":{"kind":"Name","value":"usersCount"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"topUsers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}}]}},{"kind":"Field","name":{"kind":"Name","value":"c"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}}]}},{"kind":"Field","name":{"kind":"Name","value":"f"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"countryData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"flag"}}]}}]}}]}}]} as unknown as DocumentNode<CountrySummaryQuery, CountrySummaryQueryVariables>;
export const GlobalRankByLoginDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GlobalRankByLogin"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"login"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"globalRankByLogin"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"cM"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"fM"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}},{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"location"}},{"kind":"Field","name":{"kind":"Name","value":"country"}}]}}]}}]}}]} as unknown as DocumentNode<GlobalRankByLoginQuery, GlobalRankByLoginQueryVariables>;
export const GlobalRankingsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GlobalRankings"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"order"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"RankOrder"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"globalRankings"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"order"},"value":{"kind":"Variable","name":{"kind":"Name","value":"order"}}},{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"cM"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"fM"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}},{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"location"}},{"kind":"Field","name":{"kind":"Name","value":"country"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"starsNotCounted"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"repositories"}}]}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"f"}}]}}]}}]}}]} as unknown as DocumentNode<GlobalRankingsQuery, GlobalRankingsQueryVariables>;
export const InsightsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Insights"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"skip"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"insights"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"skip"},"value":{"kind":"Variable","name":{"kind":"Name","value":"skip"}}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"category"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"segments"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"text"}},{"kind":"Field","name":{"kind":"Name","value":"entityKey"}},{"kind":"Field","name":{"kind":"Name","value":"display"}}]}},{"kind":"Field","name":{"kind":"Name","value":"entities"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"mentions"}},{"kind":"Field","name":{"kind":"Name","value":"links"}}]}},{"kind":"Field","name":{"kind":"Name","value":"replies"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"segments"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"text"}},{"kind":"Field","name":{"kind":"Name","value":"entityKey"}},{"kind":"Field","name":{"kind":"Name","value":"display"}}]}},{"kind":"Field","name":{"kind":"Name","value":"entities"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"mentions"}},{"kind":"Field","name":{"kind":"Name","value":"links"}}]}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"socialPosts"}}]}},{"kind":"Field","name":{"kind":"Name","value":"socialPosts"}}]}}]}}]} as unknown as DocumentNode<InsightsQuery, InsightsQueryVariables>;
export const InsightDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Insight"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"insight"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"category"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"segments"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"text"}},{"kind":"Field","name":{"kind":"Name","value":"entityKey"}},{"kind":"Field","name":{"kind":"Name","value":"display"}}]}},{"kind":"Field","name":{"kind":"Name","value":"entities"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"mentions"}},{"kind":"Field","name":{"kind":"Name","value":"links"}}]}},{"kind":"Field","name":{"kind":"Name","value":"replies"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"segments"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"text"}},{"kind":"Field","name":{"kind":"Name","value":"entityKey"}},{"kind":"Field","name":{"kind":"Name","value":"display"}}]}},{"kind":"Field","name":{"kind":"Name","value":"entities"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"mentions"}},{"kind":"Field","name":{"kind":"Name","value":"links"}}]}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"socialPosts"}}]}},{"kind":"Field","name":{"kind":"Name","value":"socialPosts"}}]}}]}}]} as unknown as DocumentNode<InsightQuery, InsightQueryVariables>;
export const LanguageFactsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"LanguageFacts"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"order"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"LanguageSummaryOrder"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}},"defaultValue":{"kind":"IntValue","value":"24"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"languageSummary"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"order"},"value":{"kind":"Variable","name":{"kind":"Name","value":"order"}}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"usersCount"}}]}}]}}]} as unknown as DocumentNode<LanguageFactsQuery, LanguageFactsQueryVariables>;
export const LanguageRankingDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"LanguageRanking"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"language"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"languageRankings"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"language"},"value":{"kind":"Variable","name":{"kind":"Name","value":"language"}}},{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}},{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","alias":{"kind":"Name","value":"s"},"name":{"kind":"Name","value":"languageScore"}},{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"location"}},{"kind":"Field","name":{"kind":"Name","value":"country"}}]}}]}}]}}]} as unknown as DocumentNode<LanguageRankingQuery, LanguageRankingQueryVariables>;
export const LanguageSummaryDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"LanguageSummary"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"order"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"LanguageSummaryOrder"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}},"defaultValue":{"kind":"IntValue","value":"0"}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}},"defaultValue":{"kind":"IntValue","value":"24"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"languageSummary"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"order"},"value":{"kind":"Variable","name":{"kind":"Name","value":"order"}}},{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"usersCount"}},{"kind":"Field","name":{"kind":"Name","value":"score"}},{"kind":"Field","name":{"kind":"Name","value":"size"}},{"kind":"Field","name":{"kind":"Name","value":"topUser"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"country"}}]}},{"kind":"Field","name":{"kind":"Name","value":"languageData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"color"}}]}}]}}]}}]} as unknown as DocumentNode<LanguageSummaryQuery, LanguageSummaryQueryVariables>;
export const OrgIdByLoginDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OrgIdByLogin"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"login"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"organization"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}}]}}]}}]} as unknown as DocumentNode<OrgIdByLoginQuery, OrgIdByLoginQueryVariables>;
export const OrgPulseContributorsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OrgPulseContributors"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"login"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"period"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OrgPulsePeriod"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"sortBy"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OrgPulseContributorSort"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"label"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"organization"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pulseContributors"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"period"},"value":{"kind":"Variable","name":{"kind":"Name","value":"period"}}},{"kind":"Argument","name":{"kind":"Name","value":"sortBy"},"value":{"kind":"Variable","name":{"kind":"Name","value":"sortBy"}}},{"kind":"Argument","name":{"kind":"Name","value":"label"},"value":{"kind":"Variable","name":{"kind":"Name","value":"label"}}},{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PulseContributorPageFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PulseContributorFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OrgPulseContributor"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"hasProfile"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"linesAdded"}},{"kind":"Field","name":{"kind":"Name","value":"linesDeleted"}},{"kind":"Field","name":{"kind":"Name","value":"commits"}},{"kind":"Field","name":{"kind":"Name","value":"pullRequests"}},{"kind":"Field","name":{"kind":"Name","value":"activeMonths"}},{"kind":"Field","name":{"kind":"Name","value":"topLabels"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PulseContributorPageFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OrgPulseContributorPage"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"unlinkedAuthors"}},{"kind":"Field","name":{"kind":"Name","value":"labels"}},{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PulseContributorFields"}}]}}]}}]} as unknown as DocumentNode<OrgPulseContributorsQuery, OrgPulseContributorsQueryVariables>;
export const OrgPulseSeriesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OrgPulseSeries"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"login"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"groupBy"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OrgActivityGroupBy"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"organization"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pulseSeries"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"groupBy"},"value":{"kind":"Variable","name":{"kind":"Name","value":"groupBy"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PulseSeriesFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PulseSeriesFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OrgPulseSeries"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"months"}},{"kind":"Field","name":{"kind":"Name","value":"labels"}},{"kind":"Field","name":{"kind":"Name","value":"snapshot"}},{"kind":"Field","name":{"kind":"Name","value":"added"}},{"kind":"Field","name":{"kind":"Name","value":"deleted"}},{"kind":"Field","name":{"kind":"Name","value":"largestChange"}},{"kind":"Field","name":{"kind":"Name","value":"largestChangeShare"}},{"kind":"Field","name":{"kind":"Name","value":"crossLines"}},{"kind":"Field","name":{"kind":"Name","value":"commits"}},{"kind":"Field","name":{"kind":"Name","value":"pullRequests"}},{"kind":"Field","name":{"kind":"Name","value":"activeLinked"}},{"kind":"Field","name":{"kind":"Name","value":"activeAnonymous"}},{"kind":"Field","name":{"kind":"Name","value":"newContributors"}}]}}]} as unknown as DocumentNode<OrgPulseSeriesQuery, OrgPulseSeriesQueryVariables>;
export const OrgRankingsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OrgRankings"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"orgRankings"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}},{"kind":"Field","name":{"kind":"Name","value":"organization"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"location"}},{"kind":"Field","name":{"kind":"Name","value":"country"}},{"kind":"Field","name":{"kind":"Name","value":"isVerified"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"starsNotCounted"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"repositories"}}]}}]}}]}}]}}]} as unknown as DocumentNode<OrgRankingsQuery, OrgRankingsQueryVariables>;
export const OrgSitemapPartsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OrgSitemapParts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"orgSitemapParts"}}]}}]} as unknown as DocumentNode<OrgSitemapPartsQuery, OrgSitemapPartsQueryVariables>;
export const OrgsForSitemapDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OrgsForSitemap"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"part"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"orgsForSitemap"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"part"},"value":{"kind":"Variable","name":{"kind":"Name","value":"part"}}}]}]}}]} as unknown as DocumentNode<OrgsForSitemapQuery, OrgsForSitemapQueryVariables>;
export const PackageRankingsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PackageRankings"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"registry"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PackageRegistry"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"by"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PackageRankingType"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"packageRankings"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"registry"},"value":{"kind":"Variable","name":{"kind":"Name","value":"registry"}}},{"kind":"Argument","name":{"kind":"Name","value":"by"},"value":{"kind":"Variable","name":{"kind":"Name","value":"by"}}},{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"rank"}},{"kind":"Field","name":{"kind":"Name","value":"previousRank"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"change"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"repositoryName"}},{"kind":"Field","name":{"kind":"Name","value":"ownerAvatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"repo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}}]}}]}}]}}]} as unknown as DocumentNode<PackageRankingsQuery, PackageRankingsQueryVariables>;
export const PackageRankingFactsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PackageRankingFacts"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"registry"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PackageRegistry"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"packageRankingFacts"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"registry"},"value":{"kind":"Variable","name":{"kind":"Name","value":"registry"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"ranked"}},{"kind":"Field","name":{"kind":"Name","value":"dependentsReadAt"}},{"kind":"Field","name":{"kind":"Name","value":"nextDependentsReadAt"}},{"kind":"Field","name":{"kind":"Name","value":"downloadsMonth"}},{"kind":"Field","name":{"kind":"Name","value":"downloadsNextAt"}},{"kind":"Field","name":{"kind":"Name","value":"ranksAt"}}]}}]}}]} as unknown as DocumentNode<PackageRankingFactsQuery, PackageRankingFactsQueryVariables>;
export const PackageSitemapPartsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PackageSitemapParts"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"registry"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PackageRegistry"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"packageSitemapParts"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"registry"},"value":{"kind":"Variable","name":{"kind":"Name","value":"registry"}}}]}]}}]} as unknown as DocumentNode<PackageSitemapPartsQuery, PackageSitemapPartsQueryVariables>;
export const PackagesForSitemapDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PackagesForSitemap"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"registry"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PackageRegistry"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"part"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"packagesForSitemap"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"registry"},"value":{"kind":"Variable","name":{"kind":"Name","value":"registry"}}},{"kind":"Argument","name":{"kind":"Name","value":"part"},"value":{"kind":"Variable","name":{"kind":"Name","value":"part"}}}]}]}}]} as unknown as DocumentNode<PackagesForSitemapQuery, PackagesForSitemapQueryVariables>;
export const RepoTabSitemapPartsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"RepoTabSitemapParts"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"tab"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"RepoSitemapTab"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"repoTabSitemapParts"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"tab"},"value":{"kind":"Variable","name":{"kind":"Name","value":"tab"}}}]}]}}]} as unknown as DocumentNode<RepoTabSitemapPartsQuery, RepoTabSitemapPartsQueryVariables>;
export const RepoTabsForSitemapDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"RepoTabsForSitemap"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"tab"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"RepoSitemapTab"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"part"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"repoTabsForSitemap"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"tab"},"value":{"kind":"Variable","name":{"kind":"Name","value":"tab"}}},{"kind":"Argument","name":{"kind":"Name","value":"part"},"value":{"kind":"Variable","name":{"kind":"Name","value":"part"}}}]}]}}]} as unknown as DocumentNode<RepoTabsForSitemapQuery, RepoTabsForSitemapQueryVariables>;
export const PageOrgDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PageOrg"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"login"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"organization"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"rankOrg"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}}]}},{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"email"}},{"kind":"Field","name":{"kind":"Name","value":"location"}},{"kind":"Field","name":{"kind":"Name","value":"countryFlag"}},{"kind":"Field","name":{"kind":"Name","value":"twitterUsername"}},{"kind":"Field","name":{"kind":"Name","value":"websiteUrl"}},{"kind":"Field","name":{"kind":"Name","value":"isVerified"}},{"kind":"Field","name":{"kind":"Name","value":"githubCreatedAt"}},{"kind":"Field","name":{"kind":"Name","value":"githubUpdatedAt"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"starsNotCounted"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"repositories"}}]}},{"kind":"Field","name":{"kind":"Name","value":"reposCount"}},{"kind":"Field","name":{"kind":"Name","value":"usersCount"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}},{"kind":"Field","name":{"kind":"Name","value":"hasActivity"}},{"kind":"Field","name":{"kind":"Name","value":"topRepos"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"RepoRowFields"}},{"kind":"Field","name":{"kind":"Name","value":"rank"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"tier"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"pulse"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"lastMonth"}},{"kind":"Field","name":{"kind":"Name","value":"snapshot"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PulseLabelLinesFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"last12"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PulseTotalsFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"topContributors"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PulseContributorFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"unlinkedAuthors12"}},{"kind":"Field","name":{"kind":"Name","value":"countries"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PulseCountryFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"sharedContributorOrgs"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"sharedContributors"}},{"kind":"Field","name":{"kind":"Name","value":"share"}},{"kind":"Field","name":{"kind":"Name","value":"organization"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"scopeNote"}},{"kind":"Field","name":{"kind":"Name","value":"computedAt"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepoRowFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Repo"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"owner"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}},{"kind":"Field","name":{"kind":"Name","value":"ownerAvatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"starsCheck"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"notCounted"}},{"kind":"Field","name":{"kind":"Name","value":"githubStars"}}]}},{"kind":"Field","name":{"kind":"Name","value":"gainedThisMonth"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PulseLabelLinesFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OrgPulseLabelLines"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"label"}},{"kind":"Field","name":{"kind":"Name","value":"lines"}},{"kind":"Field","name":{"kind":"Name","value":"share"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PulseTotalsFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OrgPulseTotals"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"added"}},{"kind":"Field","name":{"kind":"Name","value":"deleted"}},{"kind":"Field","name":{"kind":"Name","value":"net"}},{"kind":"Field","name":{"kind":"Name","value":"commits"}},{"kind":"Field","name":{"kind":"Name","value":"pullRequests"}},{"kind":"Field","name":{"kind":"Name","value":"activeContributors"}},{"kind":"Field","name":{"kind":"Name","value":"newContributors"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PulseContributorFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OrgPulseContributor"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"hasProfile"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"linesAdded"}},{"kind":"Field","name":{"kind":"Name","value":"linesDeleted"}},{"kind":"Field","name":{"kind":"Name","value":"commits"}},{"kind":"Field","name":{"kind":"Name","value":"pullRequests"}},{"kind":"Field","name":{"kind":"Name","value":"activeMonths"}},{"kind":"Field","name":{"kind":"Name","value":"topLabels"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PulseCountryFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OrgPulseCountry"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"group"}},{"kind":"Field","name":{"kind":"Name","value":"country"}},{"kind":"Field","name":{"kind":"Name","value":"flag"}},{"kind":"Field","name":{"kind":"Name","value":"contributors"}}]}}]} as unknown as DocumentNode<PageOrgQuery, PageOrgQueryVariables>;
export const PageProfileLanguagesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PageProfileLanguages"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"login"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"isGlobalContext"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}},"defaultValue":{"kind":"BooleanValue","value":true}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"firstSeenAt"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"UserBaseFields"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"UserFetchingStatus"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"UserDailyUpdates"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"UserSeo"}},{"kind":"Field","name":{"kind":"Name","value":"sLangs"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"IntValue","value":"10"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"color"}},{"kind":"Field","name":{"kind":"Name","value":"size"}},{"kind":"Field","name":{"kind":"Name","value":"score"}},{"kind":"Field","name":{"kind":"Name","value":"rankGlobal"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"isGlobalContext"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}}]}},{"kind":"Field","name":{"kind":"Name","value":"tiersGlobal"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"isGlobalContext"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"TierFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"sUsers"}}]}},{"kind":"Field","name":{"kind":"Name","value":"rankCountry"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"skip"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"isGlobalContext"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}}]}},{"kind":"Field","name":{"kind":"Name","value":"tiersCountry"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"skip"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"isGlobalContext"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"TierFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"sUsers"}}]}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"UserBaseFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"User"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"location"}},{"kind":"Field","name":{"kind":"Name","value":"country"}},{"kind":"Field","name":{"kind":"Name","value":"countryFlag"}},{"kind":"Field","name":{"kind":"Name","value":"company"}},{"kind":"Field","name":{"kind":"Name","value":"email"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"followingCount"}},{"kind":"Field","name":{"kind":"Name","value":"githubCreatedAt"}},{"kind":"Field","name":{"kind":"Name","value":"githubFetchedAt"}},{"kind":"Field","name":{"kind":"Name","value":"websiteUrl"}},{"kind":"Field","name":{"kind":"Name","value":"socialAccounts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"totalCount"}},{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"provider"}},{"kind":"Field","name":{"kind":"Name","value":"url"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"organizations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"UserFetchingStatus"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"User"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"fetchingStatus"}},{"kind":"Field","name":{"kind":"Name","value":"fetchingUpdatedAt"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"UserDailyUpdates"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"User"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dailyUpdates"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"reasons"}},{"kind":"Field","name":{"kind":"Name","value":"nextUpdateAt"}},{"kind":"Field","name":{"kind":"Name","value":"lastUpdatedAt"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"UserSeo"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"User"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"repositoriesCount"}},{"kind":"Field","name":{"kind":"Name","value":"contributedRepoCount"}},{"kind":"Field","name":{"kind":"Name","value":"rankGlobal"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"cProvisional"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"TierFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Tier"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"minRank"}},{"kind":"Field","name":{"kind":"Name","value":"maxRank"}},{"kind":"Field","name":{"kind":"Name","value":"minValue"}}]}}]} as unknown as DocumentNode<PageProfileLanguagesQuery, PageProfileLanguagesQueryVariables>;
export const PageProfileOverviewDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PageProfileOverview"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"login"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"isGlobalContext"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}},"defaultValue":{"kind":"BooleanValue","value":true}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"firstSeenAt"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"UserBaseFields"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"UserFetchingStatus"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"UserDailyUpdates"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"UserSeo"}},{"kind":"Field","name":{"kind":"Name","value":"starsNotCounted"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"repositories"}}]}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"UserTiersGlobal"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"isGlobalContext"}}}]}]},{"kind":"FragmentSpread","name":{"kind":"Name","value":"UserTiersCountry"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"skip"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"isGlobalContext"}}}]}]},{"kind":"Field","name":{"kind":"Name","value":"rankGlobal"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"cProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"cM"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"fProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"fM"}},{"kind":"Field","name":{"kind":"Name","value":"snapshots"}}]}},{"kind":"Field","name":{"kind":"Name","value":"rankCountry"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"cProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"cM"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"fProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"fM"}},{"kind":"Field","name":{"kind":"Name","value":"snapshots"}}]}},{"kind":"Field","name":{"kind":"Name","value":"sLangs"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"IntValue","value":"4"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"color"}},{"kind":"Field","name":{"kind":"Name","value":"size"}},{"kind":"Field","name":{"kind":"Name","value":"score"}},{"kind":"Field","name":{"kind":"Name","value":"sources"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"stargazerCount"}},{"kind":"Field","name":{"kind":"Name","value":"percentage"}},{"kind":"Field","name":{"kind":"Name","value":"year"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"cLangs"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"IntValue","value":"4"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"color"}},{"kind":"Field","name":{"kind":"Name","value":"size"}},{"kind":"Field","name":{"kind":"Name","value":"sources"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"stargazerCount"}},{"kind":"Field","name":{"kind":"Name","value":"percentage"}},{"kind":"Field","name":{"kind":"Name","value":"year"}},{"kind":"Field","name":{"kind":"Name","value":"linesAdded"}},{"kind":"Field","name":{"kind":"Name","value":"linesRemoved"}},{"kind":"Field","name":{"kind":"Name","value":"prsCount"}},{"kind":"Field","name":{"kind":"Name","value":"url"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"snapshots"}},{"kind":"Field","name":{"kind":"Name","value":"starsReview"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"repositories"}},{"kind":"Field","name":{"kind":"Name","value":"reportable"}}]}},{"kind":"Field","name":{"kind":"Name","value":"repositories"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"IntValue","value":"5"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"RepositoryFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"contributions"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"IntValue","value":"5"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ContributionFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"timeline"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"IntValue","value":"5"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"changes"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"TierFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Tier"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"minRank"}},{"kind":"Field","name":{"kind":"Name","value":"maxRank"}},{"kind":"Field","name":{"kind":"Name","value":"minValue"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepositoryLanguageFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"LanguageEntity"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"color"}},{"kind":"Field","name":{"kind":"Name","value":"size"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepositoryFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Repository"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"url"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"pushedAt"}},{"kind":"Field","name":{"kind":"Name","value":"releasesCount"}},{"kind":"Field","name":{"kind":"Name","value":"stargazerCount"}},{"kind":"Field","name":{"kind":"Name","value":"githubStars"}},{"kind":"Field","name":{"kind":"Name","value":"starsNotCounted"}},{"kind":"Field","name":{"kind":"Name","value":"isArchived"}},{"kind":"Field","name":{"kind":"Name","value":"forkCount"}},{"kind":"Field","name":{"kind":"Name","value":"languages"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"RepositoryLanguageFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"rank"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"tier"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"UserBaseFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"User"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"location"}},{"kind":"Field","name":{"kind":"Name","value":"country"}},{"kind":"Field","name":{"kind":"Name","value":"countryFlag"}},{"kind":"Field","name":{"kind":"Name","value":"company"}},{"kind":"Field","name":{"kind":"Name","value":"email"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"followingCount"}},{"kind":"Field","name":{"kind":"Name","value":"githubCreatedAt"}},{"kind":"Field","name":{"kind":"Name","value":"githubFetchedAt"}},{"kind":"Field","name":{"kind":"Name","value":"websiteUrl"}},{"kind":"Field","name":{"kind":"Name","value":"socialAccounts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"totalCount"}},{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"provider"}},{"kind":"Field","name":{"kind":"Name","value":"url"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"organizations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"UserFetchingStatus"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"User"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"fetchingStatus"}},{"kind":"Field","name":{"kind":"Name","value":"fetchingUpdatedAt"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"UserDailyUpdates"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"User"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dailyUpdates"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"reasons"}},{"kind":"Field","name":{"kind":"Name","value":"nextUpdateAt"}},{"kind":"Field","name":{"kind":"Name","value":"lastUpdatedAt"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"UserSeo"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"User"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"repositoriesCount"}},{"kind":"Field","name":{"kind":"Name","value":"contributedRepoCount"}},{"kind":"Field","name":{"kind":"Name","value":"rankGlobal"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"cProvisional"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"UserTiersGlobal"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"User"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tiersGlobal"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sUsers"}},{"kind":"Field","name":{"kind":"Name","value":"cUsers"}},{"kind":"Field","name":{"kind":"Name","value":"fUsers"}},{"kind":"Field","name":{"kind":"Name","value":"sTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"TierFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"fTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"TierFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"cTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"TierFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"UserTiersCountry"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"User"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tiersCountry"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sUsers"}},{"kind":"Field","name":{"kind":"Name","value":"cUsers"}},{"kind":"Field","name":{"kind":"Name","value":"fUsers"}},{"kind":"Field","name":{"kind":"Name","value":"sTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"TierFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"fTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"TierFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"cTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"TierFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ContributionFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Contribution"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"year"}},{"kind":"Field","name":{"kind":"Name","value":"prsCount"}},{"kind":"Field","name":{"kind":"Name","value":"mergedPrsCount"}},{"kind":"Field","name":{"kind":"Name","value":"linesAdded"}},{"kind":"Field","name":{"kind":"Name","value":"linesRemoved"}},{"kind":"Field","name":{"kind":"Name","value":"repository"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"RepositoryFields"}}]}}]}}]} as unknown as DocumentNode<PageProfileOverviewQuery, PageProfileOverviewQueryVariables>;
export const PageProfileRanksDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PageProfileRanks"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"login"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"isGlobalContext"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}},"defaultValue":{"kind":"BooleanValue","value":true}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"UserBaseFields"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"UserFetchingStatus"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"UserDailyUpdates"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"UserSeo"}},{"kind":"Field","name":{"kind":"Name","value":"starsNotCounted"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"repositories"}}]}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"UserTiersGlobal"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"isGlobalContext"}}}]}]},{"kind":"FragmentSpread","name":{"kind":"Name","value":"UserTiersCountry"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"skip"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"isGlobalContext"}}}]}]},{"kind":"Field","name":{"kind":"Name","value":"rankGlobal"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"isGlobalContext"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"cProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"cM"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"fProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"fM"}}]}},{"kind":"Field","name":{"kind":"Name","value":"rankCountry"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"skip"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"isGlobalContext"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"cProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"cM"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"fProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"fM"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"TierFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Tier"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"minRank"}},{"kind":"Field","name":{"kind":"Name","value":"maxRank"}},{"kind":"Field","name":{"kind":"Name","value":"minValue"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"UserBaseFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"User"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"location"}},{"kind":"Field","name":{"kind":"Name","value":"country"}},{"kind":"Field","name":{"kind":"Name","value":"countryFlag"}},{"kind":"Field","name":{"kind":"Name","value":"company"}},{"kind":"Field","name":{"kind":"Name","value":"email"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"followingCount"}},{"kind":"Field","name":{"kind":"Name","value":"githubCreatedAt"}},{"kind":"Field","name":{"kind":"Name","value":"githubFetchedAt"}},{"kind":"Field","name":{"kind":"Name","value":"websiteUrl"}},{"kind":"Field","name":{"kind":"Name","value":"socialAccounts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"totalCount"}},{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"provider"}},{"kind":"Field","name":{"kind":"Name","value":"url"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"organizations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"UserFetchingStatus"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"User"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"fetchingStatus"}},{"kind":"Field","name":{"kind":"Name","value":"fetchingUpdatedAt"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"UserDailyUpdates"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"User"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dailyUpdates"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"reasons"}},{"kind":"Field","name":{"kind":"Name","value":"nextUpdateAt"}},{"kind":"Field","name":{"kind":"Name","value":"lastUpdatedAt"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"UserSeo"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"User"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"repositoriesCount"}},{"kind":"Field","name":{"kind":"Name","value":"contributedRepoCount"}},{"kind":"Field","name":{"kind":"Name","value":"rankGlobal"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"cProvisional"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"UserTiersGlobal"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"User"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tiersGlobal"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sUsers"}},{"kind":"Field","name":{"kind":"Name","value":"cUsers"}},{"kind":"Field","name":{"kind":"Name","value":"fUsers"}},{"kind":"Field","name":{"kind":"Name","value":"sTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"TierFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"fTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"TierFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"cTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"TierFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"UserTiersCountry"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"User"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tiersCountry"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sUsers"}},{"kind":"Field","name":{"kind":"Name","value":"cUsers"}},{"kind":"Field","name":{"kind":"Name","value":"fUsers"}},{"kind":"Field","name":{"kind":"Name","value":"sTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"TierFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"fTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"TierFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"cTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"TierFields"}}]}}]}}]}}]} as unknown as DocumentNode<PageProfileRanksQuery, PageProfileRanksQueryVariables>;
export const PageProfileRepositoriesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PageProfileRepositories"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"login"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"UserBaseFields"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"UserFetchingStatus"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"UserDailyUpdates"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"UserSeo"}},{"kind":"Field","name":{"kind":"Name","value":"repositoriesCount"}},{"kind":"Field","name":{"kind":"Name","value":"repositories"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"IntValue","value":"10"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"RepositoryFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"contributions"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"IntValue","value":"10"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ContributionFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepositoryLanguageFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"LanguageEntity"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"color"}},{"kind":"Field","name":{"kind":"Name","value":"size"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepositoryFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Repository"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"url"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"pushedAt"}},{"kind":"Field","name":{"kind":"Name","value":"releasesCount"}},{"kind":"Field","name":{"kind":"Name","value":"stargazerCount"}},{"kind":"Field","name":{"kind":"Name","value":"githubStars"}},{"kind":"Field","name":{"kind":"Name","value":"starsNotCounted"}},{"kind":"Field","name":{"kind":"Name","value":"isArchived"}},{"kind":"Field","name":{"kind":"Name","value":"forkCount"}},{"kind":"Field","name":{"kind":"Name","value":"languages"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"RepositoryLanguageFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"rank"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"tier"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"UserBaseFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"User"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"location"}},{"kind":"Field","name":{"kind":"Name","value":"country"}},{"kind":"Field","name":{"kind":"Name","value":"countryFlag"}},{"kind":"Field","name":{"kind":"Name","value":"company"}},{"kind":"Field","name":{"kind":"Name","value":"email"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"followingCount"}},{"kind":"Field","name":{"kind":"Name","value":"githubCreatedAt"}},{"kind":"Field","name":{"kind":"Name","value":"githubFetchedAt"}},{"kind":"Field","name":{"kind":"Name","value":"websiteUrl"}},{"kind":"Field","name":{"kind":"Name","value":"socialAccounts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"totalCount"}},{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"provider"}},{"kind":"Field","name":{"kind":"Name","value":"url"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"organizations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"UserFetchingStatus"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"User"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"fetchingStatus"}},{"kind":"Field","name":{"kind":"Name","value":"fetchingUpdatedAt"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"UserDailyUpdates"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"User"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dailyUpdates"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"reasons"}},{"kind":"Field","name":{"kind":"Name","value":"nextUpdateAt"}},{"kind":"Field","name":{"kind":"Name","value":"lastUpdatedAt"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"UserSeo"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"User"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"repositoriesCount"}},{"kind":"Field","name":{"kind":"Name","value":"contributedRepoCount"}},{"kind":"Field","name":{"kind":"Name","value":"rankGlobal"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"cProvisional"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ContributionFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Contribution"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"year"}},{"kind":"Field","name":{"kind":"Name","value":"prsCount"}},{"kind":"Field","name":{"kind":"Name","value":"mergedPrsCount"}},{"kind":"Field","name":{"kind":"Name","value":"linesAdded"}},{"kind":"Field","name":{"kind":"Name","value":"linesRemoved"}},{"kind":"Field","name":{"kind":"Name","value":"repository"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"RepositoryFields"}}]}}]}}]} as unknown as DocumentNode<PageProfileRepositoriesQuery, PageProfileRepositoriesQueryVariables>;
export const PageRepoDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PageRepo"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"owner"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"repo"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"owner"},"value":{"kind":"Variable","name":{"kind":"Name","value":"owner"}}},{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"RepoRowFields"}},{"kind":"Field","name":{"kind":"Name","value":"isArchived"}},{"kind":"Field","name":{"kind":"Name","value":"isInOrganization"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"renamedTo"}},{"kind":"Field","name":{"kind":"Name","value":"dailyUpdates"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"reasons"}},{"kind":"Field","name":{"kind":"Name","value":"nextUpdateAt"}},{"kind":"Field","name":{"kind":"Name","value":"lastUpdatedAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"rank"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}},{"kind":"Field","name":{"kind":"Name","value":"l"}},{"kind":"Field","name":{"kind":"Name","value":"lM"}},{"kind":"Field","name":{"kind":"Name","value":"tier"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"minRank"}},{"kind":"Field","name":{"kind":"Name","value":"maxRank"}},{"kind":"Field","name":{"kind":"Name","value":"minValue"}}]}},{"kind":"Field","name":{"kind":"Name","value":"languageTier"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"burstMonths"}},{"kind":"Field","name":{"kind":"Name","value":"history"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"points"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}}]}},{"kind":"Field","name":{"kind":"Name","value":"current"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}}]}},{"kind":"Field","name":{"kind":"Name","value":"complete"}},{"kind":"Field","name":{"kind":"Name","value":"readAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"pull"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"requestedAt"}},{"kind":"Field","name":{"kind":"Name","value":"finishedAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"siblings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"shared"}},{"kind":"Field","name":{"kind":"Name","value":"share"}},{"kind":"Field","name":{"kind":"Name","value":"repo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"RepoRowFields"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"builtBy"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"accounts"}},{"kind":"Field","name":{"kind":"Name","value":"counts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"count"}}]}},{"kind":"Field","name":{"kind":"Name","value":"top"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"starsBest"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"counts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"count"}}]}},{"kind":"Field","name":{"kind":"Name","value":"top"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}},{"kind":"Field","name":{"kind":"Name","value":"legendRatio"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepoRowFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Repo"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"owner"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}},{"kind":"Field","name":{"kind":"Name","value":"ownerAvatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"starsCheck"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"notCounted"}},{"kind":"Field","name":{"kind":"Name","value":"githubStars"}}]}},{"kind":"Field","name":{"kind":"Name","value":"gainedThisMonth"}}]}}]} as unknown as DocumentNode<PageRepoQuery, PageRepoQueryVariables>;
export const ProfileContributionsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ProfileContributions"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"login"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contributions"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ContributionFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepositoryLanguageFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"LanguageEntity"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"color"}},{"kind":"Field","name":{"kind":"Name","value":"size"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepositoryFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Repository"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"url"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"pushedAt"}},{"kind":"Field","name":{"kind":"Name","value":"releasesCount"}},{"kind":"Field","name":{"kind":"Name","value":"stargazerCount"}},{"kind":"Field","name":{"kind":"Name","value":"githubStars"}},{"kind":"Field","name":{"kind":"Name","value":"starsNotCounted"}},{"kind":"Field","name":{"kind":"Name","value":"isArchived"}},{"kind":"Field","name":{"kind":"Name","value":"forkCount"}},{"kind":"Field","name":{"kind":"Name","value":"languages"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"RepositoryLanguageFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"rank"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"tier"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ContributionFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Contribution"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"year"}},{"kind":"Field","name":{"kind":"Name","value":"prsCount"}},{"kind":"Field","name":{"kind":"Name","value":"mergedPrsCount"}},{"kind":"Field","name":{"kind":"Name","value":"linesAdded"}},{"kind":"Field","name":{"kind":"Name","value":"linesRemoved"}},{"kind":"Field","name":{"kind":"Name","value":"repository"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"RepositoryFields"}}]}}]}}]} as unknown as DocumentNode<ProfileContributionsQuery, ProfileContributionsQueryVariables>;
export const ProfileFetchingStatusDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ProfileFetchingStatus"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"login"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"fetchingStatus"}},{"kind":"Field","name":{"kind":"Name","value":"fetchingUpdatedAt"}}]}}]}}]} as unknown as DocumentNode<ProfileFetchingStatusQuery, ProfileFetchingStatusQueryVariables>;
export const ProfileIdByLoginDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ProfileIdByLogin"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"login"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"globalRankByLogin"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"cProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"fProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"country"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"countryRankByLogin"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"cProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"fProvisional"}}]}}]}}]} as unknown as DocumentNode<ProfileIdByLoginQuery, ProfileIdByLoginQueryVariables>;
export const ProfileRepositoriesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ProfileRepositories"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"login"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"repositoriesCount"}},{"kind":"Field","name":{"kind":"Name","value":"repositories"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"RepositoryFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepositoryLanguageFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"LanguageEntity"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"color"}},{"kind":"Field","name":{"kind":"Name","value":"size"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepositoryFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Repository"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"url"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"pushedAt"}},{"kind":"Field","name":{"kind":"Name","value":"releasesCount"}},{"kind":"Field","name":{"kind":"Name","value":"stargazerCount"}},{"kind":"Field","name":{"kind":"Name","value":"githubStars"}},{"kind":"Field","name":{"kind":"Name","value":"starsNotCounted"}},{"kind":"Field","name":{"kind":"Name","value":"isArchived"}},{"kind":"Field","name":{"kind":"Name","value":"forkCount"}},{"kind":"Field","name":{"kind":"Name","value":"languages"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"RepositoryLanguageFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"rank"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"tier"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}}]}}]} as unknown as DocumentNode<ProfileRepositoriesQuery, ProfileRepositoriesQueryVariables>;
export const ProfileShareCardDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ProfileShareCard"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"login"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"country"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"starsReview"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"}}]}},{"kind":"Field","name":{"kind":"Name","value":"rankGlobal"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"sProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"cProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"fProvisional"}}]}},{"kind":"Field","name":{"kind":"Name","value":"rankCountry"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"sProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"cProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"fProvisional"}}]}},{"kind":"Field","name":{"kind":"Name","value":"tiersGlobal"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BadgeTierLists"}}]}},{"kind":"Field","name":{"kind":"Name","value":"tiersCountry"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BadgeTierLists"}}]}},{"kind":"Field","name":{"kind":"Name","value":"sLangs"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"IntValue","value":"10"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"rankGlobal"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}}]}},{"kind":"Field","name":{"kind":"Name","value":"rankCountry"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}}]}},{"kind":"Field","name":{"kind":"Name","value":"tiersGlobal"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sUsers"}}]}},{"kind":"Field","name":{"kind":"Name","value":"tiersCountry"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sUsers"}}]}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BadgeTierLists"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"RankTier"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sUsers"}},{"kind":"Field","name":{"kind":"Name","value":"cUsers"}},{"kind":"Field","name":{"kind":"Name","value":"fUsers"}},{"kind":"Field","name":{"kind":"Name","value":"sTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"minRank"}},{"kind":"Field","name":{"kind":"Name","value":"maxRank"}},{"kind":"Field","name":{"kind":"Name","value":"minValue"}}]}},{"kind":"Field","name":{"kind":"Name","value":"cTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"minRank"}},{"kind":"Field","name":{"kind":"Name","value":"maxRank"}},{"kind":"Field","name":{"kind":"Name","value":"minValue"}}]}},{"kind":"Field","name":{"kind":"Name","value":"fTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"minRank"}},{"kind":"Field","name":{"kind":"Name","value":"maxRank"}},{"kind":"Field","name":{"kind":"Name","value":"minValue"}}]}}]}}]} as unknown as DocumentNode<ProfileShareCardQuery, ProfileShareCardQueryVariables>;
export const ProfilesForSitemapDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ProfilesForSitemap"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"profilesForSitemap"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"f"}}]}}]}}]} as unknown as DocumentNode<ProfilesForSitemapQuery, ProfilesForSitemapQueryVariables>;
export const RepoLanguagesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"RepoLanguages"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"repoLanguages"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"repos"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"topRepo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"RepoRowFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepoRowFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Repo"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"owner"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}},{"kind":"Field","name":{"kind":"Name","value":"ownerAvatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"starsCheck"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"notCounted"}},{"kind":"Field","name":{"kind":"Name","value":"githubStars"}}]}},{"kind":"Field","name":{"kind":"Name","value":"gainedThisMonth"}}]}}]} as unknown as DocumentNode<RepoLanguagesQuery, RepoLanguagesQueryVariables>;
export const RepoPulseContributorsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"RepoPulseContributors"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"owner"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"period"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OrgPulsePeriod"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"sortBy"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OrgPulseContributorSort"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"label"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"repo"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"owner"},"value":{"kind":"Variable","name":{"kind":"Name","value":"owner"}}},{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pulseContributors"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"period"},"value":{"kind":"Variable","name":{"kind":"Name","value":"period"}}},{"kind":"Argument","name":{"kind":"Name","value":"sortBy"},"value":{"kind":"Variable","name":{"kind":"Name","value":"sortBy"}}},{"kind":"Argument","name":{"kind":"Name","value":"label"},"value":{"kind":"Variable","name":{"kind":"Name","value":"label"}}},{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PulseContributorPageFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PulseContributorFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OrgPulseContributor"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"hasProfile"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"linesAdded"}},{"kind":"Field","name":{"kind":"Name","value":"linesDeleted"}},{"kind":"Field","name":{"kind":"Name","value":"commits"}},{"kind":"Field","name":{"kind":"Name","value":"pullRequests"}},{"kind":"Field","name":{"kind":"Name","value":"activeMonths"}},{"kind":"Field","name":{"kind":"Name","value":"topLabels"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PulseContributorPageFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OrgPulseContributorPage"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"unlinkedAuthors"}},{"kind":"Field","name":{"kind":"Name","value":"labels"}},{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PulseContributorFields"}}]}}]}}]} as unknown as DocumentNode<RepoPulseContributorsQuery, RepoPulseContributorsQueryVariables>;
export const RepoPulseFactsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"RepoPulseFacts"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"owner"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"repo"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"owner"},"value":{"kind":"Variable","name":{"kind":"Name","value":"owner"}}},{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pulse"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"lastMonth"}},{"kind":"Field","name":{"kind":"Name","value":"snapshot"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PulseLabelLinesFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"last12"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PulseTotalsFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"topContributors"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PulseContributorFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"unlinkedAuthors12"}},{"kind":"Field","name":{"kind":"Name","value":"countries"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PulseCountryFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"scopeNote"}},{"kind":"Field","name":{"kind":"Name","value":"computedAt"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PulseLabelLinesFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OrgPulseLabelLines"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"label"}},{"kind":"Field","name":{"kind":"Name","value":"lines"}},{"kind":"Field","name":{"kind":"Name","value":"share"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PulseTotalsFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OrgPulseTotals"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"added"}},{"kind":"Field","name":{"kind":"Name","value":"deleted"}},{"kind":"Field","name":{"kind":"Name","value":"net"}},{"kind":"Field","name":{"kind":"Name","value":"commits"}},{"kind":"Field","name":{"kind":"Name","value":"pullRequests"}},{"kind":"Field","name":{"kind":"Name","value":"activeContributors"}},{"kind":"Field","name":{"kind":"Name","value":"newContributors"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PulseContributorFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OrgPulseContributor"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"hasProfile"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"linesAdded"}},{"kind":"Field","name":{"kind":"Name","value":"linesDeleted"}},{"kind":"Field","name":{"kind":"Name","value":"commits"}},{"kind":"Field","name":{"kind":"Name","value":"pullRequests"}},{"kind":"Field","name":{"kind":"Name","value":"activeMonths"}},{"kind":"Field","name":{"kind":"Name","value":"topLabels"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PulseCountryFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OrgPulseCountry"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"group"}},{"kind":"Field","name":{"kind":"Name","value":"country"}},{"kind":"Field","name":{"kind":"Name","value":"flag"}},{"kind":"Field","name":{"kind":"Name","value":"contributors"}}]}}]} as unknown as DocumentNode<RepoPulseFactsQuery, RepoPulseFactsQueryVariables>;
export const RepoPulseSeriesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"RepoPulseSeries"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"owner"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"groupBy"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OrgActivityGroupBy"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"repo"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"owner"},"value":{"kind":"Variable","name":{"kind":"Name","value":"owner"}}},{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pulseSeries"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"groupBy"},"value":{"kind":"Variable","name":{"kind":"Name","value":"groupBy"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PulseSeriesFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PulseSeriesFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OrgPulseSeries"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"months"}},{"kind":"Field","name":{"kind":"Name","value":"labels"}},{"kind":"Field","name":{"kind":"Name","value":"snapshot"}},{"kind":"Field","name":{"kind":"Name","value":"added"}},{"kind":"Field","name":{"kind":"Name","value":"deleted"}},{"kind":"Field","name":{"kind":"Name","value":"largestChange"}},{"kind":"Field","name":{"kind":"Name","value":"largestChangeShare"}},{"kind":"Field","name":{"kind":"Name","value":"crossLines"}},{"kind":"Field","name":{"kind":"Name","value":"commits"}},{"kind":"Field","name":{"kind":"Name","value":"pullRequests"}},{"kind":"Field","name":{"kind":"Name","value":"activeLinked"}},{"kind":"Field","name":{"kind":"Name","value":"activeAnonymous"}},{"kind":"Field","name":{"kind":"Name","value":"newContributors"}}]}}]} as unknown as DocumentNode<RepoPulseSeriesQuery, RepoPulseSeriesQueryVariables>;
export const RepoRankTiersDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"RepoRankTiers"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"language"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"noLanguage"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"repoRankTiers"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"language"},"value":{"kind":"Variable","name":{"kind":"Name","value":"language"}}},{"kind":"Argument","name":{"kind":"Name","value":"noLanguage"},"value":{"kind":"Variable","name":{"kind":"Name","value":"noLanguage"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"repos"}},{"kind":"Field","name":{"kind":"Name","value":"tiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"minRank"}},{"kind":"Field","name":{"kind":"Name","value":"maxRank"}},{"kind":"Field","name":{"kind":"Name","value":"minValue"}}]}}]}}]}}]} as unknown as DocumentNode<RepoRankTiersQuery, RepoRankTiersQueryVariables>;
export const RepoRankingsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"RepoRankings"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"language"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"noLanguage"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"repoRankings"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}},{"kind":"Argument","name":{"kind":"Name","value":"language"},"value":{"kind":"Variable","name":{"kind":"Name","value":"language"}}},{"kind":"Argument","name":{"kind":"Name","value":"noLanguage"},"value":{"kind":"Variable","name":{"kind":"Name","value":"noLanguage"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}},{"kind":"Field","name":{"kind":"Name","value":"l"}},{"kind":"Field","name":{"kind":"Name","value":"lM"}},{"kind":"Field","name":{"kind":"Name","value":"repo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"RepoRowFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepoRowFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Repo"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"owner"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}},{"kind":"Field","name":{"kind":"Name","value":"ownerAvatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"starsCheck"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"notCounted"}},{"kind":"Field","name":{"kind":"Name","value":"githubStars"}}]}},{"kind":"Field","name":{"kind":"Name","value":"gainedThisMonth"}}]}}]} as unknown as DocumentNode<RepoRankingsQuery, RepoRankingsQueryVariables>;
export const RepoSitemapPartsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"RepoSitemapParts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"repoSitemapParts"}}]}}]} as unknown as DocumentNode<RepoSitemapPartsQuery, RepoSitemapPartsQueryVariables>;
export const ReposForSitemapDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ReposForSitemap"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"part"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"reposForSitemap"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"part"},"value":{"kind":"Variable","name":{"kind":"Name","value":"part"}}}]}]}}]} as unknown as DocumentNode<ReposForSitemapQuery, ReposForSitemapQueryVariables>;
export const StarHistoryRepoDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"StarHistoryRepo"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"owner"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"repo"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"owner"},"value":{"kind":"Variable","name":{"kind":"Name","value":"owner"}}},{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"gainedThisMonth"}},{"kind":"Field","name":{"kind":"Name","value":"history"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"points"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}}]}},{"kind":"Field","name":{"kind":"Name","value":"current"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}}]}}]}}]}}]}}]} as unknown as DocumentNode<StarHistoryRepoQuery, StarHistoryRepoQueryVariables>;
export const CountrySummaryRanksDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"CountrySummaryRanks"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"order"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"CountrySummaryOrder"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"date"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"countrySummary"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"order"},"value":{"kind":"Variable","name":{"kind":"Name","value":"order"}}},{"kind":"Argument","name":{"kind":"Name","value":"date"},"value":{"kind":"Variable","name":{"kind":"Name","value":"date"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"country"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"usersCount"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"f"}}]}}]}}]} as unknown as DocumentNode<CountrySummaryRanksQuery, CountrySummaryRanksQueryVariables>;
export const LanguageSummaryRanksDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"LanguageSummaryRanks"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"order"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"LanguageSummaryOrder"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"date"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}},"defaultValue":{"kind":"IntValue","value":"0"}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}},"defaultValue":{"kind":"IntValue","value":"100"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"languageSummary"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"order"},"value":{"kind":"Variable","name":{"kind":"Name","value":"order"}}},{"kind":"Argument","name":{"kind":"Name","value":"date"},"value":{"kind":"Variable","name":{"kind":"Name","value":"date"}}},{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"usersCount"}},{"kind":"Field","name":{"kind":"Name","value":"score"}},{"kind":"Field","name":{"kind":"Name","value":"size"}}]}}]}}]} as unknown as DocumentNode<LanguageSummaryRanksQuery, LanguageSummaryRanksQueryVariables>;
export const CountryLanguageSummaryRanksDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"CountryLanguageSummaryRanks"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"country"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"order"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"LanguageSummaryOrder"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"date"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}},"defaultValue":{"kind":"IntValue","value":"0"}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}},"defaultValue":{"kind":"IntValue","value":"100"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"countryLanguageSummary"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"country"},"value":{"kind":"Variable","name":{"kind":"Name","value":"country"}}},{"kind":"Argument","name":{"kind":"Name","value":"order"},"value":{"kind":"Variable","name":{"kind":"Name","value":"order"}}},{"kind":"Argument","name":{"kind":"Name","value":"date"},"value":{"kind":"Variable","name":{"kind":"Name","value":"date"}}},{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"usersCount"}},{"kind":"Field","name":{"kind":"Name","value":"score"}},{"kind":"Field","name":{"kind":"Name","value":"size"}}]}}]}}]} as unknown as DocumentNode<CountryLanguageSummaryRanksQuery, CountryLanguageSummaryRanksQueryVariables>;
export const TopLanguagesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"TopLanguages"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}},"defaultValue":{"kind":"IntValue","value":"10"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"languageSummary"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"}}]}}]}}]} as unknown as DocumentNode<TopLanguagesQuery, TopLanguagesQueryVariables>;