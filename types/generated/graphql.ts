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

export type BuildAddress = {
  __typename?: 'BuildAddress';
  movedTo?: Maybe<Scalars['String']['output']>;
  state: BuildAddressState;
  title?: Maybe<Scalars['String']['output']>;
};

export const BuildAddressState = {
  Live: 'live',
  Missing: 'missing',
  Removed: 'removed'
} as const;

export type BuildAddressState = typeof BuildAddressState[keyof typeof BuildAddressState];
export type BuildBar = {
  __typename?: 'BuildBar';
  hasBuild: Scalars['Boolean']['output'];
  tests?: Maybe<Scalars['Int']['output']>;
};

export const BuildChangeStatus = {
  Added: 'added',
  Changed: 'changed',
  Removed: 'removed'
} as const;

export type BuildChangeStatus = typeof BuildChangeStatus[keyof typeof BuildChangeStatus];
export type BuildChangedFile = {
  __typename?: 'BuildChangedFile';
  diff: Scalars['String']['output'];
  path: Scalars['String']['output'];
  status: BuildChangeStatus;
};

export type BuildFile = {
  __typename?: 'BuildFile';
  path: Scalars['String']['output'];
  text: Scalars['String']['output'];
};

export type BuildGold = {
  __typename?: 'BuildGold';
  at?: Maybe<Scalars['String']['output']>;
  date?: Maybe<Scalars['String']['output']>;
  kind: BuildGoldKind;
};

export const BuildGoldKind = {
  Earned: 'earned',
  Open: 'open',
  OpensOn: 'opens_on'
} as const;

export type BuildGoldKind = typeof BuildGoldKind[keyof typeof BuildGoldKind];
export type BuildHome = {
  __typename?: 'BuildHome';
  builds: Array<BuildMine>;
  next: Array<BuildProjectCard>;
  tests: Array<BuildWaitingTest>;
};

export const BuildLanguage = {
  Python: 'python',
  Typescript: 'typescript'
} as const;

export type BuildLanguage = typeof BuildLanguage[keyof typeof BuildLanguage];
export type BuildLink = {
  __typename?: 'BuildLink';
  name: Scalars['String']['output'];
  slug: Scalars['String']['output'];
};

export type BuildMine = {
  __typename?: 'BuildMine';
  answeredEveryStep: Scalars['Boolean']['output'];
  build: Scalars['String']['output'];
  language: BuildLanguage;
  lastStepAt: Scalars['String']['output'];
  partStep?: Maybe<BuildPartStep>;
  partsBuilt: Array<Scalars['String']['output']>;
  partsOf: Scalars['Int']['output'];
  project: BuildMineProject;
  state: BuildState;
  stepsDone: Array<Scalars['String']['output']>;
};

export type BuildMineList = {
  __typename?: 'BuildMineList';
  built: Array<BuildMine>;
  inProgress: Array<BuildMine>;
  tests: Array<BuildWaitingTest>;
};

export type BuildMineProject = {
  __typename?: 'BuildMineProject';
  name: Scalars['String']['output'];
  slug: Scalars['String']['output'];
  thing: Scalars['String']['output'];
};

export type BuildNeed = {
  __typename?: 'BuildNeed';
  command?: Maybe<Scalars['String']['output']>;
  language?: Maybe<BuildLanguage>;
  name: Scalars['String']['output'];
  version?: Maybe<Scalars['String']['output']>;
  why?: Maybe<Scalars['String']['output']>;
};

export type BuildPart = {
  __typename?: 'BuildPart';
  line: Scalars['String']['output'];
  name: Scalars['String']['output'];
  slug: Scalars['String']['output'];
  steps: Array<BuildStepRef>;
};

export type BuildPartStep = {
  __typename?: 'BuildPartStep';
  of: Scalars['Int']['output'];
  part: Scalars['String']['output'];
  step: BuildStepRef;
};

export type BuildProjectCard = {
  __typename?: 'BuildProjectCard';
  baseSteps: Scalars['Int']['output'];
  languages: Array<BuildLanguage>;
  level: Scalars['Int']['output'];
  line: Scalars['String']['output'];
  minutes: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  needs: Array<Scalars['String']['output']>;
  parts: Scalars['Int']['output'];
  slug: Scalars['String']['output'];
  subject: BuildSubject;
  tags: Array<Scalars['String']['output']>;
  thing: Scalars['String']['output'];
};

export type BuildProjectMine = {
  __typename?: 'BuildProjectMine';
  agentConnected: Scalars['Boolean']['output'];
  builds: Array<BuildMine>;
  say: Scalars['String']['output'];
};

export type BuildProjectPage = {
  __typename?: 'BuildProjectPage';
  about: Array<Scalars['String']['output']>;
  base: Array<BuildStepRef>;
  baseSteps: Scalars['Int']['output'];
  courses: Array<BuildLink>;
  languages: Array<BuildLanguage>;
  level: Scalars['Int']['output'];
  line: Scalars['String']['output'];
  minutes: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  needs: Array<Scalars['String']['output']>;
  needsFull: Array<BuildNeed>;
  next: Array<BuildProjectCard>;
  parts: Scalars['Int']['output'];
  partsFull: Array<BuildPart>;
  playground: Scalars['String']['output'];
  slug: Scalars['String']['output'];
  subject: BuildSubject;
  tags: Array<Scalars['String']['output']>;
  thing: Scalars['String']['output'];
};

export type BuildSettings = {
  __typename?: 'BuildSettings';
  reminders: Scalars['Boolean']['output'];
};

export type BuildSettingsInput = {
  reminders: Scalars['Boolean']['input'];
};

export type BuildStart = {
  __typename?: 'BuildStart';
  agentConnected: Scalars['Boolean']['output'];
  build?: Maybe<BuildMine>;
};

export type BuildState = {
  __typename?: 'BuildState';
  builtAt?: Maybe<Scalars['String']['output']>;
  gold?: Maybe<BuildGold>;
  kind: BuildStateKind;
  of?: Maybe<Scalars['Int']['output']>;
  score?: Maybe<Scalars['Int']['output']>;
  step?: Maybe<BuildStepRef>;
};

export const BuildStateKind = {
  Built: 'built',
  InProgress: 'in_progress',
  TestLeft: 'test_left'
} as const;

export type BuildStateKind = typeof BuildStateKind[keyof typeof BuildStateKind];
export type BuildStepLanguage = {
  __typename?: 'BuildStepLanguage';
  changed: Array<BuildChangedFile>;
  commit: Scalars['String']['output'];
  files: Array<BuildFile>;
  language: BuildLanguage;
  note?: Maybe<Scalars['String']['output']>;
};

export type BuildStepMine = {
  __typename?: 'BuildStepMine';
  builds: Array<BuildStepMineBuild>;
};

export type BuildStepMineBuild = {
  __typename?: 'BuildStepMineBuild';
  language: BuildLanguage;
  status: BuildStepStatus;
};

export type BuildStepPage = {
  __typename?: 'BuildStepPage';
  after?: Maybe<BuildStepRef>;
  before?: Maybe<BuildStepRef>;
  languages: Array<BuildStepLanguage>;
  more: Scalars['String']['output'];
  of: Scalars['Int']['output'];
  part?: Maybe<BuildLink>;
  play: Array<Scalars['String']['output']>;
  project: BuildLink;
  question: LearnQuestion;
  say: Scalars['String']['output'];
  sketch?: Maybe<Scalars['String']['output']>;
  step: BuildStepRef;
};

export type BuildStepRef = {
  __typename?: 'BuildStepRef';
  number: Scalars['Int']['output'];
  slug: Scalars['String']['output'];
  title: Scalars['String']['output'];
};

export const BuildStepStatus = {
  Current: 'current',
  Done: 'done',
  ToCome: 'to_come'
} as const;

export type BuildStepStatus = typeof BuildStepStatus[keyof typeof BuildStepStatus];
export const BuildSubject = {
  Ai: 'ai',
  Data: 'data',
  Fun: 'fun',
  Languages: 'languages',
  Tools: 'tools',
  Web: 'web'
} as const;

export type BuildSubject = typeof BuildSubject[keyof typeof BuildSubject];
export type BuildTest = {
  __typename?: 'BuildTest';
  canStart: Scalars['Boolean']['output'];
  kind: BuildTestKind;
  language: BuildLanguage;
  last?: Maybe<BuildTestResult>;
  need: Scalars['Int']['output'];
  nextTryAt?: Maybe<Scalars['String']['output']>;
  open?: Maybe<BuildTestRun>;
  project: BuildLink;
};

export type BuildTestAnswer = {
  __typename?: 'BuildTestAnswer';
  result?: Maybe<BuildTestResult>;
  run: BuildTestRun;
};

export type BuildTestItem = {
  __typename?: 'BuildTestItem';
  pick?: Maybe<Scalars['Int']['output']>;
  question: LearnQuestion;
  step: BuildStepRef;
};

export const BuildTestKind = {
  End: 'end',
  Gold: 'gold'
} as const;

export type BuildTestKind = typeof BuildTestKind[keyof typeof BuildTestKind];
export type BuildTestResult = {
  __typename?: 'BuildTestResult';
  items: Array<BuildTestItem>;
  passed: Scalars['Boolean']['output'];
  right: Scalars['Int']['output'];
  run: Scalars['String']['output'];
};

export type BuildTestRun = {
  __typename?: 'BuildTestRun';
  answered: Scalars['Int']['output'];
  questions: Array<LearnQuestion>;
  run: Scalars['String']['output'];
};

export type BuildWaitingTest = {
  __typename?: 'BuildWaitingTest';
  build: Scalars['String']['output'];
  kind: BuildTestKind;
  language: BuildLanguage;
  project: BuildLink;
};

export type Contribute = {
  __typename?: 'Contribute';
  contributor?: Maybe<Contributor>;
  grant?: Maybe<ContributeGrant>;
  mcpTokens?: Maybe<Array<ContributeMcpToken>>;
  previewAllowed: Scalars['Boolean']['output'];
  providerInterests: Array<ContributeComingSoonProvider>;
  sides?: Maybe<ContributeSides>;
};

export const ContributeAccessLevel = {
  Reduced: 'REDUCED',
  Standard: 'STANDARD',
  Suspended: 'SUSPENDED'
} as const;

