import type { ContributeMcpToken } from '@/lib/workspace/contribute.types';
import type {
  StartPageCurrentFieldsFragment,
  StartPageIssueFieldsFragment,
} from '@/lib/workspace/graphql/start-page.generated';
import type { LimitCounts } from '@/lib/workspace/limit-words';
import type { McpClient } from '@/lib/workspace/mcp/clients';

/** The Start page for one issue, as the API answers it: `startPageIssue` and `startPageAttempt`. */

/** Fix it (the default), or with a lesson (`?lesson=1`). */
export type StartMode = 'fix' | 'lesson';

/** The issue's answer; the page's address names the repo and the number where the answer leaves them out. */
export type StartPageIssue = StartPageIssueFieldsFragment & { repo: string; number: number };

/** The limits a `LIMIT_REACHED` names, read only then; null when not read. */
export type StartPageLimits = {
  /** Open pull requests: what the limit counts and the limit that holds. */
  openPrs: LimitCounts | null;
  /** Attempts at a time: the limit that holds. */
  attempts: number | null;
};

/** The issue's answer, and what its refusal links or counts, read only for that refusal. */
export type StartPageIssueView = {
  start: StartPageIssue;
  /** `OWN_IN_PROGRESS`: the lesson in progress; null when it could not be read. */
  current: StartPageCurrentFieldsFragment | null;
  limits: StartPageLimits;
};

/** Step 1 done: which agent, and when it last called (null for a sign-in that has not called since). */
export type LearnStartConnection = { client: McpClient | null; lastCallAt: string | null };

/** Step 1's connect steps, while no agent has called. */
export type StartPageAgent = {
  /** Onboarded before this page: the agent's first call is then a token's first use. */
  onboarded: boolean;
  tokens: ContributeMcpToken[] | undefined;
  /** Agents sign in with GitHub: the setup leads with the sign-in. */
  signIn: boolean;
};

/** Everything the page read for the body, on the server, once. */
export type StartPageView = {
  issue: StartPageIssueView;
  /** The agent has called already: step 1 is done. Null until it has. */
  connection: LearnStartConnection | null;
  agent: StartPageAgent;
  /** Lesson mode: a connection used lately still has the tool list from before Learn opened for the account. */
  restartHint: boolean;
  /** When the server rendered the page. */
  openedAt: string;
};
