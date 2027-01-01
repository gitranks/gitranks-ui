import type { LimitCounts } from './limit-words';
import type { ContributeMcpToken } from '@/lib/workspace/contribute.types';
import type { StartPageIssueFieldsFragment } from '@/lib/workspace/graphql/start-page.generated';
import type { McpClient } from '@/lib/workspace/mcp/clients';

/** The Start page for one issue, as the API answers it: `startPageIssue` and `startPageAttempt`. */

/** The issue's answer; the page's address names the repo and the number where the answer leaves them out. */
export type StartPageIssue = StartPageIssueFieldsFragment & { repo: string; number: number };

/** The limits a `LIMIT_REACHED` names, read only then; null when not read. */
export type StartPageLimits = {
  /** Open pull requests: what the limit counts and the limit that holds. */
  openPrs: LimitCounts | null;
  /** Attempts at a time: the limit that holds. */
  attempts: number | null;
};

/** The issue's answer, and what its refusal counts, read only for that refusal. */
export type StartPageIssueView = {
  start: StartPageIssue;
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
  /** When the server rendered the page. */
  openedAt: string;
};
