import type { ContributeMcpToken } from '@/lib/workspace/contribute.types';
import type { ContributeActionResult } from '@/lib/workspace/errors';
import type { ContributeMcpTokenCreatedFieldsFragment } from '@/lib/workspace/graphql/agent.generated';
import type { McpClient, McpOs } from '@/lib/workspace/mcp/clients';
import type { McpInstallLink } from '@/lib/workspace/mcp/mcp-install-links';
import type { McpConnectSetup } from '@/lib/workspace/mcp/sign-in';

/** The own-agent path: the token, the setup, then the agent's first call. */

/** How often the page asks whether the agent has called, while it is shown. */
export const AGENT_POLL_MS = 3_000;
/** Still no call after this: the page says where the variable must be. */
export const AGENT_HINT_MS = 180_000;

/**
 * Another page's own words and parts for the embedded sign-in setup, where signing in is the one way (Build's start
 * flow). Without it the setup is Contribute's and Learn's, as it always was. A connect through it is not counted in
 * Contribute's numbers.
 */
export type AgentConnectVariant = {
  /** The line over the agent buttons while the setup shows. */
  intro: string;
  /** What the agent does once connected, for the agent named: in place of the setup's own paragraph. */
  about: (name: string) => string;
  /** For an agent the page has no button for: in place of the link to Contribute's MCP docs. */
  otherAgent: string;
  /** How each agent is added to the page's own server, in place of Contribute's. */
  setupOf: (client: McpClient, os: McpOs) => McpConnectSetup;
  /** The install link of an agent that takes one for that server. */
  installOf: (client: McpClient) => McpInstallLink | undefined;
  /** After `ms` with no call, the waiting line says so in its place, with a warning dot. */
  late: { ms: number; title: (name: string) => string; text: (client: McpClient, check: string) => string };
  /** For a page that can't see this agent's call: the one line in place of the waiting and the late ones. */
  unseen?: string;
};

/** Where step 2 stands: no token yet, the token shown with its setup, or the setup done. */
export type AgentStage = 'none' | 'token' | 'added';

/** The token's status line, step 2's heading, or step 3's. */
export type AgentFocus = { target: 'token' | 'connect' | 'hello'; n: number };

/** The proof the page was reached for: its contribution, its prompt and its pull request's number. */
export type AgentConnectProof = { attemptId: string; prompt: string; prNumber: number };

/**
 * The live token a user who left mid-setup comes back to: the newest one their agent has not used (an agent that signed
 * in is not one). Making a new one replaces it.
 */
export const unusedTokenOf = (tokens: ContributeMcpToken[] | undefined): ContributeMcpToken | undefined =>
  tokens?.findLast((token) => !token.lastUsedAt && token.kind !== 'OAUTH');

/**
 * Whether the agent has called, from what the page asked: the onboarded stamp for a user not onboarded before (a
 * sign-in is used at Allow, before the agent's first call, so token use does not count for them); else the use of the
 * token or sign-in the page watches.
 */
export function agentConnectedOf({
  onboardedBefore,
  onboardedAt,
  tokenUsedAt,
}: {
  onboardedBefore: boolean;
  /** `undefined`: not answered (Contribute hidden). */
  onboardedAt: string | null | undefined;
  /** `undefined`: not asked, or not answered. */
  tokenUsedAt: string | null | undefined;
}): boolean {
  return onboardedBefore ? !!tokenUsedAt : !!onboardedAt;
}

/** The answer of a token replaced: the new token, or where it stopped. */
export type TokenReplaced =
  | { ok: true; created: ContributeMcpTokenCreatedFieldsFragment }
  /** The old token is still live: nothing changed. */
  | { ok: false; stage: 'revoke'; error: ContributeActionResult<never> & { ok: false } }
  /** The old token is revoked and no new one was made: the user creates one again. */
  | { ok: false; stage: 'create'; error: ContributeActionResult<never> & { ok: false } };

/**
 * "Lost it before saving it? Make a new one": the token shown is revoked first, then another made in its place, so one
 * stays live and the cap of live tokens never stands in the way.
 */
export async function replaceToken(
  shownId: string,
  name: string,
  actions: {
    revoke: (id: string) => Promise<ContributeActionResult<boolean>>;
    create: (name: string) => Promise<ContributeActionResult<ContributeMcpTokenCreatedFieldsFragment>>;
  },
): Promise<TokenReplaced> {
  const revoked = await actions.revoke(shownId);
  if (!revoked.ok) return { ok: false, stage: 'revoke', error: revoked };
  const created = await actions.create(name);
  if (!created.ok) return { ok: false, stage: 'create', error: created };
  return { ok: true, created: created.data };
}