export type ContributeAccessLevel = typeof ContributeAccessLevel[keyof typeof ContributeAccessLevel];
export const ContributeAccessReason = {
  FairUse: 'FAIR_USE',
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
export type ContributeAgentPage = {
  __typename?: 'ContributeAgentPage';
  sample: ContributeSample;
  stats?: Maybe<ContributePoolStats>;
  tryWithoutToken: Scalars['Boolean']['output'];
};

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
  mode?: Maybe<ContributeAttemptMode>;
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
  Working: 'WORKING',
  WritingLesson: 'WRITING_LESSON'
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
  learnActiveAt?: Maybe<Scalars['String']['output']>;
  learnGatePassed?: Maybe<Scalars['Boolean']['output']>;
  leaseUntil?: Maybe<Scalars['String']['output']>;
  mode: ContributeAttemptMode;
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
  PatchApplies: 'PATCH_APPLIES',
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
  checkNotes?: Maybe<Array<ContributeCheckNote>>;
  checkStatus?: Maybe<ContributeCheckStatusView>;
  checkVerdicts?: Maybe<Array<ContributeCheckVerdict>>;
  checks: Array<ContributeAttemptCheck>;
  checksPassed?: Maybe<Scalars['Boolean']['output']>;
  claimSteps: Array<ContributeClaimStep>;
  conventions?: Maybe<ContributeRepoConventions>;
  copyBodies: Array<Scalars['String']['output']>;
  cost: ContributeAttemptCost;
  costUsd: Scalars['Float']['output'];
  createdAt: Scalars['String']['output'];
  dcoRequired: Scalars['Boolean']['output'];
  endDetail?: Maybe<Scalars['String']['output']>;
  endReason?: Maybe<ContributeAttemptEndReason>;
  events: Array<ContributeAttemptEvent>;
  flaggedFiles: Array<ContributeFlaggedFile>;
  followUpOf?: Maybe<ContributeFollowUpOf>;
  followUpStep?: Maybe<ContributeFollowUpStep>;
  followUps?: Maybe<ContributeFollowUps>;
  goNoGo?: Maybe<ContributeGoNoGo>;
  issueId: Scalars['String']['output'];
  kind: ContributeAttemptKind;
  learnActiveAt?: Maybe<Scalars['String']['output']>;
  learnGatePassed?: Maybe<Scalars['Boolean']['output']>;
  leaseUntil?: Maybe<Scalars['String']['output']>;
  leftOut: Array<Scalars['String']['output']>;
  mode: ContributeAttemptMode;
  model?: Maybe<ContributeModel>;
  nameWithOwner?: Maybe<Scalars['String']['output']>;
  needsYou?: Maybe<ContributeNeedsYou>;
  newcomersLabel?: Maybe<Scalars['String']['output']>;
  number: Scalars['Int']['output'];
  oneComment?: Maybe<ContributeOneCommentPreview>;
  oneCommentFirst: Scalars['Boolean']['output'];
  openedBy?: Maybe<ContributeOpenedBy>;
  patch?: Maybe<Scalars['String']['output']>;
  prBody?: Maybe<Scalars['String']['output']>;
  prBodyUpdate?: Maybe<Scalars['String']['output']>;
  prCoAuthored?: Maybe<Scalars['Boolean']['output']>;
  prFix?: Maybe<ContributePrFix>;
  prFooter: Scalars['String']['output'];
  prFooterTimeline?: Maybe<Scalars['String']['output']>;
  prIssues: Array<ContributePrConventionIssue>;
  prTitle?: Maybe<Scalars['String']['output']>;
  probeFirst: Scalars['Boolean']['output'];
  proof?: Maybe<ContributeProof>;
  pullRequest?: Maybe<ContributeAttemptPullRequest>;
  readiness?: Maybe<ContributeRepoReadiness>;
  replyBatches: Array<ContributeReplyBatch>;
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
  threadRepliesBlocked?: Maybe<ContributeThreadRepliesBlocked>;
  timeline?: Maybe<ContributeAttemptTimeline>;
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
export const ContributeAttemptMode = {
  Fix: 'FIX',
  Learn: 'LEARN'
} as const;

export type ContributeAttemptMode = typeof ContributeAttemptMode[keyof typeof ContributeAttemptMode];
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

export type ContributeAttemptRef = {
  __typename?: 'ContributeAttemptRef';
  attemptId: Scalars['ID']['output'];
  earlier?: Maybe<Array<Scalars['ID']['output']>>;
  mode: ContributeAttemptMode;
  number: Scalars['Int']['output'];
  repo: Scalars['String']['output'];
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
  syncBranch?: Maybe<Scalars['String']['output']>;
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

export type ContributeAttemptTimeline = {
  __typename?: 'ContributeAttemptTimeline';
  eligible: Scalars['Boolean']['output'];
  hideable: Scalars['Boolean']['output'];
  shown?: Maybe<Scalars['Boolean']['output']>;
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
  FairUse: 'FAIR_USE',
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

export type ContributeCheckNote = {
  __typename?: 'ContributeCheckNote';
  by?: Maybe<Scalars['String']['output']>;
  kind: ContributeCheckNoteKind;
  name: Scalars['String']['output'];
  round?: Maybe<Scalars['Int']['output']>;
  why?: Maybe<Scalars['String']['output']>;
};

export const ContributeCheckNoteKind = {
  Base: 'BASE',
  Contributor: 'CONTRIBUTOR',
  NotPr: 'NOT_PR',
  Settling: 'SETTLING',
  SomeoneElse: 'SOMEONE_ELSE'
} as const;

export type ContributeCheckNoteKind = typeof ContributeCheckNoteKind[keyof typeof ContributeCheckNoteKind];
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

export type ContributeCheckVerdict = {
  __typename?: 'ContributeCheckVerdict';
  name: Scalars['String']['output'];
  whose: ContributeCheckVerdictWhose;
  why: Scalars['String']['output'];
};

export const ContributeCheckVerdictWhose = {
  Base: 'BASE',
  Contributor: 'CONTRIBUTOR',
  NotPr: 'NOT_PR',
  Pr: 'PR'
} as const;

export type ContributeCheckVerdictWhose = typeof ContributeCheckVerdictWhose[keyof typeof ContributeCheckVerdictWhose];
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
  pace?: InputMaybe<ContributePace>;
  weekCapUsd?: InputMaybe<Scalars['Float']['input']>;
};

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
  lesson?: Maybe<ContributeContributionLesson>;
  mode?: Maybe<ContributeAttemptMode>;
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

export type ContributeContributionLesson = {
  __typename?: 'ContributeContributionLesson';
  slug?: Maybe<Scalars['String']['output']>;
  steps: Scalars['Int']['output'];
  stepsPassed: Scalars['Int']['output'];
  visibility: Scalars['String']['output'];
};

export const ContributeContributionState = {
  Closed: 'CLOSED',
  Merged: 'MERGED',
  Open: 'OPEN'
} as const;

export type ContributeContributionState = typeof ContributeContributionState[keyof typeof ContributeContributionState];
export type ContributeContributionTotals = {
  __typename?: 'ContributeContributionTotals';
  byMode?: Maybe<ContributeContributionsByMode>;
  closed: Scalars['Int']['output'];
  costUsd: Scalars['Float']['output'];
  merged: Scalars['Int']['output'];
  open: Scalars['Int']['output'];
  reposHelped: Scalars['Int']['output'];
};

export type ContributeContributions = {
  __typename?: 'ContributeContributions';
  items: Array<ContributeContribution>;
  total?: Maybe<Scalars['Int']['output']>;
  totals: ContributeContributionTotals;
};

export type ContributeContributionsByMode = {
  __typename?: 'ContributeContributionsByMode';
  fix: ContributeContributionsSideTotals;
  learn: ContributeContributionsSideTotals;
};

export type ContributeContributionsSideTotals = {
  __typename?: 'ContributeContributionsSideTotals';
  closed: Scalars['Int']['output'];
  merged: Scalars['Int']['output'];
  open: Scalars['Int']['output'];
  reposHelped: Scalars['Int']['output'];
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
export type ContributeEmailSettings = {
  __typename?: 'ContributeEmailSettings';
  ended: Scalars['Boolean']['output'];
  needsYou: ContributeNeedsYouEmail;
  timeZone?: Maybe<Scalars['String']['output']>;
  to?: Maybe<Scalars['String']['output']>;
};

export type ContributeFairUseAnswer = {
  __typename?: 'ContributeFairUseAnswer';
  at: Scalars['String']['output'];
  choice?: Maybe<Scalars['String']['output']>;
  text: Scalars['String']['output'];
};

export type ContributeFairUseChoice = {
  __typename?: 'ContributeFairUseChoice';
  id: Scalars['String']['output'];
  label: Scalars['String']['output'];
};

export type ContributeFairUseListCut = {
  __typename?: 'ContributeFairUseListCut';
  noticeId: Scalars['ID']['output'];
  text: Scalars['String']['output'];
};

export type ContributeFairUseNotice = {
  __typename?: 'ContributeFairUseNotice';
  answer?: Maybe<ContributeFairUseAnswer>;
  choices: Array<ContributeFairUseChoice>;
  createdAt: Scalars['String']['output'];
  dismissedAt?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  kind: ContributeFairUseNoticeKind;
  phase: Scalars['Int']['output'];
  rule: ContributeFairUseRule;
  text: Scalars['String']['output'];
  vars: ContributeFairUseVars;
};

export const ContributeFairUseNoticeKind = {
  ClaimRatioBan: 'CLAIM_RATIO_BAN',
  ClaimRatioInfo: 'CLAIM_RATIO_INFO',
  ClaimRatioWarning: 'CLAIM_RATIO_WARNING',
  OutsideFixBan: 'OUTSIDE_FIX_BAN',
  OutsideFixInfo: 'OUTSIDE_FIX_INFO',
  OutsideFixWarning: 'OUTSIDE_FIX_WARNING',
  OutsidePr_1: 'OUTSIDE_PR_1',
  OutsidePr_2: 'OUTSIDE_PR_2',
  OutsidePr_3: 'OUTSIDE_PR_3',
  Viewing_1: 'VIEWING_1',
  Viewing_2: 'VIEWING_2',
  Viewing_3: 'VIEWING_3'
} as const;

export type ContributeFairUseNoticeKind = typeof ContributeFairUseNoticeKind[keyof typeof ContributeFairUseNoticeKind];
export type ContributeFairUseNotices = {
  __typename?: 'ContributeFairUseNotices';
  block?: Maybe<ContributeFairUseNotice>;
  listCut?: Maybe<ContributeFairUseListCut>;
  notices: Array<ContributeFairUseNotice>;
  rulesBanner?: Maybe<ContributeFairUseRulesBanner>;
};

export type ContributeFairUsePr = {
  __typename?: 'ContributeFairUsePr';
  name: Scalars['String']['output'];
  url: Scalars['String']['output'];
};

export const ContributeFairUseRule = {
  ClaimRatio: 'CLAIM_RATIO',
  OutsideFix: 'OUTSIDE_FIX',
  OutsidePr: 'OUTSIDE_PR',
  Viewing: 'VIEWING'
} as const;

export type ContributeFairUseRule = typeof ContributeFairUseRule[keyof typeof ContributeFairUseRule];
export type ContributeFairUseRulesBanner = {
  __typename?: 'ContributeFairUseRulesBanner';
  linkText: Scalars['String']['output'];
  path: Scalars['String']['output'];
  text: Scalars['String']['output'];
};

export type ContributeFairUseVars = {
  __typename?: 'ContributeFairUseVars';
  k?: Maybe<Scalars['Int']['output']>;
  n?: Maybe<Scalars['Int']['output']>;
  prs?: Maybe<Array<ContributeFairUsePr>>;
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
export type ContributeFlaggedFile = {
  __typename?: 'ContributeFlaggedFile';
  added: Scalars['Int']['output'];
  bytes?: Maybe<Scalars['Int']['output']>;
  kind: Scalars['String']['output'];
  path: Scalars['String']['output'];
  removed: Scalars['Int']['output'];
};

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
export const ContributeHostedLevel = {
  Autopilot: 'AUTOPILOT',
  Manual: 'MANUAL',
  Next: 'NEXT'
} as const;

export type ContributeHostedLevel = typeof ContributeHostedLevel[keyof typeof ContributeHostedLevel];
export type ContributeIgnoredRepo = {
  __typename?: 'ContributeIgnoredRepo';
  at: Scalars['String']['output'];
  nameWithOwner: Scalars['String']['output'];
  repositoryId: Scalars['ID']['output'];
};

export type ContributeIssue = {
  __typename?: 'ContributeIssue';
  forNewcomers: Scalars['Boolean']['output'];
  issueId?: Maybe<Scalars['ID']['output']>;
  kind?: Maybe<ContributeIssueKind>;
  labels?: Maybe<Array<Scalars['String']['output']>>;
  language?: Maybe<ContributeLanguage>;
  maskId?: Maybe<Scalars['String']['output']>;
  masked?: Maybe<MaskedIssue>;
  nameWithOwner?: Maybe<Scalars['String']['output']>;
  number?: Maybe<Scalars['Int']['output']>;
  rank: Scalars['Int']['output'];
  repoRules?: Maybe<ContributeIssueRepoRules>;
  repositoryId?: Maybe<Scalars['String']['output']>;
  score: Scalars['Float']['output'];
  size?: Maybe<ContributeIssueSize>;
  tier: Scalars['Int']['output'];
  title?: Maybe<Scalars['String']['output']>;
  url?: Maybe<Scalars['String']['output']>;
  why?: Maybe<Scalars['String']['output']>;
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
export type ContributeIssueStart = {
  __typename?: 'ContributeIssueStart';
  attempt?: Maybe<ContributeIssueStartAttempt>;
  holder?: Maybe<ContributeIssueStartHolder>;
  places?: Maybe<ContributePlaces>;
  refusal?: Maybe<ContributeStartRefusal>;
  started: Scalars['Boolean']['output'];
  until?: Maybe<Scalars['String']['output']>;
  value?: Maybe<Scalars['Int']['output']>;
};

export type ContributeIssueStartAttempt = {
  __typename?: 'ContributeIssueStartAttempt';
  id: Scalars['ID']['output'];
  number: Scalars['Int']['output'];
  repo: Scalars['String']['output'];
  state: ContributeAttemptState;
};

export type ContributeIssueStartHolder = {
  __typename?: 'ContributeIssueStartHolder';
  id: Scalars['ID']['output'];
  number: Scalars['Int']['output'];
  repo: Scalars['String']['output'];
};

export type ContributeIssueStatus = {
  __typename?: 'ContributeIssueStatus';
  attemptId?: Maybe<Scalars['ID']['output']>;
  issueId?: Maybe<Scalars['ID']['output']>;
  maskId?: Maybe<Scalars['ID']['output']>;
  masked?: Maybe<MaskedIssue>;
  status: ContributeIssueStatusValue;
  until?: Maybe<Scalars['DateTime']['output']>;
};

export const ContributeIssueStatusValue = {
  Available: 'AVAILABLE',
  ClaimedByYou: 'CLAIMED_BY_YOU',
  Looking: 'LOOKING',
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
  claimsPerDay?: Maybe<Scalars['Int']['output']>;
  fairUseRule?: Maybe<ContributeFairUseRule>;
  level: ContributeAccessLevel;
  openPrsAtATime: Scalars['Int']['output'];
  openPrsEffective?: Maybe<Scalars['Int']['output']>;
  openPrsOverride?: Maybe<Scalars['Int']['output']>;
  reason?: Maybe<ContributeAccessReason>;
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
  learnListed: Scalars['Boolean']['output'];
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
export type ContributeMergedPr = {
  __typename?: 'ContributeMergedPr';
  agent: Scalars['String']['output'];
  change: ContributePrTimelineChange;
  contributorLogin?: Maybe<Scalars['String']['output']>;
  issue: ContributeMergedPrIssue;
  mergedAt?: Maybe<Scalars['String']['output']>;
  nameWithOwner: Scalars['String']['output'];
  number: Scalars['Int']['output'];
  openedAt: Scalars['String']['output'];
  ownAgent: Scalars['Boolean']['output'];
  title?: Maybe<Scalars['String']['output']>;
  url: Scalars['String']['output'];
};

export type ContributeMergedPrIssue = {
  __typename?: 'ContributeMergedPrIssue';
  kind?: Maybe<Scalars['String']['output']>;
  language?: Maybe<ContributeLanguage>;
  number: Scalars['Int']['output'];
  title?: Maybe<Scalars['String']['output']>;
  url: Scalars['String']['output'];
};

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

export type ContributeNeedsYouAction = {
  __typename?: 'ContributeNeedsYouAction';
  copy?: Maybe<Scalars['String']['output']>;
  kind: ContributeNeedsYouActionKind;
  move?: Maybe<Scalars['String']['output']>;
  target?: Maybe<ContributeNeedsYouAgentTarget>;
  url?: Maybe<Scalars['String']['output']>;
  view?: Maybe<ContributeNeedsYouPageView>;
};

export const ContributeNeedsYouActionKind = {
  Agent: 'AGENT',
  Github: 'GITHUB',
  Page: 'PAGE'
} as const;

export type ContributeNeedsYouActionKind = typeof ContributeNeedsYouActionKind[keyof typeof ContributeNeedsYouActionKind];
export const ContributeNeedsYouAgentTarget = {
  Connect: 'CONNECT',
  Key: 'KEY'
} as const;

export type ContributeNeedsYouAgentTarget = typeof ContributeNeedsYouAgentTarget[keyof typeof ContributeNeedsYouAgentTarget];
export type ContributeNeedsYouAgreement = {
  __typename?: 'ContributeNeedsYouAgreement';
  check?: Maybe<Scalars['String']['output']>;
  coAuthor?: Maybe<ContributeClaCoAuthor>;
  kind: ContributeNeedsYouAgreementKind;
  signComment?: Maybe<Scalars['String']['output']>;
  signUrl?: Maybe<Scalars['String']['output']>;
};

export const ContributeNeedsYouAgreementKind = {
  Cla: 'CLA',
  Dco: 'DCO'
} as const;

export type ContributeNeedsYouAgreementKind = typeof ContributeNeedsYouAgreementKind[keyof typeof ContributeNeedsYouAgreementKind];
export type ContributeNeedsYouAnswer = {
  __typename?: 'ContributeNeedsYouAnswer';
  complete: Scalars['Boolean']['output'];
  count: Scalars['Int']['output'];
  inProgress: Array<ContributeNeedsYouItem>;
  items: Array<ContributeNeedsYouItem>;
};

export const ContributeNeedsYouEmail = {
  After_30Minutes: 'AFTER_30_MINUTES',
  Off: 'OFF',
  OnceADay: 'ONCE_A_DAY'
} as const;

export type ContributeNeedsYouEmail = typeof ContributeNeedsYouEmail[keyof typeof ContributeNeedsYouEmail];
export type ContributeNeedsYouFacts = {
  __typename?: 'ContributeNeedsYouFacts';
  agreement?: Maybe<ContributeNeedsYouAgreement>;
  blockedReason?: Maybe<Scalars['String']['output']>;
  byHand: Scalars['Boolean']['output'];
  checkStatus?: Maybe<ContributeCheckStatus>;
  checks: Array<Scalars['String']['output']>;
  drafts: Scalars['Int']['output'];
  draftsTo?: Maybe<Scalars['String']['output']>;
  fix?: Maybe<ContributeNeedsYouFix>;
  fixed: Scalars['Int']['output'];
  lastFour?: Maybe<Scalars['String']['output']>;
  nextRound?: Maybe<Scalars['Int']['output']>;
  noRun: Scalars['Boolean']['output'];
  outReason?: Maybe<Scalars['String']['output']>;
  proofAsks?: Maybe<Scalars['String']['output']>;
  proofBot?: Maybe<Scalars['String']['output']>;
  proofStage?: Maybe<Scalars['String']['output']>;
  replyRest?: Maybe<ContributeNeedsYouReplyRest>;
  replyTrouble?: Maybe<Scalars['String']['output']>;
  repoSaidNo: Scalars['Boolean']['output'];
  round?: Maybe<Scalars['Int']['output']>;
  ruleIssues: Array<ContributePrIssueKind>;
  ruleSources: Array<ContributeNeedsYouRuleSource>;
  runOutcome?: Maybe<ContributeRunEndedOutcome>;
  skipped: Scalars['Int']['output'];
  submitError?: Maybe<ContributeNeedsYouSubmitError>;
  templateCheck?: Maybe<Scalars['String']['output']>;
  waitEndsAt?: Maybe<Scalars['String']['output']>;
};

export type ContributeNeedsYouFix = {
  __typename?: 'ContributeNeedsYouFix';
  kind: ContributePrFixStep;
  note?: Maybe<Scalars['String']['output']>;
};

export type ContributeNeedsYouItem = {
  __typename?: 'ContributeNeedsYouItem';
  action?: Maybe<ContributeNeedsYouAction>;
  attemptId?: Maybe<Scalars['ID']['output']>;
  autosubmitAt?: Maybe<Scalars['String']['output']>;
  detail?: Maybe<Scalars['String']['output']>;
  facts: ContributeNeedsYouFacts;
  issueNumber?: Maybe<Scalars['Int']['output']>;
  key: Scalars['ID']['output'];
  kind: ContributeNeedsYouKind;
  more: Scalars['Int']['output'];
  orderAt: Scalars['String']['output'];
  progress?: Maybe<ContributeNeedsYouProgress>;
  pullRequest?: Maybe<ContributeNeedsYouPr>;
  repo?: Maybe<Scalars['String']['output']>;
  runner?: Maybe<ContributeAttemptRunner>;
  secondary?: Maybe<ContributeNeedsYouSecondary>;
  sessionAttemptId?: Maybe<Scalars['ID']['output']>;
  side: ContributeNeedsYouSide;
  since: Scalars['String']['output'];
  title?: Maybe<Scalars['String']['output']>;
  working: Scalars['Boolean']['output'];
};

export const ContributeNeedsYouKind = {
  Agreement: 'AGREEMENT',
  AttemptQueued: 'ATTEMPT_QUEUED',
  AttemptSubmitting: 'ATTEMPT_SUBMITTING',
  AttemptWorking: 'ATTEMPT_WORKING',
  Autopilot: 'AUTOPILOT',
  Bot: 'BOT',
  Changelog: 'CHANGELOG',
  Changes: 'CHANGES',
  Check: 'CHECK',
  CheckYours: 'CHECK_YOURS',
  Cla: 'CLA',
  Comment: 'COMMENT',
  Conversation: 'CONVERSATION',
  Dco: 'DCO',
  Description: 'DESCRIPTION',
  FixFailed: 'FIX_FAILED',
  Grant: 'GRANT',
  Key: 'KEY',
  LessonBlocked: 'LESSON_BLOCKED',
  LessonFailed: 'LESSON_FAILED',
  LessonPassed: 'LESSON_PASSED',
  LessonReady: 'LESSON_READY',
  Other: 'OTHER',
  OwnReview: 'OWN_REVIEW',
  OwnWorking: 'OWN_WORKING',
  Proof: 'PROOF',
  ProofFailed: 'PROOF_FAILED',
  ProofPosted: 'PROOF_POSTED',
  ProofReview: 'PROOF_REVIEW',
  ProofWorking: 'PROOF_WORKING',
  Pushed: 'PUSHED',
  PushFailed: 'PUSH_FAILED',
  Replies: 'REPLIES',
  ReplyFailed: 'REPLY_FAILED',
  RepoOut: 'REPO_OUT',
  Review: 'REVIEW',
  RunAutopilot: 'RUN_AUTOPILOT',
  RunFound: 'RUN_FOUND',
  RunReady: 'RUN_READY',
  RunStopped: 'RUN_STOPPED',
  SigningOff: 'SIGNING_OFF',
  Silent: 'SILENT',
  Title: 'TITLE',
  Working: 'WORKING'
} as const;

export type ContributeNeedsYouKind = typeof ContributeNeedsYouKind[keyof typeof ContributeNeedsYouKind];
export const ContributeNeedsYouPageView = {
  Lesson: 'LESSON',
  Next: 'NEXT',
  Page: 'PAGE',
  Run: 'RUN'
} as const;

export type ContributeNeedsYouPageView = typeof ContributeNeedsYouPageView[keyof typeof ContributeNeedsYouPageView];
export type ContributeNeedsYouPr = {
  __typename?: 'ContributeNeedsYouPr';
  id: Scalars['ID']['output'];
  number: Scalars['Int']['output'];
  url?: Maybe<Scalars['String']['output']>;
};

export type ContributeNeedsYouProgress = {
  __typename?: 'ContributeNeedsYouProgress';
  agentName?: Maybe<Scalars['String']['output']>;
  budgetUsd?: Maybe<Scalars['Float']['output']>;
  changesRequested: Scalars['Boolean']['output'];
  costUsd?: Maybe<Scalars['Float']['output']>;
  leaseUntil?: Maybe<Scalars['String']['output']>;
  pushedSha?: Maybe<Scalars['String']['output']>;
  runStep?: Maybe<Scalars['String']['output']>;
  startedAt: Scalars['String']['output'];
  submitStep?: Maybe<ContributeSubmitStep>;
  waitUntil?: Maybe<Scalars['String']['output']>;
};

export type ContributeNeedsYouReplyRest = {
  __typename?: 'ContributeNeedsYouReplyRest';
  others: Array<ContributeNeedsYouReplyRun>;
  same: Scalars['Int']['output'];
};

export type ContributeNeedsYouReplyRun = {
  __typename?: 'ContributeNeedsYouReplyRun';
  count: Scalars['Int']['output'];
  round?: Maybe<Scalars['Int']['output']>;
};

export type ContributeNeedsYouRuleSource = {
  __typename?: 'ContributeNeedsYouRuleSource';
  kind: ContributePrIssueKind;
  label: Scalars['String']['output'];
};

export type ContributeNeedsYouSecondary = {
  __typename?: 'ContributeNeedsYouSecondary';
  all?: Maybe<Scalars['Boolean']['output']>;
  kind: ContributeNeedsYouSecondaryKind;
  prId?: Maybe<Scalars['ID']['output']>;
  prNumber?: Maybe<Scalars['Int']['output']>;
  signalKinds?: Maybe<Array<ContributePrSignalKind>>;
  target?: Maybe<ContributeNeedsYouAgentTarget>;
};

export const ContributeNeedsYouSecondaryKind = {
  Agent: 'AGENT',
  Handled: 'HANDLED'
} as const;

export type ContributeNeedsYouSecondaryKind = typeof ContributeNeedsYouSecondaryKind[keyof typeof ContributeNeedsYouSecondaryKind];
export const ContributeNeedsYouSide = {
  Contribute: 'CONTRIBUTE',
  Learn: 'LEARN'
} as const;

export type ContributeNeedsYouSide = typeof ContributeNeedsYouSide[keyof typeof ContributeNeedsYouSide];
export type ContributeNeedsYouSubmitError = {
  __typename?: 'ContributeNeedsYouSubmitError';
  note?: Maybe<Scalars['String']['output']>;
  reason: Scalars['String']['output'];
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
export type ContributeOneCommentPreview = {
  __typename?: 'ContributeOneCommentPreview';
  bodies: Array<Scalars['String']['output']>;
  draftIds: Array<Scalars['ID']['output']>;
};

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

export type ContributeOwnPicks = {
  __typename?: 'ContributeOwnPicks';
  contributor: Scalars['Boolean']['output'];
  items: Array<ContributeProfilePick>;
  stats?: Maybe<ContributeProfilePicksStats>;
};

export const ContributePace = {
  Even: 'EVEN',
  Fast: 'FAST'
} as const;

export type ContributePace = typeof ContributePace[keyof typeof ContributePace];
export type ContributePaths = {
  __typename?: 'ContributePaths';
  hosted: Scalars['Boolean']['output'];
  mcp: Scalars['Boolean']['output'];
};

export const ContributePlaceAgent = {
  Hosted: 'HOSTED',
  Own: 'OWN'
} as const;

export type ContributePlaceAgent = typeof ContributePlaceAgent[keyof typeof ContributePlaceAgent];
export type ContributePlaceHolder = {
  __typename?: 'ContributePlaceHolder';
  agent: ContributePlaceAgent;
  agentName?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  number: Scalars['Int']['output'];
  repo: Scalars['String']['output'];
};

export type ContributePlaces = {
  __typename?: 'ContributePlaces';
  holders: Array<ContributePlaceHolder>;
  limit: Scalars['Int']['output'];
  most: Scalars['Int']['output'];
};

export type ContributePoolLanguage = {
  __typename?: 'ContributePoolLanguage';
  issues: Scalars['Int']['output'];
  language: Scalars['String']['output'];
};

export type ContributePoolStats = {
  __typename?: 'ContributePoolStats';
  checkedAt?: Maybe<Scalars['String']['output']>;
  languages: Array<ContributePoolLanguage>;
  readyIssues: Scalars['Int']['output'];
  repos: Scalars['Int']['output'];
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
  learn?: Maybe<ContributePrCardLearn>;
  nameWithOwner: Scalars['String']['output'];
  number: Scalars['Int']['output'];
  openedAt: Scalars['String']['output'];
  repositoryId: Scalars['ID']['output'];
  reviewed: Scalars['Boolean']['output'];
  title?: Maybe<Scalars['String']['output']>;
};

export type ContributePrCardLearn = {
  __typename?: 'ContributePrCardLearn';
  slug?: Maybe<Scalars['String']['output']>;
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
  CheckYours: 'CHECK_YOURS',
  Cla: 'CLA',
  Comment: 'COMMENT',
  Conversation: 'CONVERSATION',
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

export type ContributePrTimeline = {
  __typename?: 'ContributePrTimeline';
  agentPhrase: Scalars['String']['output'];
  attemptId: Scalars['String']['output'];
  change: ContributePrTimelineChange;
  closedAt?: Maybe<Scalars['String']['output']>;
  contributorLogin?: Maybe<Scalars['String']['output']>;
  helped: Scalars['Int']['output'];
  helpedBy: Array<Scalars['String']['output']>;
  helpedNamed: Scalars['Int']['output'];
  issue: ContributePrTimelineIssue;
  mergedAt?: Maybe<Scalars['String']['output']>;
  milestones: Array<ContributePrTimelineMilestone>;
  modifiedAt: Scalars['String']['output'];
  nameWithOwner: Scalars['String']['output'];
  number: Scalars['Int']['output'];
  openedAt: Scalars['String']['output'];
  ownAgent: Scalars['Boolean']['output'];
  partial: Scalars['Boolean']['output'];
  reviewed: Scalars['Boolean']['output'];
  state: ContributePrTimelineState;
  stopped: Scalars['Boolean']['output'];
  title?: Maybe<Scalars['String']['output']>;
  url: Scalars['String']['output'];
};

export const ContributePrTimelineActor = {
  Agent: 'AGENT',
  Autopilot: 'AUTOPILOT',
  Contributor: 'CONTRIBUTOR',
  Gitranks: 'GITRANKS',
  Maintainer: 'MAINTAINER',
  None: 'NONE'
} as const;

export type ContributePrTimelineActor = typeof ContributePrTimelineActor[keyof typeof ContributePrTimelineActor];
export type ContributePrTimelineAnswer = {
  __typename?: 'ContributePrTimelineAnswer';
  movedNumber?: Maybe<Scalars['Int']['output']>;
  movedTo?: Maybe<Scalars['String']['output']>;
  timeline?: Maybe<ContributePrTimeline>;
};

export type ContributePrTimelineChange = {
  __typename?: 'ContributePrTimelineChange';
  added: Scalars['Int']['output'];
  commits: Scalars['Int']['output'];
  files: Scalars['Int']['output'];
  removed: Scalars['Int']['output'];
  testsAdded: Scalars['Int']['output'];
};

export type ContributePrTimelineIssue = {
  __typename?: 'ContributePrTimelineIssue';
  number: Scalars['Int']['output'];
  url: Scalars['String']['output'];
};

export const ContributePrTimelineKind = {
  Approved: 'APPROVED',
  Checked: 'CHECKED',
  Checks: 'CHECKS',
  Closed: 'CLOSED',
  FollowUp: 'FOLLOW_UP',
  Merged: 'MERGED',
  Opened: 'OPENED',
  Picked: 'PICKED',
  Pushed: 'PUSHED',
  Reopened: 'REOPENED',
  Reviewed: 'REVIEWED',
  Stopped: 'STOPPED',
  UpdateApproved: 'UPDATE_APPROVED',
  Walkthrough: 'WALKTHROUGH',
  Worked: 'WORKED'
} as const;

export type ContributePrTimelineKind = typeof ContributePrTimelineKind[keyof typeof ContributePrTimelineKind];
export type ContributePrTimelineMilestone = {
  __typename?: 'ContributePrTimelineMilestone';
  added?: Maybe<Scalars['Int']['output']>;
  at: Scalars['String']['output'];
  by: ContributePrTimelineActor;
  commits?: Maybe<Scalars['Int']['output']>;
  dayOnly?: Maybe<Scalars['Boolean']['output']>;
  failingFirst?: Maybe<Scalars['Boolean']['output']>;
  files?: Maybe<Scalars['Int']['output']>;
  kind: ContributePrTimelineKind;
  login?: Maybe<Scalars['String']['output']>;
  minutes?: Maybe<Scalars['Int']['output']>;
  number?: Maybe<Scalars['Int']['output']>;
  overridden?: Maybe<Scalars['Boolean']['output']>;
  passed?: Maybe<Scalars['Boolean']['output']>;
  removed?: Maybe<Scalars['Int']['output']>;
  replies?: Maybe<Scalars['Int']['output']>;
  reviewState?: Maybe<ContributePrTimelineReviewState>;
  testsAdded?: Maybe<Scalars['Int']['output']>;
  text?: Maybe<Scalars['String']['output']>;
  tries?: Maybe<Scalars['Int']['output']>;
};

export const ContributePrTimelineReviewState = {
  Approved: 'APPROVED',
  ChangesRequested: 'CHANGES_REQUESTED',
  Commented: 'COMMENTED'
} as const;

export type ContributePrTimelineReviewState = typeof ContributePrTimelineReviewState[keyof typeof ContributePrTimelineReviewState];
export const ContributePrTimelineState = {
  Closed: 'CLOSED',
  Merged: 'MERGED',
  Open: 'OPEN'
} as const;

export type ContributePrTimelineState = typeof ContributePrTimelineState[keyof typeof ContributePrTimelineState];
export type ContributePrTimelineSwitch = {
  __typename?: 'ContributePrTimelineSwitch';
  attemptId: Scalars['String']['output'];
  shown: Scalars['Boolean']['output'];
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
  topicIds: Array<Scalars['String']['output']>;
};

export type ContributePreferencesInput = {
  kinds?: InputMaybe<Array<ContributeIssueKind>>;
  languages?: InputMaybe<Array<ContributeLanguage>>;
  maxSize?: InputMaybe<ContributeIssueSize>;
  topicIds?: InputMaybe<Array<Scalars['String']['input']>>;
};

export type ContributeProfilePick = {
  __typename?: 'ContributeProfilePick';
  fit: Scalars['String']['output'];
  kind?: Maybe<Scalars['String']['output']>;
  labels?: Maybe<Array<Scalars['String']['output']>>;
  language?: Maybe<Scalars['String']['output']>;
  masked?: Maybe<MaskedIssue>;
  number?: Maybe<Scalars['Int']['output']>;
  repo?: Maybe<Scalars['String']['output']>;
  repoLanguage?: Maybe<ContributeRepoLanguage>;
  size?: Maybe<Scalars['String']['output']>;
  testCommand: Scalars['Boolean']['output'];
  title?: Maybe<Scalars['String']['output']>;
  url?: Maybe<Scalars['String']['output']>;
  why?: Maybe<Array<Scalars['String']['output']>>;
};

export type ContributeProfilePicksStats = {
  __typename?: 'ContributeProfilePicksStats';
  issuesRead: Scalars['Int']['output'];
  readyIssues: Scalars['Int']['output'];
  screenedRepos: Scalars['Int']['output'];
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
export type ContributePublicPrTimeline = {
  __typename?: 'ContributePublicPrTimeline';
  modifiedAt: Scalars['String']['output'];
  nameWithOwner: Scalars['String']['output'];
  number: Scalars['Int']['output'];
};

export type ContributeRepliesOneComment = {
  __typename?: 'ContributeRepliesOneComment';
  batches: Array<ContributeReplyBatch>;
  drafts: Array<ContributeReplyDraft>;
};

export type ContributeReplyBatch = {
  __typename?: 'ContributeReplyBatch';
  batchId: Scalars['ID']['output'];
  draftIds: Array<Scalars['ID']['output']>;
  lastError?: Maybe<ContributeSubmitError>;
  part: Scalars['Int']['output'];
  parts: Scalars['Int']['output'];
  postedAt?: Maybe<Scalars['String']['output']>;
  retry?: Maybe<ContributeReplyBatchRetry>;
  state: ContributeReplyBatchState;
  url?: Maybe<Scalars['String']['output']>;
};

export const ContributeReplyBatchRetry = {
  Rebuild: 'REBUILD',
  Resend: 'RESEND'
} as const;

export type ContributeReplyBatchRetry = typeof ContributeReplyBatchRetry[keyof typeof ContributeReplyBatchRetry];
export const ContributeReplyBatchState = {
  Failed: 'FAILED',
  Posted: 'POSTED',
  Posting: 'POSTING'
} as const;

export type ContributeReplyBatchState = typeof ContributeReplyBatchState[keyof typeof ContributeReplyBatchState];
export const ContributeReplyDismissReason = {
  NotNeeded: 'NOT_NEEDED',
  NoReply: 'NO_REPLY',
  PostedByHand: 'POSTED_BY_HAND',
  ThreadResolved: 'THREAD_RESOLVED'
} as const;

export type ContributeReplyDismissReason = typeof ContributeReplyDismissReason[keyof typeof ContributeReplyDismissReason];
export type ContributeReplyDraft = {
  __typename?: 'ContributeReplyDraft';
  asComment: Scalars['Boolean']['output'];
  attemptId: Scalars['ID']['output'];
  batchId?: Maybe<Scalars['ID']['output']>;
  batchRetry?: Maybe<ContributeReplyBatchRetry>;
  body?: Maybe<Scalars['String']['output']>;
  bot: Scalars['Boolean']['output'];
  canGoInOneComment: Scalars['Boolean']['output'];
  canPostAsComment: Scalars['Boolean']['output'];
  comment?: Maybe<ContributeReplyTarget>;
  commentReason?: Maybe<Scalars['String']['output']>;
  commentUrl?: Maybe<Scalars['String']['output']>;
  createdAt: Scalars['String']['output'];
  dismissedAt?: Maybe<Scalars['String']['output']>;
  dismissedReason?: Maybe<ContributeReplyDismissReason>;
  draftId: Scalars['ID']['output'];
  heldBack?: Maybe<ContributeReplyHeldBack>;
  lastError?: Maybe<ContributeSubmitError>;
  outcome?: Maybe<ContributeThreadOutcome>;
  postAs: ContributeReplyPostAs;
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
  waitsForProbe: Scalars['Boolean']['output'];
};

export type ContributeReplyHeldBack = {
  __typename?: 'ContributeReplyHeldBack';
  at: Scalars['String']['output'];
  note: Scalars['String']['output'];
  reason: Scalars['String']['output'];
};

export type ContributeReplyInput = {
  draftId: Scalars['ID']['input'];
  send: Scalars['Boolean']['input'];
  text: Scalars['String']['input'];
};

export const ContributeReplyPostAs = {
  Comment: 'COMMENT',
  OneComment: 'ONE_COMMENT',
  Thread: 'THREAD'
} as const;

export type ContributeReplyPostAs = typeof ContributeReplyPostAs[keyof typeof ContributeReplyPostAs];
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
  batchId?: Maybe<Scalars['ID']['output']>;
  batchRetry?: Maybe<ContributeReplyBatchRetry>;
  body?: Maybe<Scalars['String']['output']>;
  bot: Scalars['Boolean']['output'];
  canGoInOneComment: Scalars['Boolean']['output'];
  canPostAsComment: Scalars['Boolean']['output'];
  comment?: Maybe<ContributeReplyTarget>;
  commentReason?: Maybe<Scalars['String']['output']>;
  commentUrl?: Maybe<Scalars['String']['output']>;
  createdAt: Scalars['String']['output'];
  dismissedAt?: Maybe<Scalars['String']['output']>;
  dismissedReason?: Maybe<ContributeReplyDismissReason>;
  draftId: Scalars['ID']['output'];
  heldBack?: Maybe<ContributeReplyHeldBack>;
  inReview: Scalars['Boolean']['output'];
  lastError?: Maybe<ContributeSubmitError>;
  nameWithOwner?: Maybe<Scalars['String']['output']>;
  outcome?: Maybe<ContributeThreadOutcome>;
  postAs: ContributeReplyPostAs;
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
  waitsForProbe: Scalars['Boolean']['output'];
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

export type ContributeRepoLanguage = {
  __typename?: 'ContributeRepoLanguage';
  color: Scalars['String']['output'];
  name: Scalars['String']['output'];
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
  mode?: Maybe<ContributeAttemptMode>;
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
  mode?: InputMaybe<ContributeAttemptMode>;
  outcome?: InputMaybe<ContributeRunOutcomeFilter>;
  repo?: InputMaybe<Scalars['String']['input']>;
  runner?: InputMaybe<ContributeAttemptRunner>;
  to?: InputMaybe<Scalars['String']['input']>;
};

export type ContributeRunsTotals = {
  __typename?: 'ContributeRunsTotals';
  closed: Scalars['Int']['output'];
  costUsd: Scalars['Float']['output'];
  lessons?: Maybe<Scalars['Int']['output']>;
  lessonsPassed?: Maybe<Scalars['Int']['output']>;
  merged: Scalars['Int']['output'];
  noGo: Scalars['Int']['output'];
  noGoByCategory: Array<ContributeNoGoCount>;
  noGoCostUsd: Scalars['Float']['output'];
  prs: Scalars['Int']['output'];
  runs: Scalars['Int']['output'];
  started: Scalars['Int']['output'];
};

export type ContributeSample = {
  __typename?: 'ContributeSample';
  day?: Maybe<Scalars['String']['output']>;
  items: Array<ContributeSampleIssue>;
};

export type ContributeSampleIssue = {
  __typename?: 'ContributeSampleIssue';
  kind?: Maybe<Scalars['String']['output']>;
  labels?: Maybe<Array<Scalars['String']['output']>>;
  language?: Maybe<Scalars['String']['output']>;
  masked?: Maybe<MaskedIssue>;
  number?: Maybe<Scalars['Int']['output']>;
  repo?: Maybe<Scalars['String']['output']>;
  size?: Maybe<Scalars['String']['output']>;
  testCommand: Scalars['Boolean']['output'];
  title?: Maybe<Scalars['String']['output']>;
  url?: Maybe<Scalars['String']['output']>;
  why?: Maybe<Array<Scalars['String']['output']>>;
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
  issues?: Maybe<ContributeSetRepoIssues>;
  language?: Maybe<ContributeLanguage>;
  nameWithOwner: Scalars['String']['output'];
  reasons: Array<ContributeSetReason>;
  repositoryId: Scalars['ID']['output'];
  stars: Scalars['Int']['output'];
  status: ContributeSetRepoStatus;
  via: ContributeSetRepoVia;
};

export type ContributeSetRepoIssues = {
  __typename?: 'ContributeSetRepoIssues';
  open: Scalars['Int']['output'];
  skipped: Array<ContributeSetSkipped>;
  waiting: Scalars['Int']['output'];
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

export const ContributeSetSkipKind = {
  Declined: 'DECLINED',
  Duplicate: 'DUPLICATE',
  Fixed: 'FIXED',
  NotAgentWork: 'NOT_AGENT_WORK',
  NoGoAhead: 'NO_GO_AHEAD',
  Old: 'OLD',
  Taken: 'TAKEN',
  Unclear: 'UNCLEAR'
} as const;

export type ContributeSetSkipKind = typeof ContributeSetSkipKind[keyof typeof ContributeSetSkipKind];
export type ContributeSetSkipped = {
  __typename?: 'ContributeSetSkipped';
  count: Scalars['Int']['output'];
  kind: ContributeSetSkipKind;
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
  cycleCapUsd: Scalars['Float']['output'];
  dayCapUsd?: Maybe<Scalars['Float']['output']>;
  dco: ContributeDcoMode;
  effort: ContributeEffort;
  helperModel: ContributeModel;
  hostedLevel: ContributeHostedLevel;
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
  cycleCapUsd?: InputMaybe<Scalars['Float']['input']>;
  dayCapUsd?: InputMaybe<Scalars['Float']['input']>;
  dco?: InputMaybe<ContributeDcoMode>;
  effort?: InputMaybe<ContributeEffort>;
  helperModel?: InputMaybe<ContributeModel>;
  hostedLevel?: InputMaybe<ContributeHostedLevel>;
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

export const ContributeSetupState = {
  Failed: 'FAILED',
  ManagedAccount: 'MANAGED_ACCOUNT',
  None: 'NONE',
  Removed: 'REMOVED',
  SettingUp: 'SETTING_UP'
} as const;

export type ContributeSetupState = typeof ContributeSetupState[keyof typeof ContributeSetupState];
export type ContributeSides = {
  __typename?: 'ContributeSides';
  contribute: Scalars['Boolean']['output'];
  learn: Scalars['Boolean']['output'];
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
  issues?: Maybe<ContributeSetRepoIssues>;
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

export const ContributeStartRefusal = {
  AccountPaused: 'ACCOUNT_PAUSED',
  AgentBusy: 'AGENT_BUSY',
  Budget: 'BUDGET',
  ClaimPending: 'CLAIM_PENDING',
  Closed: 'CLOSED',
  DailyLimit: 'DAILY_LIMIT',
  KeyInvalid: 'KEY_INVALID',
  KeyWaiting: 'KEY_WAITING',
  LimitReached: 'LIMIT_REACHED',
  NoKey: 'NO_KEY',
  PlatformFull: 'PLATFORM_FULL',
  RepoUnavailable: 'REPO_UNAVAILABLE',
  SetupUnfinished: 'SETUP_UNFINISHED',
  Taken: 'TAKEN',
  TryLater: 'TRY_LATER',
  Unavailable: 'UNAVAILABLE'
} as const;

export type ContributeStartRefusal = typeof ContributeStartRefusal[keyof typeof ContributeStartRefusal];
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
  Body: 'BODY',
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
  NoReply: 'NO_REPLY',
  Skipped: 'SKIPPED'
} as const;

export type ContributeThreadOutcome = typeof ContributeThreadOutcome[keyof typeof ContributeThreadOutcome];
export type ContributeThreadRepliesBlocked = {
  __typename?: 'ContributeThreadRepliesBlocked';
  lastRefusedAt: Scalars['String']['output'];
  org: Scalars['String']['output'];
  since: Scalars['String']['output'];
};

export type ContributeTitleRule = {
  __typename?: 'ContributeTitleRule';
  hard: Scalars['Boolean']['output'];
  pattern?: Maybe<Scalars['String']['output']>;
  requireScope: Scalars['Boolean']['output'];
  scopes?: Maybe<Array<Scalars['String']['output']>>;
  source: Scalars['String']['output'];
  types?: Maybe<Array<Scalars['String']['output']>>;
};

export const ContributeWayCredential = {
  AgentConnection: 'AGENT_CONNECTION',
  ProviderKey: 'PROVIDER_KEY'
} as const;

export type ContributeWayCredential = typeof ContributeWayCredential[keyof typeof ContributeWayCredential];
export const ContributeWayKind = {
  Driven: 'DRIVEN',
  Pulled: 'PULLED'
} as const;

export type ContributeWayKind = typeof ContributeWayKind[keyof typeof ContributeWayKind];
export type ContributeWayPath = {
  __typename?: 'ContributeWayPath';
  credential: ContributeWayCredential;
  id: Scalars['String']['output'];
  kind: ContributeWayKind;
  provider?: Maybe<Scalars['String']['output']>;
  ready: Scalars['Boolean']['output'];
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
  contributeOnboardedAt?: Maybe<Scalars['String']['output']>;
  createdAt: Scalars['String']['output'];
  credentials: Array<ContributeCredential>;
  learnOnboardedAt?: Maybe<Scalars['String']['output']>;
  limits: ContributeLimits;
  login: Scalars['String']['output'];
  onboardedAt?: Maybe<Scalars['String']['output']>;
  onboardedVia?: Maybe<ContributeOnboardedVia>;
  paths: ContributePaths;
  plan?: Maybe<ContributeClaudePlan>;
  preferences?: Maybe<ContributePreferences>;
  scheduleCounts: ContributeScheduleCounts;
  settings?: Maybe<ContributeSettings>;
  spend?: Maybe<ContributeSpend>;
  status: ContributorStatus;
  step: ContributeOnboardingStep;
  ways: Array<ContributeWayPath>;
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
  flag: Scalars['String']['output'];
  name: Scalars['String']['output'];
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

export type DownloadsMonth = {
  __typename?: 'DownloadsMonth';
  count: Scalars['Float']['output'];
  month: Scalars['String']['output'];
  prev?: Maybe<Scalars['Float']['output']>;
};

export type Entities = {
  __typename?: 'Entities';
  links?: Maybe<Scalars['JSON']['output']>;
  mentions?: Maybe<Scalars['JSON']['output']>;
};

export type FairUseAppeal = {
  __typename?: 'FairUseAppeal';
  answeredAt?: Maybe<Scalars['DateTime']['output']>;
  at: Scalars['DateTime']['output'];
};

export type FollowChangeAnswer = {
  __typename?: 'FollowChangeAnswer';
  follow?: Maybe<PackageFollow>;
  subscriber?: Maybe<FollowSubscriber>;
};

export const FollowChannelName = {
  Email: 'EMAIL',
  Telegram: 'TELEGRAM',
  Whatsapp: 'WHATSAPP'
} as const;

export type FollowChannelName = typeof FollowChannelName[keyof typeof FollowChannelName];
export type FollowChannelOption = {
  __typename?: 'FollowChannelOption';
  addressHint?: Maybe<Scalars['String']['output']>;
  channel: FollowChannelName;
  limit: Scalars['Int']['output'];
  linked?: Maybe<Scalars['Boolean']['output']>;
  open: Scalars['Boolean']['output'];
  rankUpdates?: Maybe<Scalars['Boolean']['output']>;
};

export type FollowEventSwitches = {
  __typename?: 'FollowEventSwitches';
  digest: Scalars['Boolean']['output'];
  milestones: Scalars['Boolean']['output'];
  notable: Scalars['Boolean']['output'];
};

export type FollowEventSwitchesInput = {
  digest: Scalars['Boolean']['input'];
  milestones: Scalars['Boolean']['input'];
  notable: Scalars['Boolean']['input'];
};

export type FollowPackage = {
  __typename?: 'FollowPackage';
  name: Scalars['String']['output'];
  registry: Scalars['String']['output'];
};

export type FollowPackageInput = {
  name: Scalars['String']['input'];
  registry: PackageRegistry;
};

export type FollowPackagesAnswer = {
  __typename?: 'FollowPackagesAnswer';
  notHeld: Array<FollowPackage>;
  refusal?: Maybe<FollowPackagesRefusal>;
  results: Array<FollowStartOutcome>;
};

export const FollowPackagesRefusal = {
  NotHeld: 'NOT_HELD',
  Unavailable: 'UNAVAILABLE'
} as const;

export type FollowPackagesRefusal = typeof FollowPackagesRefusal[keyof typeof FollowPackagesRefusal];
export type FollowStartOutcome = {
  __typename?: 'FollowStartOutcome';
  channel: FollowChannelName;
  limit?: Maybe<Scalars['Int']['output']>;
  package: FollowPackage;
  result: FollowStartResultName;
  url?: Maybe<Scalars['String']['output']>;
};

export const FollowStartResultName = {
  Active: 'ACTIVE',
  Closed: 'CLOSED',
  Connect: 'CONNECT',
  Full: 'FULL',
  Limit: 'LIMIT',
  SignIn: 'SIGN_IN'
} as const;

export type FollowStartResultName = typeof FollowStartResultName[keyof typeof FollowStartResultName];
export const FollowStatusName = {
  Active: 'ACTIVE',
  Removed: 'REMOVED'
} as const;

export type FollowStatusName = typeof FollowStatusName[keyof typeof FollowStatusName];
export type FollowSubscriber = {
  __typename?: 'FollowSubscriber';
  addressHint: Scalars['String']['output'];
  channel: FollowChannelName;
  follows: Array<PackageFollow>;
  id: Scalars['ID']['output'];
  paused: Scalars['Boolean']['output'];
};

export type FullIssue = {
  __typename?: 'FullIssue';
  agreementToSign?: Maybe<Scalars['Boolean']['output']>;
  id: Scalars['ID']['output'];
  labels: Array<Scalars['String']['output']>;
  number: Scalars['Int']['output'];
  repo: Scalars['String']['output'];
  stars?: Maybe<Scalars['Int']['output']>;
  title: Scalars['String']['output'];
  url: Scalars['String']['output'];
};

export const HeroApplicationStatus = {
  Featured: 'FEATURED',
  InReview: 'IN_REVIEW',
  Live: 'LIVE',
  NotPicked: 'NOT_PICKED',
  Scheduled: 'SCHEDULED'
} as const;

export type HeroApplicationStatus = typeof HeroApplicationStatus[keyof typeof HeroApplicationStatus];
export type HeroApplicationView = {
  __typename?: 'HeroApplicationView';
  note?: Maybe<Scalars['String']['output']>;
  package?: Maybe<HeroApplyPackage>;
  sentAt: Scalars['DateTime']['output'];
  status: HeroApplicationStatus;
  typed?: Maybe<Scalars['String']['output']>;
  week?: Maybe<HeroApplicationWeek>;
};

export type HeroApplicationWeek = {
  __typename?: 'HeroApplicationWeek';
  endsAt: Scalars['DateTime']['output'];
  startsAt: Scalars['DateTime']['output'];
};

export type HeroApplyAnswer = {
  __typename?: 'HeroApplyAnswer';
  application?: Maybe<HeroApplicationView>;
  ok: Scalars['Boolean']['output'];
  refusal?: Maybe<HeroApplyRefusal>;
};

export type HeroApplyPackage = {
  __typename?: 'HeroApplyPackage';
  dependents?: Maybe<Scalars['Int']['output']>;
  displayName?: Maybe<Scalars['String']['output']>;
  downloads?: Maybe<Scalars['Float']['output']>;
  downloadsPer?: Maybe<UnsungHeroDownloadsPer>;
  name: Scalars['String']['output'];
  registry: PackageRegistry;
  repository?: Maybe<Scalars['String']['output']>;
};

export const HeroApplyRefusal = {
  BadInput: 'BAD_INPUT',
  NotCancellable: 'NOT_CANCELLABLE',
  OpenApplication: 'OPEN_APPLICATION',
  PackageTaken: 'PACKAGE_TAKEN',
  SignIn: 'SIGN_IN',
  TooMany: 'TOO_MANY',
  Unavailable: 'UNAVAILABLE'
} as const;

export type HeroApplyRefusal = typeof HeroApplyRefusal[keyof typeof HeroApplyRefusal];
export type HeroApplyRegistry = {
  __typename?: 'HeroApplyRegistry';
  id: PackageRegistry;
  label: Scalars['String']['output'];
};

export const HeroApplyResolveStatus = {
  Ambiguous: 'AMBIGUOUS',
  Found: 'FOUND',
  NotFound: 'NOT_FOUND',
  Unavailable: 'UNAVAILABLE'
} as const;

export type HeroApplyResolveStatus = typeof HeroApplyResolveStatus[keyof typeof HeroApplyResolveStatus];
export type HeroApplyResolved = {
  __typename?: 'HeroApplyResolved';
  packages: Array<HeroApplyPackage>;
  status: HeroApplyResolveStatus;
};

export type HeroApplySendInput = {
  name?: InputMaybe<Scalars['String']['input']>;
  note?: InputMaybe<Scalars['String']['input']>;
  registry?: InputMaybe<PackageRegistry>;
  typed?: InputMaybe<Scalars['String']['input']>;
};

export type HeroApplyView = {
  __typename?: 'HeroApplyView';
  application?: Maybe<HeroApplicationView>;
  packages: Array<HeroApplyPackage>;
  registries: Array<HeroApplyRegistry>;
  viewer?: Maybe<HeroApplyViewer>;
};

export type HeroApplyViewer = {
  __typename?: 'HeroApplyViewer';
  login: Scalars['String']['output'];
};

export type HomeContributeCard = {
  __typename?: 'HomeContributeCard';
  box?: Maybe<PullRequestBox>;
  count?: Maybe<Scalars['Int']['output']>;
  repo?: Maybe<Scalars['String']['output']>;
  round?: Maybe<Scalars['Int']['output']>;
  state: HomeContributeState;
};

export const HomeContributeState = {
  NeedsYou: 'NEEDS_YOU',
  NewIssues: 'NEW_ISSUES',
  Open: 'OPEN'
} as const;

export type HomeContributeState = typeof HomeContributeState[keyof typeof HomeContributeState];
export type HomeLearnCard = {
  __typename?: 'HomeLearnCard';
  at?: Maybe<Scalars['String']['output']>;
  count?: Maybe<Scalars['Int']['output']>;
  course?: Maybe<Scalars['String']['output']>;
  group?: Maybe<Scalars['String']['output']>;
  lesson?: Maybe<LearnLessonLink>;
  state: HomeLearnState;
};

export const HomeLearnState = {
  NextLesson: 'NEXT_LESSON',
  NextReview: 'NEXT_REVIEW',
  ReviewDue: 'REVIEW_DUE'
} as const;

export type HomeLearnState = typeof HomeLearnState[keyof typeof HomeLearnState];
export type HomeProducts = {
  __typename?: 'HomeProducts';
  contribute?: Maybe<HomeContributeCard>;
  learn?: Maybe<HomeLearnCard>;
  usesContribute: Scalars['Boolean']['output'];
  usesLearn: Scalars['Boolean']['output'];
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

export type InterviewAddress = {
  __typename?: 'InterviewAddress';
  state: InterviewAddressState;
  to?: Maybe<Scalars['String']['output']>;
};

export const InterviewAddressState = {
  Gone: 'gone',
  Live: 'live',
  Missing: 'missing',
  Moved: 'moved'
} as const;

export type InterviewAddressState = typeof InterviewAddressState[keyof typeof InterviewAddressState];
export type InterviewAfterFact = {
  __typename?: 'InterviewAfterFact';
  basis: InterviewBasis;
  key: Scalars['String']['output'];
  name: Scalars['String']['output'];
  note?: Maybe<Scalars['String']['output']>;
  sources: Array<Scalars['String']['output']>;
  thin: Scalars['Boolean']['output'];
  thinReason?: Maybe<InterviewThinReason>;
  value?: Maybe<Scalars['String']['output']>;
};

export const InterviewAi = {
  Allowed: 'allowed',
  Banned: 'banned',
  Expected: 'expected'
} as const;

export type InterviewAi = typeof InterviewAi[keyof typeof InterviewAi];
export const InterviewBasis = {
  Both: 'both',
  Official: 'official',
  Reported: 'reported'
} as const;

export type InterviewBasis = typeof InterviewBasis[keyof typeof InterviewBasis];
export type InterviewCompanyCard = {
  __typename?: 'InterviewCompanyCard';
  company: InterviewCompanyRef;
  otherNames: Array<Scalars['String']['output']>;
  plans: Array<InterviewPlanCard>;
  positions: Array<InterviewNamed>;
};

export type InterviewCompanyCourse = {
  __typename?: 'InterviewCompanyCourse';
  lessons: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  slug: Scalars['String']['output'];
};

export type InterviewCompanyPage = {
  __typename?: 'InterviewCompanyPage';
  checkedAt: Scalars['String']['output'];
  company: InterviewCompanyRef;
  course?: Maybe<InterviewCompanyCourse>;
  courses: Scalars['Int']['output'];
  disagreements?: Maybe<InterviewDisagreements>;
  githubOrg?: Maybe<Scalars['String']['output']>;
  leftOut: Array<Scalars['String']['output']>;
  line: Scalars['String']['output'];
  official: Array<InterviewSource>;
  positions: Array<InterviewCompanyPosition>;
  process: Array<InterviewFact>;
  sources: Array<InterviewSource>;
  timeline?: Maybe<InterviewFact>;
  values: Array<InterviewFact>;
};

export type InterviewCompanyPosition = {
  __typename?: 'InterviewCompanyPosition';
  plans: Array<InterviewPlanCard>;
  position: InterviewNamed;
};

export type InterviewCompanyRef = {
  __typename?: 'InterviewCompanyRef';
  logo: Scalars['Boolean']['output'];
  name: Scalars['String']['output'];
  slug: Scalars['String']['output'];
};

export type InterviewDisagreements = {
  __typename?: 'InterviewDisagreements';
  count: Scalars['Int']['output'];
  example: Scalars['String']['output'];
};

export type InterviewDone = {
  __typename?: 'InterviewDone';
  kind: InterviewDoneKind;
  lessons: Scalars['Int']['output'];
  name: Scalars['String']['output'];
};

export const InterviewDoneKind = {
  Part: 'part',
  Plan: 'plan',
  Round: 'round'
} as const;

export type InterviewDoneKind = typeof InterviewDoneKind[keyof typeof InterviewDoneKind];
export type InterviewFact = {
  __typename?: 'InterviewFact';
  basis: InterviewBasis;
  key: Scalars['String']['output'];
  name: Scalars['String']['output'];
  note?: Maybe<Scalars['String']['output']>;
  sources: Array<Scalars['String']['output']>;
  value?: Maybe<Scalars['String']['output']>;
};

export type InterviewItem = {
  __typename?: 'InterviewItem';
  course?: Maybe<InterviewNamed>;
  first?: Maybe<Scalars['String']['output']>;
  group?: Maybe<InterviewNamed>;
  key: Scalars['String']['output'];
  lessons?: Maybe<Scalars['Int']['output']>;
  project?: Maybe<InterviewNamed>;
  steps?: Maybe<Scalars['Int']['output']>;
  type: InterviewItemType;
};

export type InterviewItemMine = {
  __typename?: 'InterviewItemMine';
  done: Scalars['Int']['output'];
  key: Scalars['String']['output'];
  lessons: Array<InterviewLessonMine>;
  next?: Maybe<Scalars['String']['output']>;
  of: Scalars['Int']['output'];
};

export const InterviewItemType = {
  Lessons: 'lessons',
  Project: 'project'
} as const;

export type InterviewItemType = typeof InterviewItemType[keyof typeof InterviewItemType];
export type InterviewLessonMine = {
  __typename?: 'InterviewLessonMine';
  done: Scalars['Boolean']['output'];
  slug: Scalars['String']['output'];
};

export type InterviewNamed = {
  __typename?: 'InterviewNamed';
  name: Scalars['String']['output'];
  slug: Scalars['String']['output'];
};

export type InterviewNext = {
  __typename?: 'InterviewNext';
  done: InterviewDone;
  mine: InterviewPlanMine;
};

export type InterviewPlanCard = {
  __typename?: 'InterviewPlanCard';
  company: InterviewCompanyRef;
  lessons: Scalars['Int']['output'];
  levelNames: Array<Scalars['String']['output']>;
  levels: Array<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  position: InterviewNamed;
  projects: Scalars['Int']['output'];
  roundCount: Scalars['Int']['output'];
  slug: Scalars['String']['output'];
};

export type InterviewPlanMine = {
  __typename?: 'InterviewPlanMine';
  finishedAt?: Maybe<Scalars['String']['output']>;
  here?: Maybe<Scalars['Int']['output']>;
  justDone?: Maybe<Scalars['Int']['output']>;
  learnedBefore: Scalars['Int']['output'];
  next?: Maybe<InterviewPlanNext>;
  reviewDue: Scalars['Boolean']['output'];
  rounds: Array<InterviewRoundMine>;
  startedAt?: Maybe<Scalars['String']['output']>;
  state: InterviewPlanMineState;
  stoppedAt?: Maybe<Scalars['String']['output']>;
};

export const InterviewPlanMineState = {
  Finished: 'finished',
  InProgress: 'in_progress',
  None: 'none',
  Stopped: 'stopped'
} as const;

export type InterviewPlanMineState = typeof InterviewPlanMineState[keyof typeof InterviewPlanMineState];
export type InterviewPlanNext = {
  __typename?: 'InterviewPlanNext';
  item: Scalars['String']['output'];
  lesson?: Maybe<Scalars['String']['output']>;
  round: Scalars['String']['output'];
};

export type InterviewPlanPage = {
  __typename?: 'InterviewPlanPage';
  after: Array<InterviewAfterFact>;
  checkedAt: Scalars['String']['output'];
  company: InterviewCompanyRef;
  lessons: Scalars['Int']['output'];
  levelNames: Array<Scalars['String']['output']>;
  levels: Array<Scalars['String']['output']>;
  line: Scalars['String']['output'];
  name: Scalars['String']['output'];
  others: Array<InterviewPlanCard>;
  position: InterviewNamed;
  projects: Scalars['Int']['output'];
  roundCount: Scalars['Int']['output'];
  rounds: Array<InterviewRound>;
  slug: Scalars['String']['output'];
  sources: Array<InterviewSource>;
  timeline?: Maybe<InterviewFact>;
};

export type InterviewPlanRow = {
  __typename?: 'InterviewPlanRow';
  finishedAt?: Maybe<Scalars['String']['output']>;
  here?: Maybe<Scalars['Int']['output']>;
  justDone?: Maybe<Scalars['Int']['output']>;
  next?: Maybe<InterviewRowNext>;
  plan: InterviewPlanCard;
  rounds: Array<InterviewRowRound>;
  state: InterviewPlanRowState;
  workedAt: Scalars['String']['output'];
};

export const InterviewPlanRowState = {
  Finished: 'finished',
  InProgress: 'in_progress'
} as const;

export type InterviewPlanRowState = typeof InterviewPlanRowState[keyof typeof InterviewPlanRowState];
export type InterviewRound = {
  __typename?: 'InterviewRound';
  ai?: Maybe<InterviewAi>;
  basis: InterviewBasis;
  checks?: Maybe<Scalars['String']['output']>;
  count?: Maybe<Scalars['String']['output']>;
  format?: Maybe<Scalars['String']['output']>;
  items: Array<InterviewItem>;
  key: Scalars['String']['output'];
  kind: InterviewRoundKind;
  minutes?: Maybe<Scalars['String']['output']>;
  notes?: Maybe<Scalars['String']['output']>;
  number: Scalars['Int']['output'];
  sources: Array<Scalars['String']['output']>;
  thin: Scalars['Boolean']['output'];
  thinReason?: Maybe<InterviewThinReason>;
  title: Scalars['String']['output'];
};

export const InterviewRoundKind = {
  Behavioral: 'behavioral',
  DecisionReview: 'decision_review',
  Executive: 'executive',
  HiringManager: 'hiring_manager',
  LiveCoding: 'live_coding',
  OnlineAssessment: 'online_assessment',
  Onsite: 'onsite',
  Other: 'other',
  Presentation: 'presentation',
  RecruiterCall: 'recruiter_call',
  References: 'references',
  SystemDesign: 'system_design',
  TakeHome: 'take_home',
  TeamChat: 'team_chat',
  TechnicalInterview: 'technical_interview'
} as const;

export type InterviewRoundKind = typeof InterviewRoundKind[keyof typeof InterviewRoundKind];
export type InterviewRoundMine = {
  __typename?: 'InterviewRoundMine';
  items: Array<InterviewItemMine>;
  key: Scalars['String']['output'];
  number: Scalars['Int']['output'];
  state: InterviewRoundState;
};

export const InterviewRoundState = {
  Done: 'done',
  None: 'none',
  Started: 'started',
  ToCome: 'to_come'
} as const;

export type InterviewRoundState = typeof InterviewRoundState[keyof typeof InterviewRoundState];
export type InterviewRowNext = {
  __typename?: 'InterviewRowNext';
  item: Scalars['String']['output'];
  itemName: Scalars['String']['output'];
  lesson?: Maybe<Scalars['String']['output']>;
  lessons: Scalars['Int']['output'];
  round: Scalars['String']['output'];
  roundName: Scalars['String']['output'];
};

export type InterviewRowRound = {
  __typename?: 'InterviewRowRound';
  key: Scalars['String']['output'];
  state: InterviewRoundState;
};

export type InterviewSource = {
  __typename?: 'InterviewSource';
  how: InterviewSourceHow;
  id: Scalars['String']['output'];
  kind: InterviewSourceKind;
  published?: Maybe<Scalars['String']['output']>;
  readAt: Scalars['String']['output'];
  says?: Maybe<Scalars['String']['output']>;
  site: Scalars['String']['output'];
  title?: Maybe<Scalars['String']['output']>;
  url: Scalars['String']['output'];
};

export const InterviewSourceHow = {
  Browser: 'browser',
  Fetched: 'fetched',
  SearchSummary: 'search_summary'
} as const;

export type InterviewSourceHow = typeof InterviewSourceHow[keyof typeof InterviewSourceHow];
export const InterviewSourceKind = {
  CandidateReport: 'candidate_report',
  Guide: 'guide',
  Handbook: 'handbook',
  Listing: 'listing',
  News: 'news',
  Official: 'official'
} as const;

export type InterviewSourceKind = typeof InterviewSourceKind[keyof typeof InterviewSourceKind];
export const InterviewThinReason = {
  Aged: 'aged',
  OneSite: 'one_site'
} as const;

export type InterviewThinReason = typeof InterviewThinReason[keyof typeof InterviewThinReason];
export type InterviewsBar = {
  __typename?: 'InterviewsBar';
  mine: Scalars['Boolean']['output'];
};

export type InterviewsForCourse = {
  __typename?: 'InterviewsForCourse';
  companies: Array<InterviewCompanyRef>;
  groups: Array<InterviewsForCourseGroup>;
  own?: Maybe<InterviewsForCourseOwn>;
};

export type InterviewsForCourseGroup = {
  __typename?: 'InterviewsForCourseGroup';
  basis: InterviewBasis;
  companies: Array<InterviewCompanyRef>;
  group: Scalars['String']['output'];
  topic: Scalars['String']['output'];
};

export type InterviewsForCourseOwn = {
  __typename?: 'InterviewsForCourseOwn';
  checkedAt: Scalars['String']['output'];
  company: InterviewCompanyRef;
  plans: Array<InterviewPlanCard>;
};

export type InterviewsForCourses = {
  __typename?: 'InterviewsForCourses';
  companies: Array<InterviewsForCoursesCompany>;
  section: Array<InterviewsSectionCourse>;
  top: Array<InterviewCompanyRef>;
};

export type InterviewsForCoursesCompany = {
  __typename?: 'InterviewsForCoursesCompany';
  company: InterviewCompanyRef;
  courses: Array<InterviewsForCoursesCourse>;
  otherNames: Array<Scalars['String']['output']>;
};

export type InterviewsForCoursesCourse = {
  __typename?: 'InterviewsForCoursesCourse';
  everyRound: Scalars['Boolean']['output'];
  lessons: Scalars['Int']['output'];
  rounds: Array<Scalars['String']['output']>;
  slug: Scalars['String']['output'];
};

export type InterviewsHome = {
  __typename?: 'InterviewsHome';
  companies: Array<InterviewCompanyCard>;
  positions: Array<InterviewNamed>;
  top: Array<InterviewCompanyRef>;
};

export type InterviewsMine = {
  __typename?: 'InterviewsMine';
  finished: Array<InterviewPlanRow>;
  inProgress: Array<InterviewPlanRow>;
};

export type InterviewsMyHome = {
  __typename?: 'InterviewsMyHome';
  plans: Array<InterviewPlanRow>;
};

export type InterviewsSectionCourse = {
  __typename?: 'InterviewsSectionCourse';
  company?: Maybe<InterviewCompanyRef>;
  lessons: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  slug: Scalars['String']['output'];
};

export type IssueHeld = {
  __typename?: 'IssueHeld';
  id: Scalars['ID']['output'];
  until: Scalars['DateTime']['output'];
};

export type IssueHint = {
  __typename?: 'IssueHint';
  count?: Maybe<Scalars['Int']['output']>;
  kind: IssueHintKind;
};

export const IssueHintKind = {
  Agreed: 'AGREED',
  MergedHere: 'MERGED_HERE',
  MergesOutside: 'MERGES_OUTSIDE'
} as const;

export type IssueHintKind = typeof IssueHintKind[keyof typeof IssueHintKind];
export type IssueKeptForLearners = {
  __typename?: 'IssueKeptForLearners';
  until?: Maybe<Scalars['DateTime']['output']>;
};

export const IssueLookChannel = {
  Email: 'EMAIL',
  SignIn: 'SIGN_IN',
  Web: 'WEB'
} as const;

export type IssueLookChannel = typeof IssueLookChannel[keyof typeof IssueLookChannel];
export const IssueLookOutcome = {
  LeftPool: 'LEFT_POOL',
  Limit: 'LIMIT',
  NotAvailable: 'NOT_AVAILABLE',
  Ok: 'OK',
  Suspended: 'SUSPENDED',
  Taken: 'TAKEN'
} as const;

export type IssueLookOutcome = typeof IssueLookOutcome[keyof typeof IssueLookOutcome];
export const IssueLookReason = {
  Learners: 'LEARNERS'
} as const;

export type IssueLookReason = typeof IssueLookReason[keyof typeof IssueLookReason];
export type IssueLooked = {
  __typename?: 'IssueLooked';
  outcome: IssueLookOutcome;
  page?: Maybe<IssuePage>;
  reason?: Maybe<IssueLookReason>;
};

export type IssueLooksToday = {
  __typename?: 'IssueLooksToday';
  base: Scalars['Int']['output'];
  left: Scalars['Int']['output'];
  limit: Scalars['Int']['output'];
  merged: Scalars['Int']['output'];
  tier?: Maybe<Scalars['Int']['output']>;
  warned: Scalars['Boolean']['output'];
};

export type IssueNumbers = {
  __typename?: 'IssueNumbers';
  aiReadsPerDay?: Maybe<Scalars['Int']['output']>;
  at: Scalars['DateTime']['output'];
  kept: Scalars['Int']['output'];
  read: Scalars['Int']['output'];
  repos?: Maybe<Scalars['Int']['output']>;
  termsDate?: Maybe<Scalars['DateTime']['output']>;
};

export const IssueOutReason = {
  Fixed: 'FIXED',
  NotInteresting: 'NOT_INTERESTING',
  NotMyProject: 'NOT_MY_PROJECT',
  Taken: 'TAKEN',
  TooHard: 'TOO_HARD',
  Unclear: 'UNCLEAR',
  WrongMatch: 'WRONG_MATCH'
} as const;

export type IssueOutReason = typeof IssueOutReason[keyof typeof IssueOutReason];
export type IssuePage = {
  __typename?: 'IssuePage';
  full?: Maybe<FullIssue>;
  holding?: Maybe<IssueHeld>;
  keptForLearners?: Maybe<IssueKeptForLearners>;
  learnOnly: Scalars['Boolean']['output'];
  lesson?: Maybe<LearnIssueLesson>;
  looks?: Maybe<IssueLooksToday>;
  masked?: Maybe<MaskedIssue>;
  note?: Maybe<Scalars['String']['output']>;
  reasons: Array<IssueOutReason>;
  startPath?: Maybe<Scalars['String']['output']>;
  started?: Maybe<IssueStarted>;
  state: IssuePageState;
  until?: Maybe<Scalars['DateTime']['output']>;
  why?: Maybe<LearnIssueWhy>;
};

export const IssuePageState = {
  Expired: 'EXPIRED',
  Full: 'FULL',
  GivenBack: 'GIVEN_BACK',
  LeftPool: 'LEFT_POOL',
  Limit: 'LIMIT',
  Masked: 'MASKED',
  NotAvailable: 'NOT_AVAILABLE',
  Replaced: 'REPLACED',
  Seen: 'SEEN',
  Started: 'STARTED',
  Taken: 'TAKEN'
} as const;

export type IssuePageState = typeof IssuePageState[keyof typeof IssuePageState];
export type IssueStarted = {
  __typename?: 'IssueStarted';
  agent: Scalars['String']['output'];
  at: Scalars['String']['output'];
  walkthrough: Scalars['Boolean']['output'];
};

export const IssueSurface = {
  Contribute: 'CONTRIBUTE',
  Learn: 'LEARN',
  Profile: 'PROFILE'
} as const;

export type IssueSurface = typeof IssueSurface[keyof typeof IssueSurface];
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
export type LearnAddress = {
  __typename?: 'LearnAddress';
  course?: Maybe<LearnLessonLink>;
  movedTo?: Maybe<Scalars['String']['output']>;
  path?: Maybe<Scalars['String']['output']>;
  project?: Maybe<Scalars['Boolean']['output']>;
  state: LearnAddressState;
  title?: Maybe<Scalars['String']['output']>;
};

export const LearnAddressState = {
  Live: 'LIVE',
  Missing: 'MISSING',
  Moved: 'MOVED',
  Paused: 'PAUSED',
  Removed: 'REMOVED'
} as const;

export type LearnAddressState = typeof LearnAddressState[keyof typeof LearnAddressState];
export type LearnAttemptLesson = {
  __typename?: 'LearnAttemptLesson';
  attemptId: Scalars['ID']['output'];
  counts?: Maybe<LessonCounts>;
  head?: Maybe<LessonHead>;
  resultUrl?: Maybe<Scalars['String']['output']>;
  run?: Maybe<LessonRun>;
  shareUrl?: Maybe<Scalars['String']['output']>;
  stage: LearnStage;
  steps?: Maybe<Array<LessonStep>>;
  visibility?: Maybe<LessonVisibility>;
};

export type LearnBar = {
  __typename?: 'LearnBar';
  due: Scalars['Int']['output'];
  pullRequests: Scalars['Boolean']['output'];
  pullRequestsNeedYou: Scalars['Int']['output'];
  setup: LearnSetupState;
};

export type LearnCheck = {
  __typename?: 'LearnCheck';
  course: LearnLessonLink;
  id: Scalars['String']['output'];
  questions: Array<LearnCheckQuestion>;
  result?: Maybe<Array<LearnCheckGroup>>;
};

export type LearnCheckGroup = {
  __typename?: 'LearnCheckGroup';
  group: LearnLessonLink;
  lessons: Array<LearnCheckLesson>;
  outcome: LearnCheckOutcome;
};

export type LearnCheckLesson = {
  __typename?: 'LearnCheckLesson';
  learned: Scalars['Boolean']['output'];
  proposed: Scalars['Boolean']['output'];
  slug: Scalars['String']['output'];
  title: Scalars['String']['output'];
};

export const LearnCheckOutcome = {
  DontKnow: 'DONT_KNOW',
  NotAnswered: 'NOT_ANSWERED',
  Right: 'RIGHT',
  Wrong: 'WRONG'
} as const;

export type LearnCheckOutcome = typeof LearnCheckOutcome[keyof typeof LearnCheckOutcome];
export const LearnCheckProgress = {
  Ended: 'ENDED',
  None: 'NONE',
  Saved: 'SAVED',
  Unfinished: 'UNFINISHED'
} as const;

export type LearnCheckProgress = typeof LearnCheckProgress[keyof typeof LearnCheckProgress];
export type LearnCheckQuestion = {
  __typename?: 'LearnCheckQuestion';
  answered: Scalars['Boolean']['output'];
  group: LearnLessonLink;
  question: LearnQuestion;
};

export type LearnCheckState = {
  __typename?: 'LearnCheckState';
  left: Scalars['Int']['output'];
  state: LearnCheckProgress;
};

export type LearnCodeSource = {
  __typename?: 'LearnCodeSource';
  at: Scalars['String']['output'];
  commit: Scalars['String']['output'];
  firstLine: Scalars['Int']['output'];
  lastLine: Scalars['Int']['output'];
  path: Scalars['String']['output'];
  repo: Scalars['String']['output'];
};

export type LearnCourse = {
  __typename?: 'LearnCourse';
  about: Scalars['String']['output'];
  changedAt: Scalars['String']['output'];
  checkOffered: Scalars['Boolean']['output'];
  covers: Scalars['String']['output'];
  groups: Array<LearnCourseGroup>;
  kind: LearnCourseKind;
  languages: Array<Scalars['String']['output']>;
  lessons: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  next?: Maybe<LearnCourseCard>;
  numbers: LearnCourseNumbers;
  openIssues?: Maybe<Scalars['Int']['output']>;
  project?: Maybe<LearnCourseProject>;
  section?: Maybe<LearnCourseSection>;
  slug: Scalars['String']['output'];
};

export type LearnCourseCard = {
  __typename?: 'LearnCourseCard';
  covers: Scalars['String']['output'];
  kind: LearnCourseKind;
  languages: Array<Scalars['String']['output']>;
  lessons: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  numbers: LearnCourseNumbers;
  project?: Maybe<LearnCourseProject>;
  section?: Maybe<LearnCourseSection>;
  slug: Scalars['String']['output'];
};

export type LearnCourseGroup = {
  __typename?: 'LearnCourseGroup';
  contributing: Scalars['Boolean']['output'];
  lessons: Array<LearnCourseLessonRow>;
  name: Scalars['String']['output'];
  repo?: Maybe<Scalars['String']['output']>;
  slug: Scalars['String']['output'];
};

export const LearnCourseKind = {
  Company: 'COMPANY',
  Language: 'LANGUAGE',
  Org: 'ORG',
  Repository: 'REPOSITORY',
  Topic: 'TOPIC'
} as const;

export type LearnCourseKind = typeof LearnCourseKind[keyof typeof LearnCourseKind];
export type LearnCourseLessonMine = {
  __typename?: 'LearnCourseLessonMine';
  depth: LearnDepth;
  due: Scalars['Boolean']['output'];
  known: Scalars['Boolean']['output'];
  slug: Scalars['String']['output'];
};

export type LearnCourseLessonRow = {
  __typename?: 'LearnCourseLessonRow';
  level: LearnLessonLevel;
  paused: Scalars['Boolean']['output'];
  slug: Scalars['String']['output'];
  title: Scalars['String']['output'];
};

export type LearnCourseMine = {
  __typename?: 'LearnCourseMine';
  check: LearnCheckState;
  due: Scalars['Int']['output'];
  feedbackGood?: Maybe<Scalars['Boolean']['output']>;
  finishedAt?: Maybe<Scalars['String']['output']>;
  known: Scalars['Int']['output'];
  learned: Scalars['Int']['output'];
  lessons: Array<LearnCourseLessonMine>;
  mastered: Scalars['Int']['output'];
  next?: Maybe<LearnLessonLink>;
  openIssues?: Maybe<Scalars['Int']['output']>;
  practised: Scalars['Int']['output'];
  slug: Scalars['String']['output'];
  started: Scalars['Boolean']['output'];
};

export type LearnCourseMineCard = {
  __typename?: 'LearnCourseMineCard';
  course: LearnCourseCard;
  due: Scalars['Int']['output'];
  finishedAt?: Maybe<Scalars['String']['output']>;
  known: Scalars['Int']['output'];
  learned: Scalars['Int']['output'];
  mastered: Scalars['Int']['output'];
  next?: Maybe<LearnLessonLink>;
  practised: Scalars['Int']['output'];
};

export type LearnCourseNumbers = {
  __typename?: 'LearnCourseNumbers';
  goodShare?: Maybe<Scalars['Int']['output']>;
  issuesFixed?: Maybe<Scalars['Int']['output']>;
  learners?: Maybe<Scalars['Int']['output']>;
};

export type LearnCourseProject = {
  __typename?: 'LearnCourseProject';
  checkedAt: Scalars['String']['output'];
  covers: Array<Scalars['String']['output']>;
  githubUrl: Scalars['String']['output'];
  language: Scalars['String']['output'];
  name: Scalars['String']['output'];
  onGitranks: Scalars['Boolean']['output'];
  org?: Maybe<Scalars['String']['output']>;
  repo?: Maybe<Scalars['String']['output']>;
};

export const LearnCourseSection = {
  Interviews: 'INTERVIEWS'
} as const;

export type LearnCourseSection = typeof LearnCourseSection[keyof typeof LearnCourseSection];
export type LearnDay = {
  __typename?: 'LearnDay';
  day: Scalars['String']['output'];
  fixesMerged?: Maybe<Array<LearnFixRow>>;
  learned: Array<LearnLessonLink>;
  lessons: Scalars['Int']['output'];
  repeated: Array<LearnLessonLink>;
  reviews: Scalars['Int']['output'];
  walkthroughs?: Maybe<Array<LearnDayWalkthrough>>;
};

export type LearnDayWalkthrough = {
  __typename?: 'LearnDayWalkthrough';
  fixer: Scalars['String']['output'];
  issueNumber: Scalars['Int']['output'];
  issueUrl: Scalars['String']['output'];
  lesson?: Maybe<LearnIssueLesson>;
  mergedAt?: Maybe<Scalars['String']['output']>;
  mine: Scalars['Boolean']['output'];
  number?: Maybe<Scalars['Int']['output']>;
  repo: Scalars['String']['output'];
  title: Scalars['String']['output'];
  url?: Maybe<Scalars['String']['output']>;
};

export const LearnDepth = {
  Learned: 'LEARNED',
  Mastered: 'MASTERED',
  None: 'NONE',
  Practised: 'PRACTISED'
} as const;

export type LearnDepth = typeof LearnDepth[keyof typeof LearnDepth];
export type LearnEmailSettings = {
  __typename?: 'LearnEmailSettings';
  lessonIssues?: Maybe<Scalars['Boolean']['output']>;
  lessonIssuesAsked?: Maybe<Array<Scalars['String']['output']>>;
  lessonsToRepeat: Scalars['Boolean']['output'];
  newIssues: Scalars['Boolean']['output'];
  newIssuesCover?: Maybe<LearnQueueCover>;
  timeZone: Scalars['String']['output'];
  timeZoneBy: LearnTimeZoneBy;
};

export type LearnEmailSettingsInput = {
  lessonsToRepeat?: InputMaybe<Scalars['Boolean']['input']>;
  timeZone?: InputMaybe<Scalars['String']['input']>;
  timeZoneBy?: InputMaybe<LearnTimeZoneBy>;
};

export type LearnEntityCard = {
  __typename?: 'LearnEntityCard';
  course?: Maybe<LearnEntityCourse>;
  fixes?: Maybe<Scalars['Int']['output']>;
  openIssues?: Maybe<Scalars['Int']['output']>;
  repoCourses: Array<LearnEntityCourse>;
};

export type LearnEntityCourse = {
  __typename?: 'LearnEntityCourse';
  lessons: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  org?: Maybe<Scalars['String']['output']>;
  repo?: Maybe<Scalars['String']['output']>;
  slug: Scalars['String']['output'];
};

export type LearnExample = {
  __typename?: 'LearnExample';
  codes: Array<LearnExampleCode>;
  name: Scalars['String']['output'];
  source?: Maybe<LearnCodeSource>;
};

export type LearnExampleCode = {
  __typename?: 'LearnExampleCode';
  code: Scalars['String']['output'];
  language: Scalars['String']['output'];
};

export type LearnFact = {
  __typename?: 'LearnFact';
  source: Scalars['String']['output'];
  text: Scalars['String']['output'];
  title: Scalars['String']['output'];
  url: Scalars['String']['output'];
};

export type LearnFix = {
  __typename?: 'LearnFix';
  agent?: Maybe<Scalars['String']['output']>;
  answersShared: Scalars['Boolean']['output'];
  fixer: Scalars['String']['output'];
  issueNumber: Scalars['Int']['output'];
  lesson?: Maybe<LearnIssueLesson>;
  made: LearnFixMade;
  mergedAt?: Maybe<Scalars['String']['output']>;
  number: Scalars['Int']['output'];
  passes?: Maybe<Scalars['Int']['output']>;
  questions?: Maybe<Scalars['Int']['output']>;
  repo: Scalars['String']['output'];
  state: LearnFixState;
  title?: Maybe<Scalars['String']['output']>;
};

export type LearnFixAddress = {
  __typename?: 'LearnFixAddress';
  login?: Maybe<Scalars['String']['output']>;
  number?: Maybe<Scalars['Int']['output']>;
  owner?: Maybe<Scalars['String']['output']>;
  repo?: Maybe<Scalars['String']['output']>;
  state: LearnFixAddressState;
};

export const LearnFixAddressState = {
  Live: 'LIVE',
  Missing: 'MISSING',
  Private: 'PRIVATE',
  Removed: 'REMOVED'
} as const;

export type LearnFixAddressState = typeof LearnFixAddressState[keyof typeof LearnFixAddressState];
export const LearnFixMade = {
  Contribute: 'CONTRIBUTE',
  Learn: 'LEARN'
} as const;

export type LearnFixMade = typeof LearnFixMade[keyof typeof LearnFixMade];
export type LearnFixMine = {
  __typename?: 'LearnFixMine';
  answered?: Maybe<Scalars['Int']['output']>;
  fixer: Scalars['Boolean']['output'];
  lesson?: Maybe<LearnLessonMark>;
  lessonAt?: Maybe<Scalars['String']['output']>;
  passedAt?: Maybe<Scalars['String']['output']>;
  similar: Array<LearnFixSimilar>;
  walkthroughHeld: Scalars['Boolean']['output'];
};

export type LearnFixRef = {
  number: Scalars['Int']['input'];
  owner: Scalars['String']['input'];
  repo: Scalars['String']['input'];
};

export type LearnFixRow = {
  __typename?: 'LearnFixRow';
  fixer: Scalars['String']['output'];
  issueNumber: Scalars['Int']['output'];
  issueUrl: Scalars['String']['output'];
  language?: Maybe<Scalars['String']['output']>;
  lesson?: Maybe<LearnIssueLesson>;
  mergedAt?: Maybe<Scalars['String']['output']>;
  number: Scalars['Int']['output'];
  repo: Scalars['String']['output'];
  title: Scalars['String']['output'];
  url: Scalars['String']['output'];
};

export type LearnFixSimilar = {
  __typename?: 'LearnFixSimilar';
  because: Scalars['String']['output'];
  issue: LearnQueueIssue;
};

export const LearnFixState = {
  Closed: 'CLOSED',
  Merged: 'MERGED',
  Open: 'OPEN'
} as const;

export type LearnFixState = typeof LearnFixState[keyof typeof LearnFixState];
export type LearnFixes = {
  __typename?: 'LearnFixes';
  next?: Maybe<Scalars['String']['output']>;
  rows: Array<LearnFixRow>;
  total: Scalars['Int']['output'];
};

export type LearnFixesInput = {
  after?: InputMaybe<Scalars['String']['input']>;
  course?: InputMaybe<Scalars['String']['input']>;
  language?: InputMaybe<Scalars['String']['input']>;
  lesson?: InputMaybe<Scalars['String']['input']>;
  org?: InputMaybe<Scalars['String']['input']>;
  repo?: InputMaybe<Scalars['String']['input']>;
};

export type LearnHistory = {
  __typename?: 'LearnHistory';
  days: Array<LearnDay>;
  more: Scalars['Boolean']['output'];
};

export type LearnHome = {
  __typename?: 'LearnHome';
  courses: Array<LearnCourseMineCard>;
  due: Scalars['Int']['output'];
  fixes: Array<PullRequestListRow>;
  highlight?: Maybe<LearnHomeHighlight>;
  issues?: Maybe<LearnQueue>;
  learned: Scalars['Int']['output'];
  learnedToday: Scalars['Int']['output'];
  mastered: Scalars['Int']['output'];
  next?: Maybe<LearnLessonLink>;
  nextCourse?: Maybe<LearnLessonLink>;
  nextReviewAt?: Maybe<Scalars['String']['output']>;
  nextReviewLessons: Scalars['Int']['output'];
  otherCourses: Array<LearnCourseCard>;
  practised: Scalars['Int']['output'];
  repeatedToday: Scalars['Int']['output'];
  suggested: Array<LearnSuggestedCourse>;
  thirdBox?: Maybe<LearnThirdBox>;
};

export const LearnHomeHighlight = {
  NextLesson: 'NEXT_LESSON',
  Review: 'REVIEW'
} as const;

export type LearnHomeHighlight = typeof LearnHomeHighlight[keyof typeof LearnHomeHighlight];
export type LearnIssue = {
  __typename?: 'LearnIssue';
  issueId?: Maybe<Scalars['ID']['output']>;
  language?: Maybe<Scalars['String']['output']>;
  masked?: Maybe<MaskedIssue>;
  number?: Maybe<Scalars['Int']['output']>;
  repo?: Maybe<Scalars['String']['output']>;
  size?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  url?: Maybe<Scalars['String']['output']>;
  why?: Maybe<Scalars['String']['output']>;
};

export type LearnIssueLesson = {
  __typename?: 'LearnIssueLesson';
  course: Scalars['String']['output'];
  courseName: Scalars['String']['output'];
  slug: Scalars['String']['output'];
  title: Scalars['String']['output'];
};

export const LearnIssueWhy = {
  NoLesson: 'NO_LESSON',
  TeachesNew: 'TEACHES_NEW',
  UsesLearned: 'USES_LEARNED'
} as const;

export type LearnIssueWhy = typeof LearnIssueWhy[keyof typeof LearnIssueWhy];
export type LearnKnownSaved = {
  __typename?: 'LearnKnownSaved';
  known: Scalars['Int']['output'];
  start?: Maybe<LearnLessonLink>;
};

export type LearnLesson = {
  __typename?: 'LearnLesson';
  body: Scalars['String']['output'];
  buildsOn: Array<LearnLessonLink>;
  changedAt: Scalars['String']['output'];
  course: LearnLessonLink;
  deeper?: Maybe<Scalars['String']['output']>;
  examples: Array<LearnExample>;
  fact?: Maybe<LearnFact>;
  fixesMerged?: Maybe<Scalars['Int']['output']>;
  group: LearnLessonLink;
  level: LearnLessonLevel;
  next?: Maybe<LearnLessonLink>;
  previous?: Maybe<LearnLessonLink>;
  publishedAt: Scalars['String']['output'];
  question: LearnQuestion;
  say: Scalars['String']['output'];
  slug: Scalars['String']['output'];
  title: Scalars['String']['output'];
  visuals: Scalars['JSON']['output'];
};

export type LearnLessonAnswered = {
  __typename?: 'LearnLessonAnswered';
  mine: LearnLessonMine;
  next?: Maybe<LearnLessonLink>;
  right: Scalars['Boolean']['output'];
};

export const LearnLessonLevel = {
  Easy: 'EASY',
  Hard: 'HARD',
  Medium: 'MEDIUM'
} as const;

export type LearnLessonLevel = typeof LearnLessonLevel[keyof typeof LearnLessonLevel];
export type LearnLessonLink = {
  __typename?: 'LearnLessonLink';
  slug: Scalars['String']['output'];
  title: Scalars['String']['output'];
};

export type LearnLessonListItem = {
  __typename?: 'LearnLessonListItem';
  changedAt: Scalars['String']['output'];
  course: LearnLessonLink;
  fixesListed?: Maybe<Scalars['Boolean']['output']>;
  group: LearnLessonLink;
  level: LearnLessonLevel;
  paused: Scalars['Boolean']['output'];
  slug: Scalars['String']['output'];
  title: Scalars['String']['output'];
};

export const LearnLessonMark = {
  Learned: 'LEARNED',
  MarkedAsKnown: 'MARKED_AS_KNOWN',
  Mastered: 'MASTERED'
} as const;

export type LearnLessonMark = typeof LearnLessonMark[keyof typeof LearnLessonMark];
export type LearnLessonMine = {
  __typename?: 'LearnLessonMine';
  depth: LearnDepth;
  dueAt?: Maybe<Scalars['String']['output']>;
  feedbackGood?: Maybe<Scalars['Boolean']['output']>;
  fix?: Maybe<LearnMyFix>;
  fixAnIssue?: Maybe<LearnQueueIssue>;
  held: Scalars['Boolean']['output'];
  known: Scalars['Boolean']['output'];
  language?: Maybe<Scalars['String']['output']>;
  learnedAt?: Maybe<Scalars['String']['output']>;
  picked?: Maybe<Scalars['JSON']['output']>;
  tries?: Maybe<Scalars['Int']['output']>;
};

export type LearnMyFix = {
  __typename?: 'LearnMyFix';
  at: Scalars['String']['output'];
  issueNumber: Scalars['Int']['output'];
  lesson?: Maybe<LearnIssueLesson>;
  mastered: Scalars['Boolean']['output'];
  number?: Maybe<Scalars['Int']['output']>;
  readers?: Maybe<Scalars['Int']['output']>;
  repo: Scalars['String']['output'];
  state?: Maybe<LearnFixState>;
  title: Scalars['String']['output'];
};

export type LearnMyProgress = {
  __typename?: 'LearnMyProgress';
  activeDays: Scalars['Int']['output'];
  courses: Array<LearnCourseMineCard>;
  days: Array<LearnDay>;
  known: Scalars['Int']['output'];
  learned: Scalars['Int']['output'];
  mastered: Scalars['Int']['output'];
  practised: Scalars['Int']['output'];
};

export type LearnMyWalkthrough = {
  __typename?: 'LearnMyWalkthrough';
  fix: LearnFixRow;
  passedAt: Scalars['String']['output'];
};

export const LearnPrState = {
  Closed: 'CLOSED',
  Merged: 'MERGED',
  Open: 'OPEN'
} as const;

export type LearnPrState = typeof LearnPrState[keyof typeof LearnPrState];
export type LearnQuestion = {
  __typename?: 'LearnQuestion';
  codes: Array<LearnExampleCode>;
  content: Scalars['JSON']['output'];
  example?: Maybe<Scalars['String']['output']>;
  id: Scalars['String']['output'];
  prompt: Scalars['String']['output'];
  type: LearnQuestionType;
  visual?: Maybe<Scalars['JSON']['output']>;
};

export const LearnQuestionType = {
  MythOrFact: 'MYTH_OR_FACT',
  PickAll: 'PICK_ALL',
  PickLine: 'PICK_LINE',
  PickOne: 'PICK_ONE',
  PredictOutput: 'PREDICT_OUTPUT',
  PutInOrder: 'PUT_IN_ORDER'
} as const;

export type LearnQuestionType = typeof LearnQuestionType[keyof typeof LearnQuestionType];
export type LearnQueue = {
  __typename?: 'LearnQueue';
  emailOn: Scalars['Boolean']['output'];
  emailTo?: Maybe<Scalars['String']['output']>;
  emptyEnd?: Maybe<LearnQueueEmptyEnd>;
  forYouCount?: Maybe<Scalars['Int']['output']>;
  learnedCount?: Maybe<Scalars['Int']['output']>;
  lessonIssues?: Maybe<Scalars['Boolean']['output']>;
  lessonIssuesCovered?: Maybe<Scalars['Boolean']['output']>;
  outsideForYou?: Maybe<Scalars['Int']['output']>;
  rows: Array<LearnQueueIssue>;
};

export const LearnQueueCover = {
  ForYou: 'FOR_YOU',
  Learned: 'LEARNED'
} as const;

export type LearnQueueCover = typeof LearnQueueCover[keyof typeof LearnQueueCover];
export const LearnQueueEmptyEnd = {
  None: 'NONE',
  OutsideForYou: 'OUTSIDE_FOR_YOU'
} as const;

export type LearnQueueEmptyEnd = typeof LearnQueueEmptyEnd[keyof typeof LearnQueueEmptyEnd];
export type LearnQueueInput = {
  course?: InputMaybe<Scalars['String']['input']>;
  forYou: Scalars['Boolean']['input'];
  language?: InputMaybe<Scalars['String']['input']>;
  learned: Scalars['Boolean']['input'];
  lesson?: InputMaybe<Scalars['String']['input']>;
  org?: InputMaybe<Scalars['String']['input']>;
  repo?: InputMaybe<Scalars['String']['input']>;
};

export type LearnQueueIssue = {
  __typename?: 'LearnQueueIssue';
  full?: Maybe<FullIssue>;
  issue: MaskedIssue;
  learnOnly: Scalars['Boolean']['output'];
  lesson?: Maybe<LearnIssueLesson>;
  why: LearnIssueWhy;
};

export type LearnQueuePublic = {
  __typename?: 'LearnQueuePublic';
  rows: Array<LearnQueueIssue>;
};

export type LearnQueuePublicInput = {
  course?: InputMaybe<Scalars['String']['input']>;
  language?: InputMaybe<Scalars['String']['input']>;
  lesson?: InputMaybe<Scalars['String']['input']>;
  org?: InputMaybe<Scalars['String']['input']>;
  repo?: InputMaybe<Scalars['String']['input']>;
};

export type LearnReview = {
  __typename?: 'LearnReview';
  items: Array<LearnReviewItem>;
  more: Scalars['Int']['output'];
  nextReviewAt?: Maybe<Scalars['String']['output']>;
  nextReviewLessons: Scalars['Int']['output'];
};

export type LearnReviewAnswered = {
  __typename?: 'LearnReviewAnswered';
  change: LearnReviewChange;
  lesson: LearnLessonLink;
  question: LearnQuestion;
  right: Scalars['Boolean']['output'];
};

export const LearnReviewChange = {
  BackTomorrow: 'BACK_TOMORROW',
  Mastered: 'MASTERED',
  Practised: 'PRACTISED'
} as const;

export type LearnReviewChange = typeof LearnReviewChange[keyof typeof LearnReviewChange];
export type LearnReviewItem = {
  __typename?: 'LearnReviewItem';
  course: LearnLessonLink;
  id: Scalars['String']['output'];
  question: LearnQuestion;
};

export type LearnSetup = {
  __typename?: 'LearnSetup';
  guessed: Array<Scalars['String']['output']>;
  level?: Maybe<Scalars['Int']['output']>;
  mainLanguage?: Maybe<Scalars['String']['output']>;
  otherLanguages: Array<Scalars['String']['output']>;
  state: LearnSetupState;
};

export type LearnSetupInput = {
  level: Scalars['Int']['input'];
  mainLanguage: Scalars['String']['input'];
  otherLanguages: Array<Scalars['String']['input']>;
};

export const LearnSetupState = {
  Guessed: 'GUESSED',
  None: 'NONE',
  Saved: 'SAVED',
  Working: 'WORKING'
} as const;

export type LearnSetupState = typeof LearnSetupState[keyof typeof LearnSetupState];
export const LearnStage = {
  AgentRewriting: 'AGENT_REWRITING',
  AgentWorking: 'AGENT_WORKING',
  Blocked: 'BLOCKED',
  Ended: 'ENDED',
  HandPr: 'HAND_PR',
  Lesson: 'LESSON',
  PrOpen: 'PR_OPEN',
  ReadyToApprove: 'READY_TO_APPROVE',
  Warmup: 'WARMUP'
} as const;

export type LearnStage = typeof LearnStage[keyof typeof LearnStage];
export type LearnSuggestedCourse = {
  __typename?: 'LearnSuggestedCourse';
  course: LearnCourseCard;
  reason: Scalars['String']['output'];
};

export type LearnThirdBox = {
  __typename?: 'LearnThirdBox';
  fix?: Maybe<PullRequestListRow>;
  merged?: Maybe<LearnMyFix>;
  needsYou: Scalars['Boolean']['output'];
  openIssues?: Maybe<Scalars['Int']['output']>;
};

export const LearnTimeZoneBy = {
  Device: 'DEVICE',
  Person: 'PERSON'
} as const;

export type LearnTimeZoneBy = typeof LearnTimeZoneBy[keyof typeof LearnTimeZoneBy];
export type LearnWalkthrough = {
  __typename?: 'LearnWalkthrough';
  fixer: Scalars['String']['output'];
  issueNumber: Scalars['Int']['output'];
  language?: Maybe<Scalars['String']['output']>;
  lesson?: Maybe<LearnIssueLesson>;
  number: Scalars['Int']['output'];
  parts: Array<LearnWalkthroughPart>;
  repo: Scalars['String']['output'];
  title: Scalars['String']['output'];
  version: Scalars['Int']['output'];
};

export type LearnWalkthroughAnswer = {
  __typename?: 'LearnWalkthroughAnswer';
  question: Scalars['ID']['output'];
  tries: Scalars['Int']['output'];
};

export type LearnWalkthroughAnswers = {
  __typename?: 'LearnWalkthroughAnswers';
  answers?: Maybe<Array<LearnWalkthroughAnswer>>;
  login: Scalars['String']['output'];
  passedAt?: Maybe<Scalars['String']['output']>;
  readers?: Maybe<Scalars['Int']['output']>;
  shared: Scalars['Boolean']['output'];
  walkthrough?: Maybe<LearnWalkthrough>;
};

export type LearnWalkthroughOption = {
  __typename?: 'LearnWalkthroughOption';
  id: Scalars['ID']['output'];
  right: Scalars['Boolean']['output'];
  text: Scalars['String']['output'];
  why: Scalars['String']['output'];
};

export type LearnWalkthroughPart = {
  __typename?: 'LearnWalkthroughPart';
  blocks: Scalars['JSON']['output'];
  heading: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  question: LearnWalkthroughQuestion;
};

export type LearnWalkthroughQuestion = {
  __typename?: 'LearnWalkthroughQuestion';
  id: Scalars['ID']['output'];
  multi: Scalars['Boolean']['output'];
  options: Array<LearnWalkthroughOption>;
  prompt: Scalars['String']['output'];
};

export type LessonAnswerResult = {
  __typename?: 'LessonAnswerResult';
  correct: Scalars['Boolean']['output'];
  run: LessonRun;
  why: Array<LessonWhy>;
};

export type LessonAuthor = {
  __typename?: 'LessonAuthor';
  agentFamily?: Maybe<Scalars['String']['output']>;
  agentName: Scalars['String']['output'];
  login?: Maybe<Scalars['String']['output']>;
};

export type LessonBlock = {
  __typename?: 'LessonBlock';
  after?: Maybe<LessonCompareSide>;
  before?: Maybe<LessonCompareSide>;
  caption?: Maybe<Scalars['String']['output']>;
  columns?: Maybe<Array<Scalars['String']['output']>>;
  commit?: Maybe<Scalars['String']['output']>;
  compareOf?: Maybe<LessonCompareOf>;
  edges?: Maybe<Array<LessonDiagramEdge>>;
  excerpt?: Maybe<Scalars['String']['output']>;
  file?: Maybe<Scalars['String']['output']>;
  fromLine?: Maybe<Scalars['Int']['output']>;
  layout?: Maybe<LessonDiagramLayout>;
  lines?: Maybe<Array<LessonDiffLine>>;
  mark?: Maybe<Array<Scalars['Int']['output']>>;
  nodes?: Maybe<Array<LessonDiagramNode>>;
  path?: Maybe<Scalars['String']['output']>;
  repo?: Maybe<Scalars['String']['output']>;
  ring?: Maybe<Scalars['Int']['output']>;
  rows?: Maybe<Array<Array<Scalars['String']['output']>>>;
  text?: Maybe<Scalars['String']['output']>;
  toLine?: Maybe<Scalars['Int']['output']>;
  type: LessonBlockType;
};

export const LessonBlockType = {
  Code: 'CODE',
  Compare: 'COMPARE',
  Diagram: 'DIAGRAM',
  Diff: 'DIFF',
  Table: 'TABLE',
  Text: 'TEXT'
} as const;

export type LessonBlockType = typeof LessonBlockType[keyof typeof LessonBlockType];
export const LessonCompareOf = {
  Code: 'CODE',
  Diagram: 'DIAGRAM'
} as const;

export type LessonCompareOf = typeof LessonCompareOf[keyof typeof LessonCompareOf];
export type LessonCompareSide = {
  __typename?: 'LessonCompareSide';
  edges?: Maybe<Array<LessonDiagramEdge>>;
  excerpt?: Maybe<Scalars['String']['output']>;
  fromLine?: Maybe<Scalars['Int']['output']>;
  nodes?: Maybe<Array<LessonDiagramNode>>;
  path?: Maybe<Scalars['String']['output']>;
  toLine?: Maybe<Scalars['Int']['output']>;
};

export type LessonCounts = {
  __typename?: 'LessonCounts';
  opens: Scalars['Int']['output'];
  passes: Scalars['Int']['output'];
  reactionsNo: Scalars['Int']['output'];
  reactionsYes: Scalars['Int']['output'];
  reported: Scalars['Int']['output'];
};

export type LessonDiagramEdge = {
  __typename?: 'LessonDiagramEdge';
  from: Scalars['ID']['output'];
  label?: Maybe<Scalars['String']['output']>;
  reply: Scalars['Boolean']['output'];
  to: Scalars['ID']['output'];
  tone: LessonDiagramTone;
};

export const LessonDiagramLayout = {
  Flow: 'FLOW',
  Sequence: 'SEQUENCE'
} as const;

export type LessonDiagramLayout = typeof LessonDiagramLayout[keyof typeof LessonDiagramLayout];
export type LessonDiagramNode = {
  __typename?: 'LessonDiagramNode';
  id: Scalars['ID']['output'];
  label: Scalars['String']['output'];
  mono: Scalars['Boolean']['output'];
  sub?: Maybe<Scalars['String']['output']>;
  tone: LessonDiagramTone;
};

export const LessonDiagramTone = {
  Accent: 'ACCENT',
  Plain: 'PLAIN',
  Warn: 'WARN'
} as const;

export type LessonDiagramTone = typeof LessonDiagramTone[keyof typeof LessonDiagramTone];
export type LessonDiffLine = {
  __typename?: 'LessonDiffLine';
  kind: LessonDiffLineKind;
  text: Scalars['String']['output'];
};

export const LessonDiffLineKind = {
  Add: 'ADD',
  Ctx: 'CTX',
  Del: 'DEL',
  Hunk: 'HUNK'
} as const;

export type LessonDiffLineKind = typeof LessonDiffLineKind[keyof typeof LessonDiffLineKind];
export type LessonHead = {
  __typename?: 'LessonHead';
  author: LessonAuthor;
  kind: Scalars['String']['output'];
  language?: Maybe<Scalars['String']['output']>;
  passes: Scalars['Int']['output'];
  publishedAt?: Maybe<Scalars['String']['output']>;
  slug: Scalars['String']['output'];
  subject: LessonSubject;
  title: Scalars['String']['output'];
  topics: Array<Scalars['String']['output']>;
  version: Scalars['Int']['output'];
  writtenFor?: Maybe<Scalars['String']['output']>;
  writtenForGoal?: Maybe<LessonWrittenFor>;
};

export type LessonOption = {
  __typename?: 'LessonOption';
  id: Scalars['ID']['output'];
  text: Scalars['String']['output'];
};

export type LessonQuestion = {
  __typename?: 'LessonQuestion';
  id: Scalars['ID']['output'];
  options: Array<LessonOption>;
  prompt: Scalars['String']['output'];
  role: LessonQuestionRole;
  stepId: Scalars['ID']['output'];
  type: LessonQuestionType;
};

export type LessonQuestionLike = {
  __typename?: 'LessonQuestionLike';
  liked: Scalars['Boolean']['output'];
  questionId: Scalars['ID']['output'];
};

export const LessonQuestionRole = {
  Step: 'STEP',
  Warmup: 'WARMUP'
} as const;

export type LessonQuestionRole = typeof LessonQuestionRole[keyof typeof LessonQuestionRole];
export const LessonQuestionType = {
  Multi: 'MULTI',
  Single: 'SINGLE'
} as const;

export type LessonQuestionType = typeof LessonQuestionType[keyof typeof LessonQuestionType];
export type LessonRun = {
  __typename?: 'LessonRun';
  blocked: Scalars['Boolean']['output'];
  current?: Maybe<LessonRunQuestion>;
  id: Scalars['ID']['output'];
  liked: Array<LessonQuestionLike>;
  passedAt?: Maybe<Scalars['String']['output']>;
  resultPublic: Scalars['Boolean']['output'];
  startedAt: Scalars['String']['output'];
  steps: Array<LessonStepResult>;
  summary?: Maybe<LessonRunSummary>;
  version: Scalars['Int']['output'];
  warmup: Array<LessonQuestion>;
  worthIt?: Maybe<Scalars['Boolean']['output']>;
};

export type LessonRunQuestion = {
  __typename?: 'LessonRunQuestion';
  hint: Array<LessonWhy>;
  label: Scalars['String']['output'];
  question: LessonQuestion;
};

export type LessonRunSummary = {
  __typename?: 'LessonRunSummary';
  knewBefore: Scalars['Int']['output'];
  learned: Scalars['Int']['output'];
  minutes: Scalars['Int']['output'];
};

export type LessonStep = {
  __typename?: 'LessonStep';
  blocks: Array<LessonBlock>;
  id: Scalars['ID']['output'];
  parts: Array<Scalars['String']['output']>;
  title: Scalars['String']['output'];
};

export type LessonStepResult = {
  __typename?: 'LessonStepResult';
  state: LessonStepState;
  stepId: Scalars['ID']['output'];
  tries: Scalars['Int']['output'];
};

export const LessonStepState = {
  FirstTry: 'FIRST_TRY',
  Knew: 'KNEW',
  Open: 'OPEN',
  Reported: 'REPORTED',
  TryN: 'TRY_N'
} as const;

export type LessonStepState = typeof LessonStepState[keyof typeof LessonStepState];
export type LessonSubject = {
  __typename?: 'LessonSubject';
  issue?: Maybe<Scalars['Int']['output']>;
  issueTitle?: Maybe<Scalars['String']['output']>;
  pr?: Maybe<Scalars['Int']['output']>;
  prUrl?: Maybe<Scalars['String']['output']>;
  repo?: Maybe<Scalars['String']['output']>;
  type: LessonSubjectType;
};

export const LessonSubjectType = {
  Feature: 'FEATURE',
  Issue: 'ISSUE',
  Repo: 'REPO',
  Rules: 'RULES',
  Topic: 'TOPIC'
} as const;

export type LessonSubjectType = typeof LessonSubjectType[keyof typeof LessonSubjectType];
export const LessonVisibility = {
  Held: 'HELD',
  Hidden: 'HIDDEN',
  Private: 'PRIVATE',
  Public: 'PUBLIC',
  Removed: 'REMOVED'
} as const;

export type LessonVisibility = typeof LessonVisibility[keyof typeof LessonVisibility];
export type LessonWarmupAnswer = {
  dontKnow: Scalars['Boolean']['input'];
  picked: Array<Scalars['ID']['input']>;
  questionId: Scalars['ID']['input'];
};

export type LessonWhy = {
  __typename?: 'LessonWhy';
  correct: Scalars['Boolean']['output'];
  optionId: Scalars['ID']['output'];
  why: Scalars['String']['output'];
};

export type LessonWrittenFor = {
  __typename?: 'LessonWrittenFor';
  kind: Scalars['String']['output'];
  level: Scalars['String']['output'];
  value: Scalars['String']['output'];
};

export type MaskedIssue = {
  __typename?: 'MaskedIssue';
  hints: Array<IssueHint>;
  id: Scalars['ID']['output'];
  kind?: Maybe<Scalars['String']['output']>;
  language?: Maybe<Scalars['String']['output']>;
  project?: Maybe<Scalars['String']['output']>;
  projectTier?: Maybe<Scalars['Int']['output']>;
  size?: Maybe<ContributeIssueSize>;
  title: Scalars['String']['output'];
};

export type Mutation = {
  __typename?: 'Mutation';
  addToContributeSet: ContributeSetAddResult;
  answerBuildTest?: Maybe<BuildTestAnswer>;
  answerContributeNotice: ContributeFairUseNotice;
  answerLearnCheck?: Maybe<Scalars['Boolean']['output']>;
  answerLearnLesson?: Maybe<LearnLessonAnswered>;
  answerLearnReview?: Maybe<LearnReviewAnswered>;
  answerLessonQuestion: LessonAnswerResult;
  answerWarmup: LessonRun;
  appealFairUse: FairUseAppeal;
  approveAttempt: ContributeAttempt;
  approveContributeOAuth: ContributeOAuthApproval;
  approveContributeOAuthAsReviewer: ContributeOAuthApproval;
  approveContributeProof: ContributeProofSession;
  approveRepliesAsOneComment: ContributeRepliesOneComment;
  approveReply: ContributeReplyDraft;
  connectClaudeKey: ContributeConnectKeyResult;
  contributeFirstFetch: Scalars['Boolean']['output'];
  contributePrHelped: ContributePrFeedbackResult;
  createMcpToken: ContributeMcpTokenCreated;
  deleteContributeData: ContributeDeleteDataResult;
  discardAttempt: ContributeAttempt;
  discardContributeProof: ContributeProofSession;
  dismissContributeNotice: Scalars['Boolean']['output'];
  dismissReply: ContributeReplyDraft;
  extendIssueLook: IssuePage;
  fixContributePullRequest: ContributeAttemptDetail;
  followChange?: Maybe<FollowChangeAnswer>;
  followChangeByToken: FollowChangeAnswer;
  followPackages?: Maybe<FollowPackagesAnswer>;
  followStopAll?: Maybe<Scalars['Int']['output']>;
  followStopAllByToken: Scalars['Int']['output'];
  giveBackIssue: IssuePage;
  heroApplyCancel: HeroApplyAnswer;
  heroApplySend: HeroApplyAnswer;
  hideContributePrNote: ContributePrNote;
  ignoreContributeRepo: ContributeSet;
  ignoreReviewThreads: Array<Scalars['ID']['output']>;
  lookAtIssue: IssueLooked;
  markContributeOnboarded: Scalars['Boolean']['output'];
  markNeedsYouHandled: ContributeAttempt;
  markPullRequestCommentAsks?: Maybe<PullRequestPage>;
  markPullRequestRoundNotNeeded?: Maybe<PullRequestPage>;
  markSkillsSeen: Scalars['Boolean']['output'];
  markStepShown: Scalars['Boolean']['output'];
  noteProviderInterest: Scalars['Boolean']['output'];
  optInRepos: Array<ContributeOptOutResult>;
  optOutRepos: Array<ContributeOptOutResult>;
  passLearnWalkthrough?: Maybe<Scalars['Boolean']['output']>;
  postContributeProofReply: ContributeProofSession;
  removeBuild?: Maybe<Scalars['Boolean']['output']>;
  removeFromContributeSet: ContributeSet;
  removeLesson: Scalars['Boolean']['output'];
  removeLlmKey: Scalars['Boolean']['output'];
  reopenPullRequestRound?: Maybe<PullRequestPage>;
  reportContributePr: ContributePrFeedbackResult;
  reportInterviewFact: Scalars['Boolean']['output'];
  resolveContributeStack: ContributeSet;
  retryAttempt: ContributeAttempt;
  retryContributeProof: ContributeProofSession;
  retryContributeSetup: ContributeSetupState;
  revokeGithubGrant: Scalars['Boolean']['output'];
  revokeMcpToken: Scalars['Boolean']['output'];
  saveBuildSettings: BuildSettings;
  saveIssueOutNote: IssuePage;
  saveLearnEmailSettings?: Maybe<LearnEmailSettings>;
  saveLearnKnown?: Maybe<LearnKnownSaved>;
  saveLearnSetup?: Maybe<LearnSetup>;
  sendBackContributeProof: ContributeProofSession;
  sendBackToAgent: ContributeAttempt;
  sendContributeFeedback: Scalars['Boolean']['output'];
  sendLearnFeedback?: Maybe<Scalars['Boolean']['output']>;
  sendPullRequest?: Maybe<PullRequestPage>;
  sendPullRequestRound?: Maybe<PullRequestPage>;
  setAttemptFileLeftOut: Array<Scalars['String']['output']>;
  setContributeEmailSettings: ContributeEmailSettings;
  setContributeFallback: ContributeSet;
  setContributeMaintainerConfig: ContributeMaintainerRepoConfig;
  setContributeMode: ContributeSet;
  setContributePrTimeline: ContributePrTimelineSwitch;
  setContributeSettings: ContributeSettings;
  setIssueOutReason: IssuePage;
  setLearnIssuesEmail?: Maybe<LearnEmailSettings>;
  setLearnLessonIssuesEmail?: Maybe<LearnEmailSettings>;
  setPreferences: ContributePreferences;
  setPullRequestReply?: Maybe<PullRequestPage>;
  setSkillsHidden?: Maybe<SkillsMine>;
  shareLearnWalkthroughAnswers?: Maybe<LearnWalkthroughAnswers>;
  skipIssue: Scalars['Boolean']['output'];
  skipIssueOut: IssuePage;
  skipMaskedIssue?: Maybe<MaskedIssue>;
  startBuildTest?: Maybe<BuildTestRun>;
  startContributeIssue: ContributeIssueStart;
  startFollowUp: ContributeAttempt;
  startInterviewPlan: InterviewPlanMine;
  startLearnSetupGuess?: Maybe<LearnSetupState>;
  startLessonRun: LessonRun;
  stopInterviewPlan: InterviewPlanMine;
  stopLearnCheck?: Maybe<LearnCheck>;
  takeBackContributeProof: ContributeProofSession;
  undoContributePrAction: ContributePrUndoResult;
  unignoreContributeRepo: ContributeSet;
  unsungHeroApplicationNotPicked: UnsungHeroApplicationActionResult;
  unsungHeroCancel: UnsungHeroActionResult;
  unsungHeroLiveCheck: UnsungHeroLiveCheckResult;
  unsungHeroMarkNotified: UnsungHeroActionResult;
  unsungHeroOptOut: UnsungHeroLinkAnswer;
  unsungHeroOptOutUndo: UnsungHeroLinkAnswer;
  unsungHeroSchedule: UnsungHeroActionResult;
  unsungHeroSkip: UnsungHeroActionResult;
  vetoAutopilot: ContributeAttempt;
  withdrawProviderInterest: Scalars['Boolean']['output'];
};


export type MutationAddToContributeSetArgs = {
  input: Scalars['String']['input'];
  list: ContributeSetList;
};


export type MutationAnswerBuildTestArgs = {
  pick?: InputMaybe<Scalars['Int']['input']>;
  question: Scalars['String']['input'];
  run: Scalars['String']['input'];
};


export type MutationAnswerContributeNoticeArgs = {
  choice?: InputMaybe<Scalars['String']['input']>;
  noticeId: Scalars['ID']['input'];
  text: Scalars['String']['input'];
};


export type MutationAnswerLearnCheckArgs = {
  course: Scalars['String']['input'];
  dontKnow?: InputMaybe<Scalars['Boolean']['input']>;
  group: Scalars['String']['input'];
  language?: InputMaybe<Scalars['String']['input']>;
  picked?: InputMaybe<Scalars['JSON']['input']>;
};


export type MutationAnswerLearnLessonArgs = {
  language?: InputMaybe<Scalars['String']['input']>;
  picked: Scalars['JSON']['input'];
  plan?: InputMaybe<Scalars['String']['input']>;
  question: Scalars['String']['input'];
  slug: Scalars['String']['input'];
  tries: Scalars['Int']['input'];
};


export type MutationAnswerLearnReviewArgs = {
  forgot?: InputMaybe<Scalars['Boolean']['input']>;
  item: Scalars['String']['input'];
  language?: InputMaybe<Scalars['String']['input']>;
  picked?: InputMaybe<Scalars['JSON']['input']>;
};


export type MutationAnswerLessonQuestionArgs = {
  picked: Array<Scalars['ID']['input']>;
  questionId: Scalars['ID']['input'];
  runId: Scalars['ID']['input'];
};


export type MutationAnswerWarmupArgs = {
  answers: Array<LessonWarmupAnswer>;
  runId: Scalars['ID']['input'];
};


export type MutationAppealFairUseArgs = {
  text: Scalars['String']['input'];
};


export type MutationApproveAttemptArgs = {
  body: Scalars['String']['input'];
  dco: Scalars['Boolean']['input'];
  id: Scalars['ID']['input'];
  replies?: InputMaybe<Array<ContributeReplyInput>>;
  timeline?: InputMaybe<Scalars['Boolean']['input']>;
  title: Scalars['String']['input'];
};


export type MutationApproveContributeOAuthArgs = {
  requestId: Scalars['String']['input'];
};


export type MutationApproveContributeOAuthAsReviewerArgs = {
  password: Scalars['String']['input'];
  requestId: Scalars['String']['input'];
  username: Scalars['String']['input'];
};


export type MutationApproveContributeProofArgs = {
  checked: Scalars['Boolean']['input'];
  id: Scalars['ID']['input'];
};


export type MutationApproveRepliesAsOneCommentArgs = {
  attemptId: Scalars['ID']['input'];
  batchId?: InputMaybe<Scalars['ID']['input']>;
  draftIds?: InputMaybe<Array<Scalars['ID']['input']>>;
  requestId: Scalars['String']['input'];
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
  provider?: InputMaybe<ContributeLiveProvider>;
  renewalDay: Scalars['Int']['input'];
};


export type MutationContributePrHelpedArgs = {
  from: Scalars['ID']['input'];
  likes?: InputMaybe<Array<ContributeHelpedLike>>;
  mayQuote?: InputMaybe<Scalars['Boolean']['input']>;
  namedPublicly?: InputMaybe<Scalars['Boolean']['input']>;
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


export type MutationDismissContributeNoticeArgs = {
  noticeId?: InputMaybe<Scalars['ID']['input']>;
  rules?: InputMaybe<Scalars['Boolean']['input']>;
};


export type MutationDismissReplyArgs = {
  draftId: Scalars['ID']['input'];
  reason: ContributeReplyUserDismissReason;
};


export type MutationExtendIssueLookArgs = {
  id: Scalars['ID']['input'];
};


export type MutationFixContributePullRequestArgs = {
  attemptId: Scalars['ID']['input'];
  body?: InputMaybe<Scalars['String']['input']>;
  kind: ContributePrFixKind;
  title?: InputMaybe<Scalars['String']['input']>;
};


export type MutationFollowChangeArgs = {
  events?: InputMaybe<FollowEventSwitchesInput>;
  followId?: InputMaybe<Scalars['ID']['input']>;
  remove?: InputMaybe<Scalars['Boolean']['input']>;
  resumeSubscriberId?: InputMaybe<Scalars['ID']['input']>;
  undo?: InputMaybe<Scalars['Boolean']['input']>;
};


export type MutationFollowChangeByTokenArgs = {
  events?: InputMaybe<FollowEventSwitchesInput>;
  followId?: InputMaybe<Scalars['ID']['input']>;
  followToken?: InputMaybe<Scalars['String']['input']>;
  manageToken?: InputMaybe<Scalars['String']['input']>;
  remove?: InputMaybe<Scalars['Boolean']['input']>;
  resumeSubscriberId?: InputMaybe<Scalars['ID']['input']>;
  undo?: InputMaybe<Scalars['Boolean']['input']>;
};


export type MutationFollowPackagesArgs = {
  channels: Array<FollowChannelName>;
  events: FollowEventSwitchesInput;
  packages: Array<FollowPackageInput>;
  visitorAddress?: InputMaybe<Scalars['String']['input']>;
};


export type MutationFollowStopAllArgs = {
  channel?: InputMaybe<FollowChannelName>;
};


export type MutationFollowStopAllByTokenArgs = {
  channel?: InputMaybe<FollowChannelName>;
  manageToken: Scalars['String']['input'];
};


export type MutationGiveBackIssueArgs = {
  id: Scalars['ID']['input'];
};


export type MutationHeroApplySendArgs = {
  input: HeroApplySendInput;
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


export type MutationLookAtIssueArgs = {
  channel?: InputMaybe<IssueLookChannel>;
  id: Scalars['ID']['input'];
  surface: IssueSurface;
};


export type MutationMarkNeedsYouHandledArgs = {
  kinds?: InputMaybe<Array<ContributePrSignalKind>>;
  prId: Scalars['ID']['input'];
};


export type MutationMarkPullRequestCommentAsksArgs = {
  comment: Scalars['ID']['input'];
  ref: PullRequestRef;
};


export type MutationMarkPullRequestRoundNotNeededArgs = {
  note?: InputMaybe<Scalars['String']['input']>;
  reason: PullRequestRoundNotNeeded;
  ref: PullRequestRef;
  round: Scalars['Int']['input'];
};


export type MutationMarkStepShownArgs = {
  runId: Scalars['ID']['input'];
  stepId: Scalars['ID']['input'];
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


export type MutationPassLearnWalkthroughArgs = {
  ref: LearnFixRef;
  version: Scalars['Int']['input'];
};


export type MutationPostContributeProofReplyArgs = {
  id: Scalars['ID']['input'];
  text: Scalars['String']['input'];
};


export type MutationRemoveBuildArgs = {
  build: Scalars['String']['input'];
};


export type MutationRemoveFromContributeSetArgs = {
  list: ContributeSetList;
  repositoryIds: Array<Scalars['ID']['input']>;
};


export type MutationRemoveLessonArgs = {
  slug: Scalars['String']['input'];
};


export type MutationRemoveLlmKeyArgs = {
  provider: ContributeLiveProvider;
};


export type MutationReopenPullRequestRoundArgs = {
  ref: PullRequestRef;
  round: Scalars['Int']['input'];
};


export type MutationReportContributePrArgs = {
  actions?: InputMaybe<Array<ContributePrAction>>;
  details?: InputMaybe<Scalars['String']['input']>;
  from: Scalars['ID']['input'];
  reasons: Array<ContributeReportReason>;
  replyTo?: InputMaybe<Scalars['String']['input']>;
  token: Scalars['String']['input'];
};


export type MutationReportInterviewFactArgs = {
  company: Scalars['String']['input'];
  fact: Scalars['String']['input'];
  note: Scalars['String']['input'];
  plan?: InputMaybe<Scalars['String']['input']>;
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


export type MutationSaveBuildSettingsArgs = {
  input: BuildSettingsInput;
};


export type MutationSaveIssueOutNoteArgs = {
  id: Scalars['ID']['input'];
  note: Scalars['String']['input'];
};


export type MutationSaveLearnEmailSettingsArgs = {
  settings: LearnEmailSettingsInput;
};


export type MutationSaveLearnKnownArgs = {
  check?: InputMaybe<Scalars['String']['input']>;
  course: Scalars['String']['input'];
  known: Array<Scalars['String']['input']>;
};


export type MutationSaveLearnSetupArgs = {
  onboarding?: InputMaybe<Scalars['Boolean']['input']>;
  setup: LearnSetupInput;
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


export type MutationSendLearnFeedbackArgs = {
  comment?: InputMaybe<Scalars['String']['input']>;
  course?: InputMaybe<Scalars['String']['input']>;
  good: Scalars['Boolean']['input'];
  lesson?: InputMaybe<Scalars['String']['input']>;
};


export type MutationSendPullRequestArgs = {
  input: PullRequestSendInput;
};


export type MutationSendPullRequestRoundArgs = {
  ref: PullRequestRef;
  round: Scalars['Int']['input'];
};


export type MutationSetAttemptFileLeftOutArgs = {
  attemptId: Scalars['ID']['input'];
  leftOut: Scalars['Boolean']['input'];
  path: Scalars['String']['input'];
};


export type MutationSetContributeEmailSettingsArgs = {
  ended?: InputMaybe<Scalars['Boolean']['input']>;
  needsYou?: InputMaybe<ContributeNeedsYouEmail>;
  timeZone?: InputMaybe<Scalars['String']['input']>;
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


export type MutationSetContributePrTimelineArgs = {
  attemptId: Scalars['ID']['input'];
  shown: Scalars['Boolean']['input'];
};


export type MutationSetContributeSettingsArgs = {
  settings: ContributeSettingsInput;
};


export type MutationSetIssueOutReasonArgs = {
  id: Scalars['ID']['input'];
  on: Scalars['Boolean']['input'];
  reason: IssueOutReason;
};


export type MutationSetLearnIssuesEmailArgs = {
  cover?: InputMaybe<LearnQueueCover>;
  on: Scalars['Boolean']['input'];
};


export type MutationSetLearnLessonIssuesEmailArgs = {
  lesson?: InputMaybe<Scalars['String']['input']>;
  on: Scalars['Boolean']['input'];
};


export type MutationSetPreferencesArgs = {
  preferences: ContributePreferencesInput;
};


export type MutationSetPullRequestReplyArgs = {
  input: PullRequestReplyInput;
};


export type MutationSetSkillsHiddenArgs = {
  hidden: Scalars['Boolean']['input'];
};


export type MutationShareLearnWalkthroughAnswersArgs = {
  ref: LearnFixRef;
  shared: Scalars['Boolean']['input'];
};


export type MutationSkipIssueArgs = {
  issueId?: InputMaybe<Scalars['ID']['input']>;
  maskId?: InputMaybe<Scalars['ID']['input']>;
};


export type MutationSkipIssueOutArgs = {
  id: Scalars['ID']['input'];
  reason?: InputMaybe<IssueOutReason>;
};


export type MutationSkipMaskedIssueArgs = {
  id: Scalars['ID']['input'];
  reason?: InputMaybe<IssueOutReason>;
  shown?: InputMaybe<Array<Scalars['ID']['input']>>;
  surface: IssueSurface;
};


export type MutationStartBuildTestArgs = {
  kind: Scalars['String']['input'];
  language?: InputMaybe<Scalars['String']['input']>;
  project: Scalars['String']['input'];
};


export type MutationStartContributeIssueArgs = {
  issueId?: InputMaybe<Scalars['ID']['input']>;
  maskId?: InputMaybe<Scalars['ID']['input']>;
};


export type MutationStartFollowUpArgs = {
  commentIds?: InputMaybe<Array<Scalars['ID']['input']>>;
  prId: Scalars['ID']['input'];
  reason?: InputMaybe<Scalars['String']['input']>;
};


export type MutationStartInterviewPlanArgs = {
  company: Scalars['String']['input'];
  plan: Scalars['String']['input'];
};


export type MutationStartLessonRunArgs = {
  attemptId?: InputMaybe<Scalars['ID']['input']>;
  slug?: InputMaybe<Scalars['String']['input']>;
};


export type MutationStopInterviewPlanArgs = {
  company: Scalars['String']['input'];
  plan: Scalars['String']['input'];
  reason?: InputMaybe<Scalars['String']['input']>;
};


export type MutationStopLearnCheckArgs = {
  course: Scalars['String']['input'];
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


export type MutationUnsungHeroApplicationNotPickedArgs = {
  id: Scalars['ID']['input'];
};


export type MutationUnsungHeroCancelArgs = {
  id: Scalars['ID']['input'];
};


export type MutationUnsungHeroLiveCheckArgs = {
  applicationId?: InputMaybe<Scalars['ID']['input']>;
  packageName?: InputMaybe<Scalars['String']['input']>;
  repoGithubId: Scalars['String']['input'];
};


export type MutationUnsungHeroMarkNotifiedArgs = {
  id: Scalars['ID']['input'];
};


export type MutationUnsungHeroOptOutArgs = {
  token: Scalars['String']['input'];
};


export type MutationUnsungHeroOptOutUndoArgs = {
  token: Scalars['String']['input'];
};


export type MutationUnsungHeroScheduleArgs = {
  input: UnsungHeroScheduleInput;
};


export type MutationUnsungHeroSkipArgs = {
  repoGithubId: Scalars['String']['input'];
};


export type MutationVetoAutopilotArgs = {
  attemptId: Scalars['ID']['input'];
};


export type MutationWithdrawProviderInterestArgs = {
  provider: ContributeComingSoonProvider;
};

export type MyLearnAttempt = {
  __typename?: 'MyLearnAttempt';
  attemptId: Scalars['ID']['output'];
  issueNumber: Scalars['Int']['output'];
  issueUrl?: Maybe<Scalars['String']['output']>;
  latestEvent?: Maybe<ContributeAttemptEvent>;
  lessonMinutes?: Maybe<Scalars['Int']['output']>;
  prOpenedAt?: Maybe<Scalars['String']['output']>;
  prState?: Maybe<LearnPrState>;
  prUrl?: Maybe<Scalars['String']['output']>;
  repo?: Maybe<Scalars['String']['output']>;
  resultUrl?: Maybe<Scalars['String']['output']>;
  stage: LearnStage;
  state: ContributeAttemptState;
  title?: Maybe<Scalars['String']['output']>;
};

export type MyLearnAttempts = {
  __typename?: 'MyLearnAttempts';
  current?: Maybe<MyLearnAttempt>;
  lastPullRequest?: Maybe<MyLearnAttempt>;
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
  countryFlag?: Maybe<Scalars['String']['output']>;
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

export type Package = {
  __typename?: 'Package';
  dailyUpdates?: Maybe<DailyUpdates>;
  dependents?: Maybe<PackageDependents>;
  dependentsCount: Scalars['Int']['output'];
  dependentsReadAt?: Maybe<Scalars['DateTime']['output']>;
  dependentsStars: Scalars['Float']['output'];
  deprecated?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  displayName?: Maybe<Scalars['String']['output']>;
  downloads?: Maybe<PackageDownloads>;
  downloadsReadAt?: Maybe<Scalars['DateTime']['output']>;
  firstPublishedAt?: Maybe<Scalars['DateTime']['output']>;
  latestVersion?: Maybe<Scalars['String']['output']>;
  license?: Maybe<Scalars['String']['output']>;
  maintainers: Array<Scalars['String']['output']>;
  maintainersCount: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  nextDependentsReadAt?: Maybe<Scalars['DateTime']['output']>;
  ranks?: Maybe<PackageRanks>;
  refreshRunning?: Maybe<Scalars['Boolean']['output']>;
  refreshedAt?: Maybe<Scalars['DateTime']['output']>;
  registry: PackageRegistry;
  releaseCount?: Maybe<Scalars['Int']['output']>;
  repo?: Maybe<Repo>;
  repositoryName?: Maybe<Scalars['String']['output']>;
  state: PackageState;
};


export type PackageDependentsArgs = {
  hideArchived?: Scalars['Boolean']['input'];
  limit?: Scalars['Int']['input'];
  offset?: Scalars['Int']['input'];
};

export type PackageDependent = {
  __typename?: 'PackageDependent';
  archived: Scalars['Boolean']['output'];
  manifestPath: Scalars['String']['output'];
  manifests: Scalars['Int']['output'];
  nameWithOwner: Scalars['String']['output'];
  ownerAvatarUrl?: Maybe<Scalars['String']['output']>;
  stars: Scalars['Int']['output'];
  versionRange?: Maybe<Scalars['String']['output']>;
};

export type PackageDependents = {
  __typename?: 'PackageDependents';
  archived: Scalars['Int']['output'];
  items: Array<PackageDependent>;
  total: Scalars['Int']['output'];
};

export type PackageDownloads = {
  __typename?: 'PackageDownloads';
  month?: Maybe<DownloadsMonth>;
  months?: Maybe<Array<PackageDownloadsPoint>>;
  nextAt?: Maybe<Scalars['DateTime']['output']>;
  perStar?: Maybe<Scalars['Float']['output']>;
  through: Scalars['DateTime']['output'];
};

export type PackageDownloadsPoint = {
  __typename?: 'PackageDownloadsPoint';
  downloads: Scalars['Float']['output'];
  start: Scalars['DateTime']['output'];
};

export type PackageFollow = {
  __typename?: 'PackageFollow';
  channel: FollowChannelName;
  events: FollowEventSwitches;
  id: Scalars['ID']['output'];
  package: FollowPackage;
  status: FollowStatusName;
};

export type PackageFollowChannels = {
  __typename?: 'PackageFollowChannels';
  channels: Array<FollowChannelOption>;
  dependents?: Maybe<Scalars['Int']['output']>;
  notable?: Maybe<Scalars['Int']['output']>;
};

export type PackageRank = {
  __typename?: 'PackageRank';
  previousRank?: Maybe<Scalars['Int']['output']>;
  rank: Scalars['Int']['output'];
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
export type PackageRanks = {
  __typename?: 'PackageRanks';
  dependents?: Maybe<PackageRank>;
  dependentsStars?: Maybe<PackageRank>;
  downloads?: Maybe<PackageRank>;
};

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
export const PackageState = {
  NotRead: 'NOT_READ',
  Read: 'READ'
} as const;

export type PackageState = typeof PackageState[keyof typeof PackageState];
export type ProfileForSitemap = {
  __typename?: 'ProfileForSitemap';
  c?: Maybe<Scalars['Int']['output']>;
  f?: Maybe<Scalars['Int']['output']>;
  login: Scalars['String']['output'];
  s?: Maybe<Scalars['Int']['output']>;
};

export type PullRequestApproval = {
  __typename?: 'PullRequestApproval';
  change: PullRequestChange;
  description: Scalars['String']['output'];
  files: Array<PullRequestFile>;
  filesTotal: Scalars['Int']['output'];
  footer: Scalars['String']['output'];
  githubAllowed: Scalars['Boolean']['output'];
  lessonLater?: Maybe<LearnIssueLesson>;
  signOffNeeded: Scalars['Boolean']['output'];
  signOffOn: Scalars['Boolean']['output'];
  title: Scalars['String']['output'];
  titlePrefix?: Maybe<Scalars['String']['output']>;
  walkthroughPassed?: Maybe<Scalars['Boolean']['output']>;
};

export const PullRequestBox = {
  Approve: 'APPROVE',
  Closed: 'CLOSED',
  Discarded: 'DISCARDED',
  Fixing: 'FIXING',
  Merged: 'MERGED',
  OnlyYou: 'ONLY_YOU',
  Open: 'OPEN',
  Opening: 'OPENING',
  RewritingWalkthrough: 'REWRITING_WALKTHROUGH',
  RoundReady: 'ROUND_READY',
  RoundWaiting: 'ROUND_WAITING',
  RoundWorking: 'ROUND_WORKING',
  Stopped: 'STOPPED',
  Walkthrough: 'WALKTHROUGH',
  WithMaintainers: 'WITH_MAINTAINERS',
  WritingWalkthrough: 'WRITING_WALKTHROUGH'
} as const;

export type PullRequestBox = typeof PullRequestBox[keyof typeof PullRequestBox];
export type PullRequestChange = {
  __typename?: 'PullRequestChange';
  added: Scalars['Int']['output'];
  files: Scalars['Int']['output'];
  removed: Scalars['Int']['output'];
  summary?: Maybe<Scalars['String']['output']>;
};

export type PullRequestCheck = {
  __typename?: 'PullRequestCheck';
  class: PullRequestCheckClass;
  name: Scalars['String']['output'];
  reason: Scalars['String']['output'];
  url: Scalars['String']['output'];
};

export const PullRequestCheckClass = {
  AgentCanFix: 'AGENT_CAN_FIX',
  NeedsYou: 'NEEDS_YOU',
  NotYours: 'NOT_YOURS'
} as const;

export type PullRequestCheckClass = typeof PullRequestCheckClass[keyof typeof PullRequestCheckClass];
export type PullRequestChecks = {
  __typename?: 'PullRequestChecks';
  agentCanFix?: Maybe<Scalars['Int']['output']>;
  needsYou?: Maybe<Scalars['Int']['output']>;
  notYours?: Maybe<Scalars['Int']['output']>;
  pass?: Maybe<Scalars['Int']['output']>;
  rows: Array<PullRequestCheck>;
};

export type PullRequestFile = {
  __typename?: 'PullRequestFile';
  added: Scalars['Int']['output'];
  path: Scalars['String']['output'];
  removed: Scalars['Int']['output'];
};

export type PullRequestList = {
  __typename?: 'PullRequestList';
  atLimit: Scalars['Boolean']['output'];
  limit: Scalars['Int']['output'];
  merged?: Maybe<PullRequestsMerged>;
  more?: Maybe<Scalars['String']['output']>;
  open: Scalars['Int']['output'];
  rows: Array<PullRequestListRow>;
};

export const PullRequestListGroup = {
  Ended: 'ENDED',
  InProgress: 'IN_PROGRESS',
  NeedsYou: 'NEEDS_YOU'
} as const;

export type PullRequestListGroup = typeof PullRequestListGroup[keyof typeof PullRequestListGroup];
export const PullRequestListMark = {
  AgentWorking: 'AGENT_WORKING',
  Maintainers: 'MAINTAINERS',
  Merged: 'MERGED',
  NeedsYou: 'NEEDS_YOU'
} as const;

export type PullRequestListMark = typeof PullRequestListMark[keyof typeof PullRequestListMark];
export type PullRequestListRow = {
  __typename?: 'PullRequestListRow';
  agent?: Maybe<Scalars['String']['output']>;
  attemptId: Scalars['ID']['output'];
  box: PullRequestBox;
  costUsd?: Maybe<Scalars['Float']['output']>;
  group: PullRequestListGroup;
  issueNumber: Scalars['Int']['output'];
  issueUrl?: Maybe<Scalars['String']['output']>;
  lesson?: Maybe<LearnIssueLesson>;
  made: LearnFixMade;
  mark?: Maybe<PullRequestListMark>;
  number?: Maybe<Scalars['Int']['output']>;
  pageRemoved: Scalars['Boolean']['output'];
  path?: Maybe<Scalars['String']['output']>;
  repo: Scalars['String']['output'];
  round?: Maybe<Scalars['Int']['output']>;
  since: Scalars['String']['output'];
  stoppedAtLimit: Scalars['Boolean']['output'];
  title: Scalars['String']['output'];
  url?: Maybe<Scalars['String']['output']>;
};

export type PullRequestOnlyYou = {
  __typename?: 'PullRequestOnlyYou';
  kind: Scalars['String']['output'];
  text: Scalars['String']['output'];
  url?: Maybe<Scalars['String']['output']>;
};

export const PullRequestOutcome = {
  RepoOut: 'REPO_OUT',
  Silent: 'SILENT'
} as const;

export type PullRequestOutcome = typeof PullRequestOutcome[keyof typeof PullRequestOutcome];
export type PullRequestPage = {
  __typename?: 'PullRequestPage';
  agent?: Maybe<Scalars['String']['output']>;
  attemptId: Scalars['ID']['output'];
  autoSend: Scalars['Boolean']['output'];
  box: PullRequestBox;
  change?: Maybe<PullRequestChange>;
  checks?: Maybe<PullRequestChecks>;
  hosted: Scalars['Boolean']['output'];
  issueNumber: Scalars['Int']['output'];
  issueTitle: Scalars['String']['output'];
  issueUrl: Scalars['String']['output'];
  lesson?: Maybe<LearnIssueLesson>;
  lessonConfirmed: Scalars['Boolean']['output'];
  lessonToAsk: Scalars['Boolean']['output'];
  made: LearnFixMade;
  number?: Maybe<Scalars['Int']['output']>;
  onlyYou: Array<PullRequestOnlyYou>;
  openingStep?: Maybe<Scalars['Int']['output']>;
  outcome?: Maybe<PullRequestOutcome>;
  progress?: Maybe<PullRequestProgress>;
  repo: Scalars['String']['output'];
  round?: Maybe<Scalars['Int']['output']>;
  rounds: Array<PullRequestRound>;
  rules?: Maybe<Scalars['String']['output']>;
  since: Array<PullRequestRoundAsk>;
  stage: PullRequestStage;
  stages: Array<PullRequestStage>;
  stoppedAtLimit: Scalars['Boolean']['output'];
  url?: Maybe<Scalars['String']['output']>;
  walkthrough?: Maybe<PullRequestWalkthroughCard>;
  waysOn?: Maybe<PullRequestWaysOn>;
  working: Scalars['Boolean']['output'];
};

export type PullRequestProgress = {
  __typename?: 'PullRequestProgress';
  decidingLimitUsd?: Maybe<Scalars['Float']['output']>;
  decidingStopsAt?: Maybe<Scalars['String']['output']>;
  decidingUsd?: Maybe<Scalars['Float']['output']>;
  doing?: Maybe<PullRequestProgressDoing>;
  effort?: Maybe<Scalars['String']['output']>;
  events: Array<PullRequestProgressEvent>;
  holdsUntil?: Maybe<Scalars['String']['output']>;
  lastCallAt?: Maybe<Scalars['String']['output']>;
  limitUsd?: Maybe<Scalars['Float']['output']>;
  model?: Maybe<Scalars['String']['output']>;
  plan?: Maybe<Scalars['String']['output']>;
  spentUsd?: Maybe<Scalars['Float']['output']>;
  startedAt: Scalars['String']['output'];
  step: PullRequestProgressStep;
  steps: Array<PullRequestProgressStep>;
  stopsAt?: Maybe<Scalars['String']['output']>;
};

export type PullRequestProgressDoing = {
  __typename?: 'PullRequestProgressDoing';
  at: Scalars['String']['output'];
  text: Scalars['String']['output'];
};

export type PullRequestProgressEvent = {
  __typename?: 'PullRequestProgressEvent';
  at: Scalars['String']['output'];
  kind: Scalars['String']['output'];
};

export const PullRequestProgressStep = {
  CheckingChange: 'CHECKING_CHANGE',
  CheckingIssue: 'CHECKING_ISSUE',
  Deciding: 'DECIDING',
  Queued: 'QUEUED',
  Working: 'WORKING'
} as const;

export type PullRequestProgressStep = typeof PullRequestProgressStep[keyof typeof PullRequestProgressStep];
export type PullRequestRef = {
  attempt?: InputMaybe<Scalars['ID']['input']>;
  issue: Scalars['Int']['input'];
  owner: Scalars['String']['input'];
  repo: Scalars['String']['input'];
};

export type PullRequestReply = {
  __typename?: 'PullRequestReply';
  id: Scalars['ID']['output'];
  leftOut: Scalars['Boolean']['output'];
  text: Scalars['String']['output'];
  to: Scalars['String']['output'];
};

export type PullRequestReplyInput = {
  leftOut: Scalars['Boolean']['input'];
  ref: PullRequestRef;
  reply: Scalars['ID']['input'];
  round: Scalars['Int']['input'];
  text?: InputMaybe<Scalars['String']['input']>;
};

export type PullRequestRound = {
  __typename?: 'PullRequestRound';
  asked: Array<PullRequestRoundAsk>;
  closedBy?: Maybe<PullRequestRoundCloser>;
  commits?: Maybe<Scalars['Int']['output']>;
  did?: Maybe<Scalars['String']['output']>;
  n: Scalars['Int']['output'];
  notNeeded?: Maybe<PullRequestRoundNotNeeded>;
  openedAt: Scalars['String']['output'];
  prompt?: Maybe<Scalars['String']['output']>;
  replies: Array<PullRequestReply>;
  sentAt?: Maybe<Scalars['String']['output']>;
  since: Array<PullRequestRoundAsk>;
  state: PullRequestRoundState;
};

export type PullRequestRoundAsk = {
  __typename?: 'PullRequestRoundAsk';
  author: Scalars['String']['output'];
  bot: Scalars['Boolean']['output'];
  comments?: Maybe<Scalars['Int']['output']>;
  excerpt?: Maybe<Scalars['String']['output']>;
  id?: Maybe<Scalars['ID']['output']>;
  kind: Scalars['String']['output'];
  url: Scalars['String']['output'];
};

export const PullRequestRoundCloser = {
  Gitranks: 'GITRANKS',
  Person: 'PERSON'
} as const;

export type PullRequestRoundCloser = typeof PullRequestRoundCloser[keyof typeof PullRequestRoundCloser];
export const PullRequestRoundNotNeeded = {
  AlreadyAnswered: 'ALREADY_ANSWERED',
  AsksNothing: 'ASKS_NOTHING',
  BotIsWrong: 'BOT_IS_WRONG',
  FailsOnBase: 'FAILS_ON_BASE',
  Other: 'OTHER'
} as const;

export type PullRequestRoundNotNeeded = typeof PullRequestRoundNotNeeded[keyof typeof PullRequestRoundNotNeeded];
export const PullRequestRoundState = {
  NotNeeded: 'NOT_NEEDED',
  Ready: 'READY',
  Sent: 'SENT',
  Waiting: 'WAITING',
  Working: 'WORKING'
} as const;

export type PullRequestRoundState = typeof PullRequestRoundState[keyof typeof PullRequestRoundState];
export type PullRequestSendInput = {
  description: Scalars['String']['input'];
  ref: PullRequestRef;
  signOff: Scalars['Boolean']['input'];
  title: Scalars['String']['input'];
};

export const PullRequestStage = {
  Approve: 'APPROVE',
  Fix: 'FIX',
  Merged: 'MERGED',
  Review: 'REVIEW',
  Walkthrough: 'WALKTHROUGH'
} as const;

export type PullRequestStage = typeof PullRequestStage[keyof typeof PullRequestStage];
export type PullRequestWalkthroughCard = {
  __typename?: 'PullRequestWalkthroughCard';
  answered: Scalars['Int']['output'];
  passedAt?: Maybe<Scalars['String']['output']>;
  questions: Scalars['Int']['output'];
  readers?: Maybe<Scalars['Int']['output']>;
  shared: Scalars['Boolean']['output'];
};

export type PullRequestWaysOn = {
  __typename?: 'PullRequestWaysOn';
  course?: Maybe<Scalars['String']['output']>;
  lessonIssues?: Maybe<Scalars['String']['output']>;
  lessonQuestions?: Maybe<Scalars['String']['output']>;
};

export type PullRequestsMerged = {
  __typename?: 'PullRequestsMerged';
  newest?: Maybe<PullRequestListRow>;
  newestPublicPage: Scalars['Boolean']['output'];
};

export type Query = {
  __typename?: 'Query';
  buildAddress: BuildAddress;
  buildBar?: Maybe<BuildBar>;
  buildCourseProjects: Array<BuildProjectCard>;
  buildHome?: Maybe<BuildHome>;
  buildMine?: Maybe<BuildMineList>;
  buildProject?: Maybe<BuildProjectPage>;
  buildProjectMine?: Maybe<BuildProjectMine>;
  buildProjects: Array<BuildProjectCard>;
  buildProjectsMine?: Maybe<Array<BuildMine>>;
  buildSettings?: Maybe<BuildSettings>;
  buildStart?: Maybe<BuildStart>;
  buildStep?: Maybe<BuildStepPage>;
  buildStepMine?: Maybe<BuildStepMine>;
  buildTest?: Maybe<BuildTest>;
  contribute?: Maybe<Contribute>;
  contributeActivity?: Maybe<ContributeActivity>;
  contributeAgentConnected?: Maybe<ContributeAgentConnected>;
  contributeAgentPage?: Maybe<ContributeAgentPage>;
  contributeAttempt?: Maybe<ContributeAttemptDetail>;
  contributeAttemptRef?: Maybe<ContributeAttemptRef>;
  contributeAttempts?: Maybe<Array<ContributeAttempt>>;
  contributeChanges?: Maybe<ContributeChanges>;
  contributeContributions?: Maybe<ContributeContributions>;
  contributeEmailSettings?: Maybe<ContributeEmailSettings>;
  contributeFairUseNotice?: Maybe<ContributeFairUseNotice>;
  contributeFairUseNotices?: Maybe<ContributeFairUseNotices>;
  contributeFeedComputedAt?: Maybe<ContributeFeedComputedAt>;
  contributeIssueStatus?: Maybe<Array<ContributeIssueStatus>>;
  contributeIssues?: Maybe<ContributeIssuePage>;
  contributeLedger?: Maybe<ContributeLedger>;
  contributeLedgerOpen: Scalars['Boolean']['output'];
  contributeMaintainerFacts: ContributeMaintainerFacts;
  contributeMcpSignIn: Scalars['Boolean']['output'];
  contributeNeedsYou?: Maybe<ContributeNeedsYouAnswer>;
  contributeNewestMerged?: Maybe<Array<ContributeMergedPr>>;
  contributeOAuthRequest?: Maybe<ContributeOAuthRequest>;
  contributeOpen: Scalars['Boolean']['output'];
  contributePrCard: ContributePrCardView;
  contributePrNotes?: Maybe<ContributePrNotes>;
  contributePrTimeline?: Maybe<ContributePrTimelineAnswer>;
  contributePrTimelineByAttempt?: Maybe<ContributePrTimelineAnswer>;
  contributeProfileLanguages: Array<ContributeLanguage>;
  contributeRepliesWaiting?: Maybe<Array<ContributeReplyWaiting>>;
  contributeRuns?: Maybe<ContributeRuns>;
  contributeSet?: Maybe<ContributeSet>;
  contributeSetup: Scalars['Boolean']['output'];
  contributeSetupState: ContributeSetupState;
  country?: Maybe<Array<Country>>;
  countryLanguageRankings: Array<RankCountryLanguageWithUser>;
  countryLanguageSummary: Array<CountryLanguageSummary>;
  countryRankByLogin?: Maybe<RankCountry>;
  countryRankings: Array<RankCountry>;
  countrySummary: Array<CountrySummary>;
  following?: Maybe<Array<FollowSubscriber>>;
  followingByToken: Array<FollowSubscriber>;
  globalRankByLogin?: Maybe<RankGlobal>;
  globalRankings: Array<RankGlobal>;
  heroApply: HeroApplyView;
  heroApplyResolve?: Maybe<HeroApplyResolved>;
  homeProducts?: Maybe<HomeProducts>;
  insight?: Maybe<InsightPost>;
  insights: Array<InsightPost>;
  interviewAddress: InterviewAddress;
  interviewCompany?: Maybe<InterviewCompanyPage>;
  interviewLogo?: Maybe<Scalars['String']['output']>;
  interviewNext?: Maybe<InterviewNext>;
  interviewPlan?: Maybe<InterviewPlanPage>;
  interviewPlanMine?: Maybe<InterviewPlanMine>;
  interviewsBar?: Maybe<InterviewsBar>;
  interviewsForCourse: InterviewsForCourse;
  interviewsForCourses: InterviewsForCourses;
  interviewsHome: InterviewsHome;
  interviewsMine?: Maybe<InterviewsMine>;
  interviewsMyHome?: Maybe<InterviewsMyHome>;
  interviewsOpen: Scalars['Boolean']['output'];
  interviewsOpenToEveryone: Scalars['Boolean']['output'];
  issueLooksToday?: Maybe<IssueLooksToday>;
  issueNumbers: IssueNumbers;
  issuePage?: Maybe<IssuePage>;
  issuesForProfile: Array<ContributeIssue>;
  languageRankings: Array<RankLanguageWithUser>;
  languageSummary: Array<LanguageSummary>;
  learnAddress: LearnAddress;
  learnAttemptLesson?: Maybe<LearnAttemptLesson>;
  learnBar?: Maybe<LearnBar>;
  learnCheck?: Maybe<LearnCheck>;
  learnCourse?: Maybe<LearnCourse>;
  learnCourseMine?: Maybe<LearnCourseMine>;
  learnCourses: Array<LearnCourseCard>;
  learnCoursesMine?: Maybe<Array<LearnCourseMineCard>>;
  learnEmailSettings?: Maybe<LearnEmailSettings>;
  learnEntityCard?: Maybe<LearnEntityCard>;
  learnFix?: Maybe<LearnFix>;
  learnFixAddress: LearnFixAddress;
  learnFixMine?: Maybe<LearnFixMine>;
  learnFixes: LearnFixes;
  learnHistory?: Maybe<LearnHistory>;
  learnHome?: Maybe<LearnHome>;
  learnLesson?: Maybe<LearnLesson>;
  learnLessonMine?: Maybe<LearnLessonMine>;
  learnLessons: Array<LearnLessonListItem>;
  learnMyFixes?: Maybe<Array<LearnMyFix>>;
  learnMyProgress?: Maybe<LearnMyProgress>;
  learnMyWalkthroughAnswers?: Maybe<LearnWalkthroughAnswers>;
  learnMyWalkthroughs?: Maybe<Array<LearnMyWalkthrough>>;
  learnProjectCourse?: Maybe<LearnCourse>;
  learnQueue?: Maybe<LearnQueue>;
  learnQueuePublic: LearnQueuePublic;
  learnReview?: Maybe<LearnReview>;
  learnSetupOfMine?: Maybe<LearnSetup>;
  learnWalkthrough?: Maybe<LearnWalkthrough>;
  learnWalkthroughAnswers?: Maybe<LearnWalkthroughAnswers>;
  maintainerRepos: ContributeMaintainerRepos;
  myLearnAttempts: MyLearnAttempts;
  orgRankTotal: Scalars['Int']['output'];
  orgRankings: Array<RankOrg>;
  orgSitemapParts: Scalars['Int']['output'];
  organization?: Maybe<Organization>;
  orgsForSitemap: Array<Scalars['String']['output']>;
  ownProfilePicks?: Maybe<ContributeOwnPicks>;
  package?: Maybe<Package>;
  packageFollow?: Maybe<Array<PackageFollow>>;
  packageFollowChannels?: Maybe<PackageFollowChannels>;
  packageRankingFacts?: Maybe<PackageRankingFacts>;
  packageRankings?: Maybe<Array<PackageRankRow>>;
  packageSitemapParts?: Maybe<Scalars['Int']['output']>;
  packagesForSitemap?: Maybe<Array<Scalars['String']['output']>>;
  profilesForSitemap: Array<ProfileForSitemap>;
  publicPrTimelines: Array<ContributePublicPrTimeline>;
  pullRequestApproval?: Maybe<PullRequestApproval>;
  pullRequestList?: Maybe<PullRequestList>;
  pullRequestPage?: Maybe<PullRequestPage>;
  rankTiersByName?: Maybe<RankTier>;
  repo?: Maybe<Repo>;
  repoLanguages: Array<RepoLanguageSummary>;
  repoRankTiers?: Maybe<RepoRankTiers>;
  repoRankings: Array<RankRepo>;
  repoSitemapParts: Scalars['Int']['output'];
  repoTabSitemapParts?: Maybe<Scalars['Int']['output']>;
  repoTabsForSitemap?: Maybe<Array<Scalars['String']['output']>>;
  reposForSitemap: Array<Scalars['String']['output']>;
  skillsBrief?: Maybe<SkillsBrief>;
  skillsFixes?: Maybe<SkillsFixes>;
  skillsLogins: SkillsLogins;
  skillsMine?: Maybe<SkillsMine>;
  skillsPage?: Maybe<SkillsPage>;
  socialWeekReports: Array<SocialWeekReport>;
  startPageAttempt?: Maybe<StartPageAttempt>;
  startPageIssue: StartPageIssue;
  unsungHero?: Maybe<UnsungHero>;
  unsungHeroAdmin: UnsungHeroAdminView;
  unsungHeroLink?: Maybe<UnsungHeroLink>;
  unsungHeroes?: Maybe<UnsungHeroes>;
  user?: Maybe<User>;
  users?: Maybe<Array<User>>;
};


export type QueryBuildAddressArgs = {
  project: Scalars['String']['input'];
  step?: InputMaybe<Scalars['String']['input']>;
};


export type QueryBuildCourseProjectsArgs = {
  course: Scalars['String']['input'];
};


export type QueryBuildProjectArgs = {
  slug: Scalars['String']['input'];
};


export type QueryBuildProjectMineArgs = {
  slug: Scalars['String']['input'];
};


export type QueryBuildStartArgs = {
  project?: InputMaybe<Scalars['String']['input']>;
};


export type QueryBuildStepArgs = {
  project: Scalars['String']['input'];
  step: Scalars['String']['input'];
};


export type QueryBuildStepMineArgs = {
  project: Scalars['String']['input'];
  step: Scalars['String']['input'];
};


export type QueryBuildTestArgs = {
  kind: Scalars['String']['input'];
  language?: InputMaybe<Scalars['String']['input']>;
  project: Scalars['String']['input'];
};


export type QueryContributeAgentConnectedArgs = {
  since?: InputMaybe<Scalars['DateTime']['input']>;
  tokenId?: InputMaybe<Scalars['ID']['input']>;
};


export type QueryContributeAttemptArgs = {
  id: Scalars['ID']['input'];
};


export type QueryContributeAttemptRefArgs = {
  number: Scalars['Int']['input'];
  owner: Scalars['String']['input'];
  repo: Scalars['String']['input'];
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
  mode?: InputMaybe<ContributeAttemptMode>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  state?: InputMaybe<ContributeContributionState>;
};


export type QueryContributeFairUseNoticeArgs = {
  id: Scalars['ID']['input'];
};


export type QueryContributeIssueStatusArgs = {
  issueIds?: InputMaybe<Array<Scalars['ID']['input']>>;
  maskIds?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type QueryContributeIssuesArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  filter?: InputMaybe<ContributeIssuesFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryContributeNeedsYouArgs = {
  countOnly?: InputMaybe<Scalars['Boolean']['input']>;
};


export type QueryContributeNewestMergedArgs = {
  open?: InputMaybe<Scalars['Boolean']['input']>;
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


export type QueryContributePrTimelineArgs = {
  number: Scalars['Int']['input'];
  owner: Scalars['String']['input'];
  repo: Scalars['String']['input'];
};


export type QueryContributePrTimelineByAttemptArgs = {
  id: Scalars['ID']['input'];
};


export type QueryContributeRunsArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  filter?: InputMaybe<ContributeRunsFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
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


export type QueryFollowingByTokenArgs = {
  followToken?: InputMaybe<Scalars['String']['input']>;
  manageToken?: InputMaybe<Scalars['String']['input']>;
};


export type QueryGlobalRankByLoginArgs = {
  login: Scalars['String']['input'];
};


export type QueryGlobalRankingsArgs = {
  limit?: Scalars['Int']['input'];
  offset?: Scalars['Int']['input'];
  order?: RankOrder;
};


export type QueryHeroApplyResolveArgs = {
  input: Scalars['String']['input'];
};


export type QueryInsightArgs = {
  id: Scalars['ID']['input'];
};


export type QueryInsightsArgs = {
  limit?: Scalars['Int']['input'];
  skip?: Scalars['Int']['input'];
};


export type QueryInterviewAddressArgs = {
  company: Scalars['String']['input'];
  plan?: InputMaybe<Scalars['String']['input']>;
};


export type QueryInterviewCompanyArgs = {
  company: Scalars['String']['input'];
};


export type QueryInterviewLogoArgs = {
  company: Scalars['String']['input'];
  size: Scalars['Int']['input'];
};


export type QueryInterviewNextArgs = {
  after: Scalars['String']['input'];
  company: Scalars['String']['input'];
  plan: Scalars['String']['input'];
};


export type QueryInterviewPlanArgs = {
  company: Scalars['String']['input'];
  plan: Scalars['String']['input'];
};


export type QueryInterviewPlanMineArgs = {
  company: Scalars['String']['input'];
  plan: Scalars['String']['input'];
};


export type QueryInterviewsForCourseArgs = {
  course: Scalars['String']['input'];
};


export type QueryIssuePageArgs = {
  id: Scalars['ID']['input'];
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


export type QueryLearnAddressArgs = {
  kind: Scalars['String']['input'];
  slug: Scalars['String']['input'];
};


export type QueryLearnAttemptLessonArgs = {
  attemptId: Scalars['ID']['input'];
};


export type QueryLearnCheckArgs = {
  course: Scalars['String']['input'];
};


export type QueryLearnCourseArgs = {
  slug: Scalars['String']['input'];
};


export type QueryLearnCourseMineArgs = {
  slug: Scalars['String']['input'];
};


export type QueryLearnEntityCardArgs = {
  org?: InputMaybe<Scalars['String']['input']>;
  repo?: InputMaybe<Scalars['String']['input']>;
};


export type QueryLearnFixArgs = {
  ref: LearnFixRef;
};


export type QueryLearnFixAddressArgs = {
  attempt?: InputMaybe<Scalars['ID']['input']>;
  login?: InputMaybe<Scalars['String']['input']>;
  ref?: InputMaybe<LearnFixRef>;
  slug?: InputMaybe<Scalars['String']['input']>;
};


export type QueryLearnFixMineArgs = {
  ref: LearnFixRef;
};


export type QueryLearnFixesArgs = {
  input: LearnFixesInput;
};


export type QueryLearnHistoryArgs = {
  before?: InputMaybe<Scalars['String']['input']>;
};


export type QueryLearnLessonArgs = {
  slug: Scalars['String']['input'];
};


export type QueryLearnLessonMineArgs = {
  slug: Scalars['String']['input'];
};


export type QueryLearnMyWalkthroughAnswersArgs = {
  ref: LearnFixRef;
};


export type QueryLearnProjectCourseArgs = {
  org?: InputMaybe<Scalars['String']['input']>;
  repo?: InputMaybe<Scalars['String']['input']>;
};


export type QueryLearnQueueArgs = {
  input: LearnQueueInput;
  issuesPage?: InputMaybe<Scalars['Boolean']['input']>;
};


export type QueryLearnQueuePublicArgs = {
  input: LearnQueuePublicInput;
};


export type QueryLearnReviewArgs = {
  course?: InputMaybe<Scalars['String']['input']>;
};


export type QueryLearnWalkthroughArgs = {
  ref: LearnFixRef;
};


export type QueryLearnWalkthroughAnswersArgs = {
  login: Scalars['String']['input'];
  ref: LearnFixRef;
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


export type QueryOwnProfilePicksArgs = {
  login: Scalars['String']['input'];
};


export type QueryPackageArgs = {
  name: Scalars['String']['input'];
  registry: PackageRegistry;
};


export type QueryPackageFollowArgs = {
  packages: Array<FollowPackageInput>;
};


export type QueryPackageFollowChannelsArgs = {
  package?: InputMaybe<FollowPackageInput>;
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


export type QueryPullRequestApprovalArgs = {
  ref: PullRequestRef;
};


export type QueryPullRequestListArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPullRequestPageArgs = {
  ref: PullRequestRef;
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


export type QuerySkillsBriefArgs = {
  login: Scalars['String']['input'];
};


export type QuerySkillsFixesArgs = {
  after: Scalars['String']['input'];
  login: Scalars['String']['input'];
};


export type QuerySkillsLoginsArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
};


export type QuerySkillsPageArgs = {
  login: Scalars['String']['input'];
};


export type QuerySocialWeekReportsArgs = {
  limit?: Scalars['Int']['input'];
};


export type QueryStartPageAttemptArgs = {
  number: Scalars['Int']['input'];
  repo: Scalars['String']['input'];
};


export type QueryStartPageIssueArgs = {
  mode?: ContributeAttemptMode;
  number: Scalars['Int']['input'];
  repo: Scalars['String']['input'];
};


export type QueryUnsungHeroLinkArgs = {
  token: Scalars['String']['input'];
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
};

export type RankOrgWithoutOrganization = {
  __typename?: 'RankOrgWithoutOrganization';
  githubId: Scalars['String']['output'];
  s?: Maybe<Scalars['Int']['output']>;
  sD?: Maybe<Scalars['Int']['output']>;
  sM?: Maybe<Scalars['Int']['output']>;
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
  packages?: Maybe<RepoPackages>;
  pull?: Maybe<RepoPull>;
  pulse?: Maybe<RepoPulseFacts>;
  pulseContributors?: Maybe<OrgPulseContributorPage>;
  pulseSeries?: Maybe<OrgPulseSeries>;
  rank?: Maybe<RankRepo>;
  rankGoal?: Maybe<RankGoal>;
  renamedTo?: Maybe<Scalars['String']['output']>;
  siblings?: Maybe<Array<RepoSibling>>;
  stars: Scalars['Int']['output'];
  starsBest?: Maybe<RepoStarsBest>;
  starsCheck?: Maybe<RepoStarsCheck>;
  unsungHero?: Maybe<RepoUnsungHero>;
  usedBy?: Maybe<RepoUsedBy>;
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


export type RepoUsedByArgs = {
  hideArchived?: Scalars['Boolean']['input'];
  limit?: Scalars['Int']['input'];
  offset?: Scalars['Int']['input'];
  package?: InputMaybe<Scalars['String']['input']>;
  registry?: InputMaybe<PackageRegistry>;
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

export type RepoDownloadsMonth = {
  __typename?: 'RepoDownloadsMonth';
  count: Scalars['Float']['output'];
  month: Scalars['String']['output'];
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

export type RepoPackage = {
  __typename?: 'RepoPackage';
  dependents: Scalars['Int']['output'];
  displayName?: Maybe<Scalars['String']['output']>;
  downloadsMonth?: Maybe<RepoDownloadsMonth>;
  name: Scalars['String']['output'];
  registry: PackageRegistry;
};

export type RepoPackages = {
  __typename?: 'RepoPackages';
  dependents: Scalars['Int']['output'];
  dependentsArchived: Scalars['Int']['output'];
  dependentsReadAt?: Maybe<Scalars['DateTime']['output']>;
  downloadsMonth?: Maybe<RepoDownloadsMonth>;
  downloadsNextAt?: Maybe<Scalars['DateTime']['output']>;
  downloadsReadAt?: Maybe<Scalars['DateTime']['output']>;
  items: Array<RepoPackage>;
  nextDependentsReadAt?: Maybe<Scalars['DateTime']['output']>;
  total: Scalars['Int']['output'];
};

export type RepoPull = {
  __typename?: 'RepoPull';
  finishedAt?: Maybe<Scalars['DateTime']['output']>;
  requestedAt: Scalars['DateTime']['output'];
  status: Scalars['String']['output'];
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

export type RepoUnsungHero = {
  __typename?: 'RepoUnsungHero';
  startsAt: Scalars['DateTime']['output'];
  week: Scalars['String']['output'];
};

export type RepoUsedBy = {
  __typename?: 'RepoUsedBy';
  archived: Scalars['Int']['output'];
  items: Array<RepoUsedByItem>;
  total: Scalars['Int']['output'];
};

export type RepoUsedByItem = {
  __typename?: 'RepoUsedByItem';
  archived: Scalars['Boolean']['output'];
  nameWithOwner: Scalars['String']['output'];
  ownerAvatarUrl?: Maybe<Scalars['String']['output']>;
  stars: Scalars['Int']['output'];
  uses: Array<Scalars['String']['output']>;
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
export type SkillsBrief = {
  __typename?: 'SkillsBrief';
  login: Scalars['String']['output'];
  numbers: SkillsNumbers;
};

export type SkillsBuilt = {
  __typename?: 'SkillsBuilt';
  answeredAll: Scalars['Boolean']['output'];
  builtAt: Scalars['String']['output'];
  gold: Scalars['Boolean']['output'];
  languages: Array<Scalars['String']['output']>;
  line: Scalars['String']['output'];
  parts: Scalars['Int']['output'];
  partsOf: Scalars['Int']['output'];
  project: Scalars['String']['output'];
  steps: Scalars['Int']['output'];
  thing: Scalars['String']['output'];
};

export type SkillsCourse = {
  __typename?: 'SkillsCourse';
  course: LearnCourseCard;
  finishedAt?: Maybe<Scalars['String']['output']>;
  groups: Array<SkillsGroup>;
  learned: Scalars['Int']['output'];
  mastered: Scalars['Int']['output'];
  notStarted: Array<Scalars['String']['output']>;
  practised: Scalars['Int']['output'];
};

export type SkillsFigure = {
  __typename?: 'SkillsFigure';
  also?: Maybe<Scalars['String']['output']>;
  key: SkillsFigureKey;
  name?: Maybe<Scalars['String']['output']>;
  second?: Maybe<Scalars['Int']['output']>;
  value?: Maybe<Scalars['Int']['output']>;
};

export const SkillsFigureKey = {
  Agent: 'AGENT',
  DaysActive: 'DAYS_ACTIVE',
  FixesMerged: 'FIXES_MERGED',
  Helped: 'HELPED',
  LessonsLearned: 'LESSONS_LEARNED',
  Mastered: 'MASTERED',
  Practised: 'PRACTISED',
  ProjectsBuilt: 'PROJECTS_BUILT',
  PullRequestsOpen: 'PULL_REQUESTS_OPEN'
} as const;

export type SkillsFigureKey = typeof SkillsFigureKey[keyof typeof SkillsFigureKey];
export type SkillsFix = {
  __typename?: 'SkillsFix';
  issueNumber: Scalars['Int']['output'];
  issueUrl: Scalars['String']['output'];
  language?: Maybe<Scalars['String']['output']>;
  lesson?: Maybe<LearnIssueLesson>;
  made: LearnFixMade;
  mergedAt?: Maybe<Scalars['String']['output']>;
  number: Scalars['Int']['output'];
  page: Scalars['Boolean']['output'];
  repo: Scalars['String']['output'];
  state: LearnFixState;
  title: Scalars['String']['output'];
  url: Scalars['String']['output'];
};

export type SkillsFixes = {
  __typename?: 'SkillsFixes';
  next?: Maybe<Scalars['String']['output']>;
  rows: Array<SkillsFix>;
  total: Scalars['Int']['output'];
};

export type SkillsGroup = {
  __typename?: 'SkillsGroup';
  learned: Scalars['Int']['output'];
  lessons: Array<SkillsLesson>;
  name: Scalars['String']['output'];
  slug: Scalars['String']['output'];
};

export const SkillsKind = {
  Both: 'BOTH',
  Builder: 'BUILDER',
  Contributor: 'CONTRIBUTOR',
  Learner: 'LEARNER'
} as const;

export type SkillsKind = typeof SkillsKind[keyof typeof SkillsKind];
export type SkillsLesson = {
  __typename?: 'SkillsLesson';
  depth: LearnDepth;
  fix: Scalars['Boolean']['output'];
  level: LearnLessonLevel;
  slug: Scalars['String']['output'];
  title: Scalars['String']['output'];
};

export type SkillsLogins = {
  __typename?: 'SkillsLogins';
  logins: Array<Scalars['String']['output']>;
  next?: Maybe<Scalars['String']['output']>;
};

export type SkillsMine = {
  __typename?: 'SkillsMine';
  numbers?: Maybe<IssueNumbers>;
  page?: Maybe<SkillsPage>;
  state: SkillsState;
  tabNew: Scalars['Boolean']['output'];
  usesBuild: Scalars['Boolean']['output'];
  usesContribute: Scalars['Boolean']['output'];
  usesLearn: Scalars['Boolean']['output'];
};

export type SkillsNumbers = {
  __typename?: 'SkillsNumbers';
  blockFigures: Array<SkillsFigure>;
  built: Scalars['Int']['output'];
  courses: Scalars['Int']['output'];
  figures: Array<SkillsFigure>;
  fixes: Scalars['Int']['output'];
  kind: SkillsKind;
  languages: Array<Scalars['String']['output']>;
  made: Array<LearnFixMade>;
  since: Scalars['String']['output'];
};

export type SkillsPage = {
  __typename?: 'SkillsPage';
  built: Array<SkillsBuilt>;
  courses: Array<SkillsCourse>;
  fixes: SkillsFixes;
  indexable: Scalars['Boolean']['output'];
  login: Scalars['String']['output'];
  numbers: SkillsNumbers;
};

export const SkillsState = {
  Hidden: 'HIDDEN',
  New: 'NEW',
  NothingYet: 'NOTHING_YET',
  Public: 'PUBLIC'
} as const;

export type SkillsState = typeof SkillsState[keyof typeof SkillsState];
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
export type StartPageAttempt = {
  __typename?: 'StartPageAttempt';
  id: Scalars['ID']['output'];
  mode: ContributeAttemptMode;
  state: ContributeAttemptState;
};

export type StartPageIssue = {
  __typename?: 'StartPageIssue';
  attempt?: Maybe<StartPageAttempt>;
  issue?: Maybe<LearnIssue>;
  limit?: Maybe<Scalars['String']['output']>;
  masked?: Maybe<MaskedIssue>;
  number?: Maybe<Scalars['Int']['output']>;
  places?: Maybe<ContributePlaces>;
  refusal?: Maybe<StartPageRefusal>;
  repo?: Maybe<Scalars['String']['output']>;
};

export const StartPageRefusal = {
  AccountPaused: 'ACCOUNT_PAUSED',
  Closed: 'CLOSED',
  DailyLimit: 'DAILY_LIMIT',
  LimitReached: 'LIMIT_REACHED',
  OwnInProgress: 'OWN_IN_PROGRESS',
  RepoUnavailable: 'REPO_UNAVAILABLE',
  Taken: 'TAKEN',
  Unavailable: 'UNAVAILABLE',
  Yours: 'YOURS'
} as const;

export type StartPageRefusal = typeof StartPageRefusal[keyof typeof StartPageRefusal];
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

export type UnsungHero = {
  __typename?: 'UnsungHero';
  endsAt: Scalars['DateTime']['output'];
  facts: UnsungHeroLinkFacts;
  line: Scalars['String']['output'];
  live: Scalars['Boolean']['output'];
  maintainer: UnsungHeroLinkMaintainer;
  package: UnsungHeroLinkPackage;
  repo: UnsungHeroLinkRepo;
  starsAtStart?: Maybe<Scalars['Int']['output']>;
  starsGained: Scalars['Int']['output'];
  starsNow?: Maybe<Scalars['Int']['output']>;
  starsReadAt?: Maybe<Scalars['DateTime']['output']>;
  startsAt: Scalars['DateTime']['output'];
  text: Scalars['String']['output'];
  week: Scalars['String']['output'];
};

export type UnsungHeroActionResult = {
  __typename?: 'UnsungHeroActionResult';
  ok: Scalars['Boolean']['output'];
  refusal?: Maybe<UnsungHeroRefusal>;
  slot?: Maybe<UnsungHeroSlotView>;
};

export type UnsungHeroAdminView = {
  __typename?: 'UnsungHeroAdminView';
  applicationCounts: UnsungHeroApplicationCounts;
  applications: UnsungHeroApplicationsView;
  firstOpenWeek: UnsungHeroWeekView;
  live: Array<UnsungHeroSlotView>;
  nextWeek: UnsungHeroWeekView;
  optOuts: Array<UnsungHeroOptOutView>;
  past: Array<UnsungHeroSlotView>;
  shortlist: Array<UnsungHeroCandidateView>;
  shortlistBuiltAt?: Maybe<Scalars['DateTime']['output']>;
  upcoming: Array<UnsungHeroSlotView>;
};

export type UnsungHeroApplicantView = {
  __typename?: 'UnsungHeroApplicantView';
  login: Scalars['String']['output'];
  owned: Scalars['Boolean']['output'];
};

export type UnsungHeroApplicationActionResult = {
  __typename?: 'UnsungHeroApplicationActionResult';
  application?: Maybe<UnsungHeroApplicationView>;
  ok: Scalars['Boolean']['output'];
  refusal?: Maybe<UnsungHeroRefusal>;
};

export type UnsungHeroApplicationCounts = {
  __typename?: 'UnsungHeroApplicationCounts';
  inReview: Scalars['Int']['output'];
  notPicked: Scalars['Int']['output'];
  scheduled: Scalars['Int']['output'];
};

export type UnsungHeroApplicationOwnerView = {
  __typename?: 'UnsungHeroApplicationOwnerView';
  followers?: Maybe<Scalars['Int']['output']>;
  githubId?: Maybe<Scalars['String']['output']>;
  hasEmail?: Maybe<Scalars['Boolean']['output']>;
  login?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
};

export type UnsungHeroApplicationRepoView = {
  __typename?: 'UnsungHeroApplicationRepoView';
  githubId: Scalars['String']['output'];
  nameWithOwner: Scalars['String']['output'];
};

export type UnsungHeroApplicationSlotView = {
  __typename?: 'UnsungHeroApplicationSlotView';
  id: Scalars['ID']['output'];
  startsAt: Scalars['DateTime']['output'];
  status: UnsungHeroStatus;
  week: Scalars['String']['output'];
};

export const UnsungHeroApplicationStatus = {
  InReview: 'IN_REVIEW',
  NotPicked: 'NOT_PICKED',
  Scheduled: 'SCHEDULED',
  Scheduling: 'SCHEDULING'
} as const;

export type UnsungHeroApplicationStatus = typeof UnsungHeroApplicationStatus[keyof typeof UnsungHeroApplicationStatus];
export type UnsungHeroApplicationView = {
  __typename?: 'UnsungHeroApplicationView';
  applicant: UnsungHeroApplicantView;
  decidedAt?: Maybe<Scalars['DateTime']['output']>;
  decidedBy?: Maybe<Scalars['String']['output']>;
  dependents?: Maybe<Scalars['Int']['output']>;
  downloads?: Maybe<Scalars['Float']['output']>;
  downloadsPer?: Maybe<UnsungHeroDownloadsPer>;
  id: Scalars['ID']['output'];
  liveCheck?: Maybe<UnsungHeroLiveCheckView>;
  misses: Array<UnsungHeroMissView>;
  note?: Maybe<Scalars['String']['output']>;
  owner?: Maybe<UnsungHeroApplicationOwnerView>;
  package?: Maybe<UnsungHeroPackageView>;
  repo?: Maybe<UnsungHeroApplicationRepoView>;
  sentAt: Scalars['DateTime']['output'];
  slot?: Maybe<UnsungHeroApplicationSlotView>;
  stars?: Maybe<Scalars['Int']['output']>;
  status: UnsungHeroApplicationStatus;
  typed?: Maybe<Scalars['String']['output']>;
};

export type UnsungHeroApplicationsView = {
  __typename?: 'UnsungHeroApplicationsView';
  inReview: Array<UnsungHeroApplicationView>;
  notPicked: Array<UnsungHeroApplicationView>;
  scheduled: Array<UnsungHeroApplicationView>;
};

export type UnsungHeroCandidateView = {
  __typename?: 'UnsungHeroCandidateView';
  dependents?: Maybe<Scalars['Int']['output']>;
  downloads?: Maybe<Scalars['Float']['output']>;
  downloadsPer?: Maybe<UnsungHeroDownloadsPer>;
  downloadsRank: Scalars['Int']['output'];
  liveCheck?: Maybe<UnsungHeroLiveCheckView>;
  misses: Array<UnsungHeroMissView>;
  owner: UnsungHeroOwnerView;
  package: UnsungHeroPackageView;
  position: Scalars['Int']['output'];
  pushedAt?: Maybe<Scalars['DateTime']['output']>;
  rank: Scalars['Int']['output'];
  rankBy: UnsungHeroRankBy;
  repo: UnsungHeroRepoView;
  score: Scalars['Float']['output'];
  stars: Scalars['Int']['output'];
  weeklyDownloads: Scalars['Float']['output'];
};

export const UnsungHeroDownloadsPer = {
  Month: 'MONTH',
  Week: 'WEEK'
} as const;

export type UnsungHeroDownloadsPer = typeof UnsungHeroDownloadsPer[keyof typeof UnsungHeroDownloadsPer];
export type UnsungHeroFactsView = {
  __typename?: 'UnsungHeroFactsView';
  contributors?: Maybe<Scalars['Int']['output']>;
  dependents?: Maybe<Scalars['Int']['output']>;
  downloads?: Maybe<Scalars['Float']['output']>;
  downloadsPer?: Maybe<UnsungHeroDownloadsPer>;
  weeklyDownloads: Scalars['Float']['output'];
};

export type UnsungHeroLink = {
  __typename?: 'UnsungHeroLink';
  canOptOut: Scalars['Boolean']['output'];
  endsAt: Scalars['DateTime']['output'];
  facts: UnsungHeroLinkFacts;
  line: Scalars['String']['output'];
  maintainer: UnsungHeroLinkMaintainer;
  package: UnsungHeroLinkPackage;
  repo: UnsungHeroLinkRepo;
  stars?: Maybe<Scalars['Int']['output']>;
  starsAtStart?: Maybe<Scalars['Int']['output']>;
  startsAt: Scalars['DateTime']['output'];
  state: UnsungHeroLinkState;
  text: Scalars['String']['output'];
  undoUntil?: Maybe<Scalars['DateTime']['output']>;
};

export type UnsungHeroLinkAnswer = {
  __typename?: 'UnsungHeroLinkAnswer';
  link?: Maybe<UnsungHeroLink>;
  result: UnsungHeroLinkResult;
};

export type UnsungHeroLinkFacts = {
  __typename?: 'UnsungHeroLinkFacts';
  contributors?: Maybe<Scalars['Int']['output']>;
  dependents?: Maybe<Scalars['Int']['output']>;
  downloads?: Maybe<Scalars['Float']['output']>;
  downloadsPer?: Maybe<UnsungHeroDownloadsPer>;
  weeklyDownloads: Scalars['Float']['output'];
};

export type UnsungHeroLinkMaintainer = {
  __typename?: 'UnsungHeroLinkMaintainer';
  login: Scalars['String']['output'];
  name?: Maybe<Scalars['String']['output']>;
};

export type UnsungHeroLinkPackage = {
  __typename?: 'UnsungHeroLinkPackage';
  name: Scalars['String']['output'];
  registry: PackageRegistry;
};

export type UnsungHeroLinkRepo = {
  __typename?: 'UnsungHeroLinkRepo';
  createdAt?: Maybe<Scalars['DateTime']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  nameWithOwner: Scalars['String']['output'];
};

export const UnsungHeroLinkResult = {
  AlreadyOptedOut: 'ALREADY_OPTED_OUT',
  Expired: 'EXPIRED',
  NotOptedOut: 'NOT_OPTED_OUT',
  NotPossible: 'NOT_POSSIBLE',
  OptedOut: 'OPTED_OUT',
  Restored: 'RESTORED',
  Undone: 'UNDONE',
  Unknown: 'UNKNOWN',
  WeekTaken: 'WEEK_TAKEN'
} as const;

export type UnsungHeroLinkResult = typeof UnsungHeroLinkResult[keyof typeof UnsungHeroLinkResult];
export const UnsungHeroLinkState = {
  Cancelled: 'CANCELLED',
  Done: 'DONE',
  Live: 'LIVE',
  OptedOut: 'OPTED_OUT',
  Upcoming: 'UPCOMING'
} as const;

export type UnsungHeroLinkState = typeof UnsungHeroLinkState[keyof typeof UnsungHeroLinkState];
export type UnsungHeroLiveCheckResult = {
  __typename?: 'UnsungHeroLiveCheckResult';
  check?: Maybe<UnsungHeroLiveCheckView>;
  refusal?: Maybe<UnsungHeroRefusal>;
};

export type UnsungHeroLiveCheckView = {
  __typename?: 'UnsungHeroLiveCheckView';
  advisories: Array<Scalars['String']['output']>;
  advisoriesIncomplete: Scalars['Boolean']['output'];
  at: Scalars['DateTime']['output'];
  dependents?: Maybe<Scalars['Int']['output']>;
  downloads?: Maybe<Scalars['Float']['output']>;
  downloadsPer?: Maybe<UnsungHeroDownloadsPer>;
  firstName?: Maybe<Scalars['String']['output']>;
  githubStars?: Maybe<Scalars['Int']['output']>;
  hasEmail: Scalars['Boolean']['output'];
  isArchived?: Maybe<Scalars['Boolean']['output']>;
  isFork?: Maybe<Scalars['Boolean']['output']>;
  licenseSpdx?: Maybe<Scalars['String']['output']>;
  linked?: Maybe<Scalars['Boolean']['output']>;
  lookupAnswered: Scalars['Boolean']['output'];
  misses: Array<UnsungHeroMissView>;
  nameWithOwner?: Maybe<Scalars['String']['output']>;
  optedOut: Scalars['Boolean']['output'];
  outcome: UnsungHeroLiveOutcome;
  ownerFollowers?: Maybe<Scalars['Int']['output']>;
  ownerLogin?: Maybe<Scalars['String']['output']>;
  ownerType?: Maybe<Scalars['String']['output']>;
  package: UnsungHeroPackageView;
  pushedAt?: Maybe<Scalars['DateTime']['output']>;
  refusals: Array<UnsungHeroRefusal>;
  refusalsWithoutHeadsUp: Array<UnsungHeroRefusal>;
  weeklyDownloads?: Maybe<Scalars['Float']['output']>;
};

export const UnsungHeroLiveOutcome = {
  Found: 'FOUND',
  Missing: 'MISSING',
  Unavailable: 'UNAVAILABLE'
} as const;

export type UnsungHeroLiveOutcome = typeof UnsungHeroLiveOutcome[keyof typeof UnsungHeroLiveOutcome];
export type UnsungHeroMailView = {
  __typename?: 'UnsungHeroMailView';
  held: Scalars['Boolean']['output'];
  markedBy?: Maybe<Scalars['String']['output']>;
  noReceipt: Scalars['Boolean']['output'];
  queuedAt?: Maybe<Scalars['DateTime']['output']>;
  sentAt?: Maybe<Scalars['DateTime']['output']>;
};

export type UnsungHeroMaintainerView = {
  __typename?: 'UnsungHeroMaintainerView';
  githubId: Scalars['String']['output'];
  hasEmail: Scalars['Boolean']['output'];
  login: Scalars['String']['output'];
  name?: Maybe<Scalars['String']['output']>;
};

export const UnsungHeroMissCode = {
  Advisory: 'ADVISORY',
  Featured: 'FEATURED',
  Followers: 'FOLLOWERS',
  License: 'LICENSE',
  Light: 'LIGHT',
  NotFound: 'NOT_FOUND',
  NoEmail: 'NO_EMAIL',
  NoRepo: 'NO_REPO',
  OptedOut: 'OPTED_OUT',
  Organization: 'ORGANIZATION',
  Skipped: 'SKIPPED',
  Stale: 'STALE',
  Stars: 'STARS',
  Unlinked: 'UNLINKED'
} as const;

export type UnsungHeroMissCode = typeof UnsungHeroMissCode[keyof typeof UnsungHeroMissCode];
export type UnsungHeroMissView = {
  __typename?: 'UnsungHeroMissView';
  blocks: Scalars['Boolean']['output'];
  code: UnsungHeroMissCode;
  label: Scalars['String']['output'];
};

export type UnsungHeroOptOutView = {
  __typename?: 'UnsungHeroOptOutView';
  at: Scalars['DateTime']['output'];
  login: Scalars['String']['output'];
  maintainerGithubId: Scalars['String']['output'];
};

export type UnsungHeroOwnerView = {
  __typename?: 'UnsungHeroOwnerView';
  followers?: Maybe<Scalars['Int']['output']>;
  githubId: Scalars['String']['output'];
  hasEmail: Scalars['Boolean']['output'];
  login: Scalars['String']['output'];
  type: Scalars['String']['output'];
};

export type UnsungHeroPackageView = {
  __typename?: 'UnsungHeroPackageView';
  displayName?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  registry: PackageRegistry;
};

export const UnsungHeroRankBy = {
  Dependents: 'DEPENDENTS',
  Downloads: 'DOWNLOADS'
} as const;

export type UnsungHeroRankBy = typeof UnsungHeroRankBy[keyof typeof UnsungHeroRankBy];
export const UnsungHeroRefusal = {
  AlreadyFeatured: 'ALREADY_FEATURED',
  Archived: 'ARCHIVED',
  BadText: 'BAD_TEXT',
  BadWeek: 'BAD_WEEK',
  Fork: 'FORK',
  GithubUnavailable: 'GITHUB_UNAVAILABLE',
  LiveCheckStale: 'LIVE_CHECK_STALE',
  NotCancellable: 'NOT_CANCELLABLE',
  NotFound: 'NOT_FOUND',
  NotMarkable: 'NOT_MARKABLE',
  NotOnShortlist: 'NOT_ON_SHORTLIST',
  NoEmail: 'NO_EMAIL',
  NoLiveCheck: 'NO_LIVE_CHECK',
  OptedOut: 'OPTED_OUT',
  OtherPackage: 'OTHER_PACKAGE',
  OwnerRemoved: 'OWNER_REMOVED',
  PackagesUnavailable: 'PACKAGES_UNAVAILABLE',
  RepositoryGone: 'REPOSITORY_GONE',
  Skipped: 'SKIPPED',
  TooLate: 'TOO_LATE',
  Unlinked: 'UNLINKED',
  WeekTaken: 'WEEK_TAKEN'
} as const;

export type UnsungHeroRefusal = typeof UnsungHeroRefusal[keyof typeof UnsungHeroRefusal];
export type UnsungHeroRepoView = {
  __typename?: 'UnsungHeroRepoView';
  createdAt?: Maybe<Scalars['DateTime']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  githubId: Scalars['String']['output'];
  nameWithOwner: Scalars['String']['output'];
};

export type UnsungHeroScheduleInput = {
  applicationId?: InputMaybe<Scalars['ID']['input']>;
  headsUp?: Scalars['Boolean']['input'];
  line: Scalars['String']['input'];
  name: Scalars['String']['input'];
  reason?: InputMaybe<Scalars['String']['input']>;
  registry: PackageRegistry;
  repoGithubId: Scalars['String']['input'];
  text: Scalars['String']['input'];
  week: Scalars['String']['input'];
};

export type UnsungHeroSlotView = {
  __typename?: 'UnsungHeroSlotView';
  cancelledReason?: Maybe<Scalars['String']['output']>;
  endsAt: Scalars['DateTime']['output'];
  facts: UnsungHeroFactsView;
  githubClicks: Scalars['Int']['output'];
  headsUp?: Maybe<UnsungHeroMailView>;
  id: Scalars['ID']['output'];
  line: Scalars['String']['output'];
  maintainer: UnsungHeroMaintainerView;
  noHeadsUp: Scalars['Boolean']['output'];
  optedOutAt?: Maybe<Scalars['DateTime']['output']>;
  package: UnsungHeroPackageView;
  reason?: Maybe<Scalars['String']['output']>;
  recap?: Maybe<UnsungHeroMailView>;
  repo: UnsungHeroRepoView;
  scheduledAt: Scalars['DateTime']['output'];
  scheduledBy: Scalars['String']['output'];
  starsAtStart?: Maybe<Scalars['Int']['output']>;
  starsGained?: Maybe<Scalars['Int']['output']>;
  starsNow?: Maybe<Scalars['Int']['output']>;
  startsAt: Scalars['DateTime']['output'];
  status: UnsungHeroStatus;
  text: Scalars['String']['output'];
  visits: Scalars['Int']['output'];
  week: Scalars['String']['output'];
};

export const UnsungHeroStatus = {
  Cancelled: 'CANCELLED',
  Done: 'DONE',
  Live: 'LIVE',
  Notified: 'NOTIFIED',
  OptedOut: 'OPTED_OUT',
  Scheduled: 'SCHEDULED'
} as const;

export type UnsungHeroStatus = typeof UnsungHeroStatus[keyof typeof UnsungHeroStatus];
export type UnsungHeroTotals = {
  __typename?: 'UnsungHeroTotals';
  heroes: Scalars['Int']['output'];
  since?: Maybe<Scalars['DateTime']['output']>;
  starsGained: Scalars['Int']['output'];
  weeklyDownloads: Scalars['Float']['output'];
};

export type UnsungHeroWeekView = {
  __typename?: 'UnsungHeroWeekView';
  closesAt: Scalars['DateTime']['output'];
  endsAt: Scalars['DateTime']['output'];
  startsAt: Scalars['DateTime']['output'];
  week: Scalars['String']['output'];
};

export type UnsungHeroes = {
  __typename?: 'UnsungHeroes';
  live?: Maybe<UnsungHero>;
  past: Array<UnsungHero>;
  totals: UnsungHeroTotals;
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
  location?: Maybe<Scalars['String']['output']>;
  login: Scalars['String']['output'];
  name?: Maybe<Scalars['String']['output']>;
  organizations?: Maybe<Array<Organization>>;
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
  country?: Maybe<Scalars['String']['output']>;
  f?: Maybe<Scalars['Int']['output']>;
  location?: Maybe<Scalars['String']['output']>;
  login: Scalars['String']['output'];
  s?: Maybe<Scalars['Int']['output']>;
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

export type BadgePackageQueryVariables = Exact<{
  registry: PackageRegistry;
  name: Scalars['String']['input'];
  limit: Scalars['Int']['input'];
}>;


export type BadgePackageQuery = { __typename?: 'Query', package?: { __typename?: 'Package', registry: PackageRegistry, name: string, state: PackageState, repositoryName?: string | null, dependentsCount: number, dependentsStars: number, repo?: { __typename?: 'Repo', nameWithOwner: string, stars: number } | null, downloads?: { __typename?: 'PackageDownloads', nextAt?: string | null, perStar?: number | null, month?: { __typename?: 'DownloadsMonth', month: string, count: number, prev?: number | null } | null, months?: Array<{ __typename?: 'PackageDownloadsPoint', start: string, downloads: number }> | null } | null, dependents?: { __typename?: 'PackageDependents', total: number, items: Array<{ __typename?: 'PackageDependent', nameWithOwner: string, ownerAvatarUrl?: string | null, stars: number, archived: boolean }> } | null } | null };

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

export type BadgeRepoUnsungHeroQueryVariables = Exact<{
  owner: Scalars['String']['input'];
  name: Scalars['String']['input'];
}>;


export type BadgeRepoUnsungHeroQuery = { __typename?: 'Query', repo?: { __typename?: 'Repo', unsungHero?: { __typename?: 'RepoUnsungHero', week: string, startsAt: string } | null } | null };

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

export type PackageDownloadsFieldsFragment = { __typename?: 'PackageDownloads', nextAt?: string | null, perStar?: number | null, month?: { __typename?: 'DownloadsMonth', month: string, count: number, prev?: number | null } | null, months?: Array<{ __typename?: 'PackageDownloadsPoint', start: string, downloads: number }> | null };

export type PackageDownloadsPointFieldsFragment = { __typename?: 'PackageDownloadsPoint', start: string, downloads: number };

export type PackageRankFieldsFragment = { __typename?: 'PackageRank', rank: number, previousRank?: number | null };

export type PackageRanksFieldsFragment = { __typename?: 'PackageRanks', downloads?: { __typename?: 'PackageRank', rank: number, previousRank?: number | null } | null, dependentsStars?: { __typename?: 'PackageRank', rank: number, previousRank?: number | null } | null, dependents?: { __typename?: 'PackageRank', rank: number, previousRank?: number | null } | null };

export type PackageDependentFieldsFragment = { __typename?: 'PackageDependent', nameWithOwner: string, ownerAvatarUrl?: string | null, stars: number, archived: boolean, manifestPath: string, versionRange?: string | null, manifests: number };

export type PackageDependentsFieldsFragment = { __typename?: 'PackageDependents', total: number, archived: number, items: Array<{ __typename?: 'PackageDependent', nameWithOwner: string, ownerAvatarUrl?: string | null, stars: number, archived: boolean, manifestPath: string, versionRange?: string | null, manifests: number }> };

export type PackagePageFieldsFragment = { __typename?: 'Package', registry: PackageRegistry, name: string, displayName?: string | null, state: PackageState, description?: string | null, repositoryName?: string | null, latestVersion?: string | null, releaseCount?: number | null, firstPublishedAt?: string | null, maintainers: Array<string>, maintainersCount: number, license?: string | null, deprecated?: string | null, downloadsReadAt?: string | null, dependentsReadAt?: string | null, nextDependentsReadAt?: string | null, refreshedAt?: string | null, dependentsCount: number, dependentsStars: number, refreshRunning?: boolean | null, repo?: { __typename?: 'Repo', nameWithOwner: string, stars: number } | null, downloads?: { __typename?: 'PackageDownloads', nextAt?: string | null, perStar?: number | null, month?: { __typename?: 'DownloadsMonth', month: string, count: number, prev?: number | null } | null, months?: Array<{ __typename?: 'PackageDownloadsPoint', start: string, downloads: number }> | null } | null, ranks?: { __typename?: 'PackageRanks', downloads?: { __typename?: 'PackageRank', rank: number, previousRank?: number | null } | null, dependentsStars?: { __typename?: 'PackageRank', rank: number, previousRank?: number | null } | null, dependents?: { __typename?: 'PackageRank', rank: number, previousRank?: number | null } | null } | null, dependents?: { __typename?: 'PackageDependents', total: number, archived: number, items: Array<{ __typename?: 'PackageDependent', nameWithOwner: string, ownerAvatarUrl?: string | null, stars: number, archived: boolean, manifestPath: string, versionRange?: string | null, manifests: number }> } | null, dailyUpdates?: { __typename?: 'DailyUpdates', reasons: Array<DailyUpdateReason>, nextUpdateAt?: string | null, lastUpdatedAt?: string | null } | null };

export type PackagePageQueryVariables = Exact<{
  registry: PackageRegistry;
  name: Scalars['String']['input'];
  limit: Scalars['Int']['input'];
}>;


export type PackagePageQuery = { __typename?: 'Query', package?: { __typename?: 'Package', registry: PackageRegistry, name: string, displayName?: string | null, state: PackageState, description?: string | null, repositoryName?: string | null, latestVersion?: string | null, releaseCount?: number | null, firstPublishedAt?: string | null, maintainers: Array<string>, maintainersCount: number, license?: string | null, deprecated?: string | null, downloadsReadAt?: string | null, dependentsReadAt?: string | null, nextDependentsReadAt?: string | null, refreshedAt?: string | null, dependentsCount: number, dependentsStars: number, refreshRunning?: boolean | null, repo?: { __typename?: 'Repo', nameWithOwner: string, stars: number } | null, downloads?: { __typename?: 'PackageDownloads', nextAt?: string | null, perStar?: number | null, month?: { __typename?: 'DownloadsMonth', month: string, count: number, prev?: number | null } | null, months?: Array<{ __typename?: 'PackageDownloadsPoint', start: string, downloads: number }> | null } | null, ranks?: { __typename?: 'PackageRanks', downloads?: { __typename?: 'PackageRank', rank: number, previousRank?: number | null } | null, dependentsStars?: { __typename?: 'PackageRank', rank: number, previousRank?: number | null } | null, dependents?: { __typename?: 'PackageRank', rank: number, previousRank?: number | null } | null } | null, dependents?: { __typename?: 'PackageDependents', total: number, archived: number, items: Array<{ __typename?: 'PackageDependent', nameWithOwner: string, ownerAvatarUrl?: string | null, stars: number, archived: boolean, manifestPath: string, versionRange?: string | null, manifests: number }> } | null, dailyUpdates?: { __typename?: 'DailyUpdates', reasons: Array<DailyUpdateReason>, nextUpdateAt?: string | null, lastUpdatedAt?: string | null } | null } | null };

export type PackageDependentsQueryVariables = Exact<{
  registry: PackageRegistry;
  name: Scalars['String']['input'];
  offset: Scalars['Int']['input'];
  limit: Scalars['Int']['input'];
  hideArchived: Scalars['Boolean']['input'];
}>;


export type PackageDependentsQuery = { __typename?: 'Query', package?: { __typename?: 'Package', dependents?: { __typename?: 'PackageDependents', total: number, archived: number, items: Array<{ __typename?: 'PackageDependent', nameWithOwner: string, ownerAvatarUrl?: string | null, stars: number, archived: boolean, manifestPath: string, versionRange?: string | null, manifests: number }> } | null } | null };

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

export type RepoPackageFieldsFragment = { __typename?: 'RepoPackage', registry: PackageRegistry, name: string, displayName?: string | null, dependents: number, downloadsMonth?: { __typename?: 'RepoDownloadsMonth', month: string, count: number } | null };

export type RepoPackagesFieldsFragment = { __typename?: 'RepoPackages', total: number, dependents: number, dependentsArchived: number, downloadsNextAt?: string | null, dependentsReadAt?: string | null, nextDependentsReadAt?: string | null, downloadsReadAt?: string | null, items: Array<{ __typename?: 'RepoPackage', registry: PackageRegistry, name: string, displayName?: string | null, dependents: number, downloadsMonth?: { __typename?: 'RepoDownloadsMonth', month: string, count: number } | null }>, downloadsMonth?: { __typename?: 'RepoDownloadsMonth', month: string, count: number } | null };

export type RepoUsedByItemFieldsFragment = { __typename?: 'RepoUsedByItem', nameWithOwner: string, ownerAvatarUrl?: string | null, stars: number, archived: boolean, uses: Array<string> };

export type RepoUsedByFieldsFragment = { __typename?: 'RepoUsedBy', total: number, archived: number, items: Array<{ __typename?: 'RepoUsedByItem', nameWithOwner: string, ownerAvatarUrl?: string | null, stars: number, archived: boolean, uses: Array<string> }> };

export type RepoPackagesQueryVariables = Exact<{
  owner: Scalars['String']['input'];
  name: Scalars['String']['input'];
}>;


export type RepoPackagesQuery = { __typename?: 'Query', repo?: { __typename?: 'Repo', packages?: { __typename?: 'RepoPackages', total: number, dependents: number, dependentsArchived: number, downloadsNextAt?: string | null, dependentsReadAt?: string | null, nextDependentsReadAt?: string | null, downloadsReadAt?: string | null, items: Array<{ __typename?: 'RepoPackage', registry: PackageRegistry, name: string, displayName?: string | null, dependents: number, downloadsMonth?: { __typename?: 'RepoDownloadsMonth', month: string, count: number } | null }>, downloadsMonth?: { __typename?: 'RepoDownloadsMonth', month: string, count: number } | null } | null } | null };

export type RepoUsedByQueryVariables = Exact<{
  owner: Scalars['String']['input'];
  name: Scalars['String']['input'];
  offset?: InputMaybe<Scalars['Int']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  package?: InputMaybe<Scalars['String']['input']>;
  registry?: InputMaybe<PackageRegistry>;
  hideArchived?: InputMaybe<Scalars['Boolean']['input']>;
}>;


export type RepoUsedByQuery = { __typename?: 'Query', repo?: { __typename?: 'Repo', usedBy?: { __typename?: 'RepoUsedBy', total: number, archived: number, items: Array<{ __typename?: 'RepoUsedByItem', nameWithOwner: string, ownerAvatarUrl?: string | null, stars: number, archived: boolean, uses: Array<string> }> } | null } | null };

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
export const PackageDownloadsPointFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PackageDownloadsPointFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PackageDownloadsPoint"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"start"}},{"kind":"Field","name":{"kind":"Name","value":"downloads"}}]}}]} as unknown as DocumentNode<PackageDownloadsPointFieldsFragment, unknown>;
export const PackageDownloadsFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PackageDownloadsFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PackageDownloads"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"count"}},{"kind":"Field","name":{"kind":"Name","value":"prev"}}]}},{"kind":"Field","name":{"kind":"Name","value":"nextAt"}},{"kind":"Field","name":{"kind":"Name","value":"perStar"}},{"kind":"Field","name":{"kind":"Name","value":"months"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PackageDownloadsPointFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PackageDownloadsPointFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PackageDownloadsPoint"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"start"}},{"kind":"Field","name":{"kind":"Name","value":"downloads"}}]}}]} as unknown as DocumentNode<PackageDownloadsFieldsFragment, unknown>;
export const PackageRankFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PackageRankFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PackageRank"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"rank"}},{"kind":"Field","name":{"kind":"Name","value":"previousRank"}}]}}]} as unknown as DocumentNode<PackageRankFieldsFragment, unknown>;
export const PackageRanksFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PackageRanksFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PackageRanks"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"downloads"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PackageRankFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"dependentsStars"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PackageRankFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"dependents"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PackageRankFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PackageRankFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PackageRank"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"rank"}},{"kind":"Field","name":{"kind":"Name","value":"previousRank"}}]}}]} as unknown as DocumentNode<PackageRanksFieldsFragment, unknown>;
export const PackageDependentFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PackageDependentFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PackageDependent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}},{"kind":"Field","name":{"kind":"Name","value":"ownerAvatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"archived"}},{"kind":"Field","name":{"kind":"Name","value":"manifestPath"}},{"kind":"Field","name":{"kind":"Name","value":"versionRange"}},{"kind":"Field","name":{"kind":"Name","value":"manifests"}}]}}]} as unknown as DocumentNode<PackageDependentFieldsFragment, unknown>;
export const PackageDependentsFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PackageDependentsFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PackageDependents"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"archived"}},{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PackageDependentFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PackageDependentFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PackageDependent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}},{"kind":"Field","name":{"kind":"Name","value":"ownerAvatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"archived"}},{"kind":"Field","name":{"kind":"Name","value":"manifestPath"}},{"kind":"Field","name":{"kind":"Name","value":"versionRange"}},{"kind":"Field","name":{"kind":"Name","value":"manifests"}}]}}]} as unknown as DocumentNode<PackageDependentsFieldsFragment, unknown>;
export const PackagePageFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PackagePageFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Package"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"registry"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"repo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}}]}},{"kind":"Field","name":{"kind":"Name","value":"repositoryName"}},{"kind":"Field","name":{"kind":"Name","value":"latestVersion"}},{"kind":"Field","name":{"kind":"Name","value":"releaseCount"}},{"kind":"Field","name":{"kind":"Name","value":"firstPublishedAt"}},{"kind":"Field","name":{"kind":"Name","value":"maintainers"}},{"kind":"Field","name":{"kind":"Name","value":"maintainersCount"}},{"kind":"Field","name":{"kind":"Name","value":"license"}},{"kind":"Field","name":{"kind":"Name","value":"deprecated"}},{"kind":"Field","name":{"kind":"Name","value":"downloadsReadAt"}},{"kind":"Field","name":{"kind":"Name","value":"dependentsReadAt"}},{"kind":"Field","name":{"kind":"Name","value":"nextDependentsReadAt"}},{"kind":"Field","name":{"kind":"Name","value":"refreshedAt"}},{"kind":"Field","name":{"kind":"Name","value":"downloads"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PackageDownloadsFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"dependentsCount"}},{"kind":"Field","name":{"kind":"Name","value":"dependentsStars"}},{"kind":"Field","name":{"kind":"Name","value":"ranks"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PackageRanksFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"dependents"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"IntValue","value":"0"}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PackageDependentsFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"dailyUpdates"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"reasons"}},{"kind":"Field","name":{"kind":"Name","value":"nextUpdateAt"}},{"kind":"Field","name":{"kind":"Name","value":"lastUpdatedAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"refreshRunning"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PackageDownloadsPointFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PackageDownloadsPoint"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"start"}},{"kind":"Field","name":{"kind":"Name","value":"downloads"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PackageRankFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PackageRank"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"rank"}},{"kind":"Field","name":{"kind":"Name","value":"previousRank"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PackageDependentFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PackageDependent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}},{"kind":"Field","name":{"kind":"Name","value":"ownerAvatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"archived"}},{"kind":"Field","name":{"kind":"Name","value":"manifestPath"}},{"kind":"Field","name":{"kind":"Name","value":"versionRange"}},{"kind":"Field","name":{"kind":"Name","value":"manifests"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PackageDownloadsFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PackageDownloads"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"count"}},{"kind":"Field","name":{"kind":"Name","value":"prev"}}]}},{"kind":"Field","name":{"kind":"Name","value":"nextAt"}},{"kind":"Field","name":{"kind":"Name","value":"perStar"}},{"kind":"Field","name":{"kind":"Name","value":"months"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PackageDownloadsPointFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PackageRanksFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PackageRanks"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"downloads"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PackageRankFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"dependentsStars"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PackageRankFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"dependents"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PackageRankFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PackageDependentsFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PackageDependents"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"archived"}},{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PackageDependentFields"}}]}}]}}]} as unknown as DocumentNode<PackagePageFieldsFragment, unknown>;
export const RepoPackageFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepoPackageFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"RepoPackage"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"registry"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"dependents"}},{"kind":"Field","name":{"kind":"Name","value":"downloadsMonth"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"count"}}]}}]}}]} as unknown as DocumentNode<RepoPackageFieldsFragment, unknown>;
export const RepoPackagesFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepoPackagesFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"RepoPackages"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"RepoPackageFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"dependents"}},{"kind":"Field","name":{"kind":"Name","value":"dependentsArchived"}},{"kind":"Field","name":{"kind":"Name","value":"downloadsMonth"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"count"}}]}},{"kind":"Field","name":{"kind":"Name","value":"downloadsNextAt"}},{"kind":"Field","name":{"kind":"Name","value":"dependentsReadAt"}},{"kind":"Field","name":{"kind":"Name","value":"nextDependentsReadAt"}},{"kind":"Field","name":{"kind":"Name","value":"downloadsReadAt"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepoPackageFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"RepoPackage"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"registry"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"dependents"}},{"kind":"Field","name":{"kind":"Name","value":"downloadsMonth"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"count"}}]}}]}}]} as unknown as DocumentNode<RepoPackagesFieldsFragment, unknown>;
export const RepoUsedByItemFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepoUsedByItemFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"RepoUsedByItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}},{"kind":"Field","name":{"kind":"Name","value":"ownerAvatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"archived"}},{"kind":"Field","name":{"kind":"Name","value":"uses"}}]}}]} as unknown as DocumentNode<RepoUsedByItemFieldsFragment, unknown>;
export const RepoUsedByFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepoUsedByFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"RepoUsedBy"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"archived"}},{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"RepoUsedByItemFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepoUsedByItemFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"RepoUsedByItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}},{"kind":"Field","name":{"kind":"Name","value":"ownerAvatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"archived"}},{"kind":"Field","name":{"kind":"Name","value":"uses"}}]}}]} as unknown as DocumentNode<RepoUsedByFieldsFragment, unknown>;
export const AvatarByLoginDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"AvatarByLogin"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"login"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}}]}},{"kind":"Field","name":{"kind":"Name","value":"organization"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}}]}}]}}]} as unknown as DocumentNode<AvatarByLoginQuery, AvatarByLoginQueryVariables>;
export const BadgeUserCardDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"BadgeUserCard"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"login"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"country"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"snapshots"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"IntValue","value":"25"}}]},{"kind":"Field","name":{"kind":"Name","value":"rankGlobal"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}},{"kind":"Field","name":{"kind":"Name","value":"cM"}},{"kind":"Field","name":{"kind":"Name","value":"fM"}},{"kind":"Field","name":{"kind":"Name","value":"sProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"cProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"fProvisional"}}]}},{"kind":"Field","name":{"kind":"Name","value":"rankCountry"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}},{"kind":"Field","name":{"kind":"Name","value":"cM"}},{"kind":"Field","name":{"kind":"Name","value":"fM"}},{"kind":"Field","name":{"kind":"Name","value":"sProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"cProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"fProvisional"}}]}},{"kind":"Field","name":{"kind":"Name","value":"tiersGlobal"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sUsers"}},{"kind":"Field","name":{"kind":"Name","value":"cUsers"}},{"kind":"Field","name":{"kind":"Name","value":"fUsers"}}]}},{"kind":"Field","name":{"kind":"Name","value":"tiersCountry"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sUsers"}},{"kind":"Field","name":{"kind":"Name","value":"cUsers"}},{"kind":"Field","name":{"kind":"Name","value":"fUsers"}}]}}]}}]}}]} as unknown as DocumentNode<BadgeUserCardQuery, BadgeUserCardQueryVariables>;
export const BadgeRepoCardDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"BadgeRepoCard"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"owner"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"repo"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"owner"},"value":{"kind":"Variable","name":{"kind":"Name","value":"owner"}}},{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}},{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"gainedThisMonth"}},{"kind":"Field","name":{"kind":"Name","value":"monthStarts"}},{"kind":"Field","name":{"kind":"Name","value":"history"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"current"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}}]}},{"kind":"Field","name":{"kind":"Name","value":"complete"}}]}},{"kind":"Field","name":{"kind":"Name","value":"rank"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}},{"kind":"Field","name":{"kind":"Name","value":"l"}},{"kind":"Field","name":{"kind":"Name","value":"lM"}},{"kind":"Field","name":{"kind":"Name","value":"language"}}]}},{"kind":"Field","name":{"kind":"Name","value":"starsBest"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}},{"kind":"Field","name":{"kind":"Name","value":"pulse"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"lastMonth"}},{"kind":"Field","name":{"kind":"Name","value":"last12"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"activeContributors"}},{"kind":"Field","name":{"kind":"Name","value":"newContributors"}}]}},{"kind":"Field","name":{"kind":"Name","value":"countryCount"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"repoRankTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"repos"}}]}},{"kind":"Field","name":{"kind":"Name","value":"repoLanguages"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"repos"}}]}}]}}]} as unknown as DocumentNode<BadgeRepoCardQuery, BadgeRepoCardQueryVariables>;
export const BadgeOrgCardDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"BadgeOrgCard"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"login"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"organization"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"reposCount"}},{"kind":"Field","name":{"kind":"Name","value":"rankOrg"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}}]}},{"kind":"Field","name":{"kind":"Name","value":"topRepos"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"1"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"rank"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"pulse"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"lastMonth"}},{"kind":"Field","name":{"kind":"Name","value":"last12"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"activeContributors"}},{"kind":"Field","name":{"kind":"Name","value":"newContributors"}}]}},{"kind":"Field","name":{"kind":"Name","value":"countryCount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"pulseSeries"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"months"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"orgRankTotal"}}]}}]} as unknown as DocumentNode<BadgeOrgCardQuery, BadgeOrgCardQueryVariables>;
export const BadgeOrgDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"BadgeOrg"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"login"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"organization"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"reposCount"}},{"kind":"Field","name":{"kind":"Name","value":"reposOver1k"}},{"kind":"Field","name":{"kind":"Name","value":"rankOrg"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}}]}},{"kind":"Field","name":{"kind":"Name","value":"topRepos"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"3"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"rank"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"pulse"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"lastMonth"}},{"kind":"Field","name":{"kind":"Name","value":"last12"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"activeContributors"}},{"kind":"Field","name":{"kind":"Name","value":"newContributors"}}]}},{"kind":"Field","name":{"kind":"Name","value":"countryCount"}},{"kind":"Field","name":{"kind":"Name","value":"contributors60"}}]}},{"kind":"Field","alias":{"kind":"Name","value":"wallPopular"},"name":{"kind":"Name","value":"contributorsWall"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"order"},"value":{"kind":"EnumValue","value":"POPULAR"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BadgeWall"}}]}},{"kind":"Field","alias":{"kind":"Name","value":"wallContributions"},"name":{"kind":"Name","value":"contributorsWall"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"order"},"value":{"kind":"EnumValue","value":"CONTRIBUTIONS"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BadgeWall"}}]}},{"kind":"Field","alias":{"kind":"Name","value":"wallNewest"},"name":{"kind":"Name","value":"contributorsWall"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"order"},"value":{"kind":"EnumValue","value":"NEWEST"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BadgeWall"}}]}},{"kind":"Field","name":{"kind":"Name","value":"pulseSeries"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"months"}},{"kind":"Field","name":{"kind":"Name","value":"activeLinked"}},{"kind":"Field","name":{"kind":"Name","value":"activeAnonymous"}},{"kind":"Field","name":{"kind":"Name","value":"newContributors"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"orgRankTotal"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BadgeWall"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ContributorsWall"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"entries"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}}]} as unknown as DocumentNode<BadgeOrgQuery, BadgeOrgQueryVariables>;
export const BadgePackageDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"BadgePackage"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"registry"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PackageRegistry"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"package"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"registry"},"value":{"kind":"Variable","name":{"kind":"Name","value":"registry"}}},{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"registry"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"repo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}}]}},{"kind":"Field","name":{"kind":"Name","value":"repositoryName"}},{"kind":"Field","name":{"kind":"Name","value":"downloads"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PackageDownloadsFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"dependentsCount"}},{"kind":"Field","name":{"kind":"Name","value":"dependentsStars"}},{"kind":"Field","name":{"kind":"Name","value":"dependents"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"IntValue","value":"0"}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}},{"kind":"Field","name":{"kind":"Name","value":"ownerAvatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"archived"}}]}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PackageDownloadsPointFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PackageDownloadsPoint"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"start"}},{"kind":"Field","name":{"kind":"Name","value":"downloads"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PackageDownloadsFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PackageDownloads"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"count"}},{"kind":"Field","name":{"kind":"Name","value":"prev"}}]}},{"kind":"Field","name":{"kind":"Name","value":"nextAt"}},{"kind":"Field","name":{"kind":"Name","value":"perStar"}},{"kind":"Field","name":{"kind":"Name","value":"months"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PackageDownloadsPointFields"}}]}}]}}]} as unknown as DocumentNode<BadgePackageQuery, BadgePackageQueryVariables>;
export const BadgeProfileWithRanksDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"BadgeProfileWithRanks"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"login"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"includeRankGlobal"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}},"defaultValue":{"kind":"BooleanValue","value":true}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"includeRankCountry"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}},"defaultValue":{"kind":"BooleanValue","value":true}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"country"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"snapshots"}},{"kind":"Field","name":{"kind":"Name","value":"rankGlobal"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"includeRankGlobal"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"cProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"cM"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"fProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"fM"}}]}},{"kind":"Field","name":{"kind":"Name","value":"rankCountry"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"includeRankCountry"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}},{"kind":"Field","name":{"kind":"Name","value":"c"}},{"kind":"Field","name":{"kind":"Name","value":"cProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"cM"}},{"kind":"Field","name":{"kind":"Name","value":"f"}},{"kind":"Field","name":{"kind":"Name","value":"fProvisional"}},{"kind":"Field","name":{"kind":"Name","value":"fM"}}]}}]}}]}}]} as unknown as DocumentNode<BadgeProfileWithRanksQuery, BadgeProfileWithRanksQueryVariables>;
export const BadgeRepoDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"BadgeRepo"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"owner"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"repo"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"owner"},"value":{"kind":"Variable","name":{"kind":"Name","value":"owner"}}},{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"githubId"}},{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}},{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"gainedThisMonth"}},{"kind":"Field","name":{"kind":"Name","value":"monthStarts"}},{"kind":"Field","name":{"kind":"Name","value":"history"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"points"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}}]}},{"kind":"Field","name":{"kind":"Name","value":"current"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}}]}},{"kind":"Field","name":{"kind":"Name","value":"complete"}}]}},{"kind":"Field","name":{"kind":"Name","value":"rank"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"s"}},{"kind":"Field","name":{"kind":"Name","value":"sM"}},{"kind":"Field","name":{"kind":"Name","value":"l"}},{"kind":"Field","name":{"kind":"Name","value":"lM"}},{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"tier"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"rankGoal"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BadgeRankGoal"}}]}},{"kind":"Field","alias":{"kind":"Name","value":"wallPopular"},"name":{"kind":"Name","value":"contributorsWall"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"order"},"value":{"kind":"EnumValue","value":"POPULAR"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BadgeWall"}}]}},{"kind":"Field","alias":{"kind":"Name","value":"wallContributions"},"name":{"kind":"Name","value":"contributorsWall"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"order"},"value":{"kind":"EnumValue","value":"CONTRIBUTIONS"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BadgeWall"}}]}},{"kind":"Field","alias":{"kind":"Name","value":"wallNewest"},"name":{"kind":"Name","value":"contributorsWall"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"order"},"value":{"kind":"EnumValue","value":"NEWEST"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BadgeWall"}}]}},{"kind":"Field","name":{"kind":"Name","value":"starsBest"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"counts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"count"}}]}},{"kind":"Field","name":{"kind":"Name","value":"top"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"siblings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"share"}},{"kind":"Field","name":{"kind":"Name","value":"repo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"builtBy"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"counts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"count"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"pulse"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"lastMonth"}},{"kind":"Field","name":{"kind":"Name","value":"last12"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"activeContributors"}},{"kind":"Field","name":{"kind":"Name","value":"newContributors"}}]}},{"kind":"Field","name":{"kind":"Name","value":"countryCount"}},{"kind":"Field","name":{"kind":"Name","value":"contributors60"}}]}},{"kind":"Field","name":{"kind":"Name","value":"pulseSeries"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"months"}},{"kind":"Field","name":{"kind":"Name","value":"activeLinked"}},{"kind":"Field","name":{"kind":"Name","value":"activeAnonymous"}},{"kind":"Field","name":{"kind":"Name","value":"newContributors"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"repoRankTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"repos"}},{"kind":"Field","name":{"kind":"Name","value":"tiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"repoLanguages"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"repos"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BadgeRankGoal"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"RankGoal"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"targetRank"}},{"kind":"Field","name":{"kind":"Name","value":"scope"}},{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"country"}},{"kind":"Field","name":{"kind":"Name","value":"needed"}},{"kind":"Field","name":{"kind":"Name","value":"unit"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BadgeWall"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ContributorsWall"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"entries"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"tier"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}}]} as unknown as DocumentNode<BadgeRepoQuery, BadgeRepoQueryVariables>;
export const BadgeRepoUnsungHeroDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"BadgeRepoUnsungHero"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"owner"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"repo"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"owner"},"value":{"kind":"Variable","name":{"kind":"Name","value":"owner"}}},{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"unsungHero"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"week"}},{"kind":"Field","name":{"kind":"Name","value":"startsAt"}}]}}]}}]}}]} as unknown as DocumentNode<BadgeRepoUnsungHeroQuery, BadgeRepoUnsungHeroQueryVariables>;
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
export const PackagePageDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PackagePage"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"registry"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PackageRegistry"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"package"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"registry"},"value":{"kind":"Variable","name":{"kind":"Name","value":"registry"}}},{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PackagePageFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PackageDownloadsPointFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PackageDownloadsPoint"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"start"}},{"kind":"Field","name":{"kind":"Name","value":"downloads"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PackageDownloadsFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PackageDownloads"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"count"}},{"kind":"Field","name":{"kind":"Name","value":"prev"}}]}},{"kind":"Field","name":{"kind":"Name","value":"nextAt"}},{"kind":"Field","name":{"kind":"Name","value":"perStar"}},{"kind":"Field","name":{"kind":"Name","value":"months"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PackageDownloadsPointFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PackageRankFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PackageRank"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"rank"}},{"kind":"Field","name":{"kind":"Name","value":"previousRank"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PackageRanksFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PackageRanks"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"downloads"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PackageRankFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"dependentsStars"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PackageRankFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"dependents"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PackageRankFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PackageDependentFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PackageDependent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}},{"kind":"Field","name":{"kind":"Name","value":"ownerAvatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"archived"}},{"kind":"Field","name":{"kind":"Name","value":"manifestPath"}},{"kind":"Field","name":{"kind":"Name","value":"versionRange"}},{"kind":"Field","name":{"kind":"Name","value":"manifests"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PackageDependentsFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PackageDependents"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"archived"}},{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PackageDependentFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PackagePageFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Package"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"registry"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"repo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}}]}},{"kind":"Field","name":{"kind":"Name","value":"repositoryName"}},{"kind":"Field","name":{"kind":"Name","value":"latestVersion"}},{"kind":"Field","name":{"kind":"Name","value":"releaseCount"}},{"kind":"Field","name":{"kind":"Name","value":"firstPublishedAt"}},{"kind":"Field","name":{"kind":"Name","value":"maintainers"}},{"kind":"Field","name":{"kind":"Name","value":"maintainersCount"}},{"kind":"Field","name":{"kind":"Name","value":"license"}},{"kind":"Field","name":{"kind":"Name","value":"deprecated"}},{"kind":"Field","name":{"kind":"Name","value":"downloadsReadAt"}},{"kind":"Field","name":{"kind":"Name","value":"dependentsReadAt"}},{"kind":"Field","name":{"kind":"Name","value":"nextDependentsReadAt"}},{"kind":"Field","name":{"kind":"Name","value":"refreshedAt"}},{"kind":"Field","name":{"kind":"Name","value":"downloads"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PackageDownloadsFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"dependentsCount"}},{"kind":"Field","name":{"kind":"Name","value":"dependentsStars"}},{"kind":"Field","name":{"kind":"Name","value":"ranks"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PackageRanksFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"dependents"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"IntValue","value":"0"}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PackageDependentsFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"dailyUpdates"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"reasons"}},{"kind":"Field","name":{"kind":"Name","value":"nextUpdateAt"}},{"kind":"Field","name":{"kind":"Name","value":"lastUpdatedAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"refreshRunning"}}]}}]} as unknown as DocumentNode<PackagePageQuery, PackagePageQueryVariables>;
export const PackageDependentsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PackageDependents"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"registry"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PackageRegistry"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"hideArchived"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"package"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"registry"},"value":{"kind":"Variable","name":{"kind":"Name","value":"registry"}}},{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dependents"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}},{"kind":"Argument","name":{"kind":"Name","value":"hideArchived"},"value":{"kind":"Variable","name":{"kind":"Name","value":"hideArchived"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PackageDependentsFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PackageDependentFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PackageDependent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}},{"kind":"Field","name":{"kind":"Name","value":"ownerAvatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"archived"}},{"kind":"Field","name":{"kind":"Name","value":"manifestPath"}},{"kind":"Field","name":{"kind":"Name","value":"versionRange"}},{"kind":"Field","name":{"kind":"Name","value":"manifests"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PackageDependentsFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PackageDependents"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"archived"}},{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PackageDependentFields"}}]}}]}}]} as unknown as DocumentNode<PackageDependentsQuery, PackageDependentsQueryVariables>;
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
export const RepoPackagesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"RepoPackages"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"owner"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"repo"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"owner"},"value":{"kind":"Variable","name":{"kind":"Name","value":"owner"}}},{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"packages"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"RepoPackagesFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepoPackageFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"RepoPackage"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"registry"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"dependents"}},{"kind":"Field","name":{"kind":"Name","value":"downloadsMonth"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"count"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepoPackagesFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"RepoPackages"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"RepoPackageFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"dependents"}},{"kind":"Field","name":{"kind":"Name","value":"dependentsArchived"}},{"kind":"Field","name":{"kind":"Name","value":"downloadsMonth"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"count"}}]}},{"kind":"Field","name":{"kind":"Name","value":"downloadsNextAt"}},{"kind":"Field","name":{"kind":"Name","value":"dependentsReadAt"}},{"kind":"Field","name":{"kind":"Name","value":"nextDependentsReadAt"}},{"kind":"Field","name":{"kind":"Name","value":"downloadsReadAt"}}]}}]} as unknown as DocumentNode<RepoPackagesQuery, RepoPackagesQueryVariables>;
export const RepoUsedByDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"RepoUsedBy"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"owner"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}},"defaultValue":{"kind":"IntValue","value":"0"}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}},"defaultValue":{"kind":"IntValue","value":"25"}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"package"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"registry"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"PackageRegistry"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"hideArchived"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}},"defaultValue":{"kind":"BooleanValue","value":false}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"repo"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"owner"},"value":{"kind":"Variable","name":{"kind":"Name","value":"owner"}}},{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"usedBy"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}},{"kind":"Argument","name":{"kind":"Name","value":"package"},"value":{"kind":"Variable","name":{"kind":"Name","value":"package"}}},{"kind":"Argument","name":{"kind":"Name","value":"registry"},"value":{"kind":"Variable","name":{"kind":"Name","value":"registry"}}},{"kind":"Argument","name":{"kind":"Name","value":"hideArchived"},"value":{"kind":"Variable","name":{"kind":"Name","value":"hideArchived"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"RepoUsedByFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepoUsedByItemFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"RepoUsedByItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nameWithOwner"}},{"kind":"Field","name":{"kind":"Name","value":"ownerAvatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"stars"}},{"kind":"Field","name":{"kind":"Name","value":"archived"}},{"kind":"Field","name":{"kind":"Name","value":"uses"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RepoUsedByFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"RepoUsedBy"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"archived"}},{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"RepoUsedByItemFields"}}]}}]}}]} as unknown as DocumentNode<RepoUsedByQuery, RepoUsedByQueryVariables>;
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