'use server';

import { isSafeRedirect, requestIdOf } from './oauth-consent';
import { viewerSignIn } from './viewer-sign-in';
import { viewerLogin } from '@/lib/auth/viewer';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import { run } from '@/lib/workspace/action-run';
import { agentConnectedOf } from '@/lib/workspace/agent/agent-connect';
import { type ContributeActionResult, contributeErrorOf } from '@/lib/workspace/errors';
import type { ContributeMcpTokenCreatedFieldsFragment } from '@/lib/workspace/graphql/agent.generated';
import {
  ApproveContributeOAuthDocument,
  ContributeAgentConnectedDocument,
  CreateMcpTokenDocument,
  RevokeMcpTokenDocument,
} from '@/lib/workspace/graphql/agent.generated';
import { MCP_TOKEN_NAME_MAX } from '@/lib/workspace/mcp/token';

/** A token for the user's own agent: the token itself comes back this once. */
export async function createMcpToken(
  name: string,
): Promise<ContributeActionResult<ContributeMcpTokenCreatedFieldsFragment>> {
  const trimmed = String(name ?? '').trim();
  if (!trimmed) return { ok: false, error: 'INVALID', message: 'Give the token a name, like "laptop".' };
  if (trimmed.length > MCP_TOKEN_NAME_MAX) {
    return { ok: false, error: 'INVALID', message: `Keep the name to ${MCP_TOKEN_NAME_MAX} characters at most.` };
  }
  return run(CreateMcpTokenDocument, { name: trimmed }, (data) => data.createMcpToken);
}

/** Revokes a token: the agent using it can make no more calls. */
export async function revokeMcpToken(id: string): Promise<ContributeActionResult<boolean>> {
  return run(RevokeMcpTokenDocument, { id: String(id) }, (data) => data.revokeMcpToken);
}

/**
 * Allow, on the consent page of an agent's sign-in: the agent is connected as the session's user, and the answer is
 * where the browser goes back to it. Checked here and again in the browser before it goes: `https:`, `http:` to this
 * computer, or an app's own scheme; never a script or a file. It says who the user is as GitHub did at the sign-in, so
 * an account GitRanks has not read yet can allow at once.
 */
export async function approveContributeOAuth(
  requestId: string,
): Promise<ContributeActionResult<{ redirectTo: string }>> {
  const id = requestIdOf(String(requestId ?? ''));
  if (!id) return { ok: false, error: 'EXPIRED' };
  const { identity } = await viewerSignIn();
  const result = await run(
    ApproveContributeOAuthDocument,
    { requestId: id },
    (data) => data.approveContributeOAuth,
    identity,
  );
  // Hidden (off the preview) or refused for it: the only refusals Allow has besides EXPIRED.
  if (!result.ok && (result.error === 'NOT_FOUND' || result.error === 'INVALID')) {
    return { ok: false, error: 'NOT_FOUND', message: "Contribute isn't open for your account yet." };
  }
  if (!result.ok) return result;
  const redirectTo = result.data?.redirectTo;
  if (!isSafeRedirect(redirectTo)) {
    return {
      ok: false,
      error: 'FAILED',
      message: "We can't send you back to this app: its address isn't one we allow.",
    };
  }
  return { ok: true, data: { redirectTo } };
}

export type AgentWatch = {
  /** The token the page shows, or the unused one it came back to; null without one. */
  tokenId: string | null;
  /** The user was onboarded when the page opened: the stamp cannot tell this call apart. */
  onboarded: boolean;
  /**
   * No token, an agent signing in: when the page opened (the server's clock). An agent that signed in and was used
   * since is taken as connected, which Allow itself marks: for a user onboarded before, the page goes on at Allow.
   */
  since?: string | null;
};

/** The longest token id the API takes. */
const TOKEN_ID_MAX = 64;

/**
 * Whether the user's own agent has called, in one read: the onboarded stamp for a user not onboarded before (token use
 * is not asked for them); else the use of the watched token, or of a sign-in used after `since`. A failed read is the
 * action's error: the page asks again on its next tick.
 */
export async function readAgentConnected(watch: AgentWatch): Promise<ContributeActionResult<boolean>> {
  const githubLogin = await viewerLogin();
  if (!githubLogin) return { ok: false, error: 'SIGNED_OUT' };
  const onboardedBefore = watch?.onboarded === true;
  // An id longer than the API takes is none of the user's tokens: it is never sent, and `since` is not read in its
  // place (the page watched a token, not a sign-in), so a user onboarded before gets "not yet" without a call. A user
  // not onboarded before is still read by the stamp.
  const tokenId =
    typeof watch?.tokenId === 'string' && watch.tokenId && watch.tokenId.length <= TOKEN_ID_MAX ? watch.tokenId : null;
  const since =
    !watch?.tokenId && typeof watch?.since === 'string' && Number.isFinite(Date.parse(watch.since))
      ? watch.since
      : null;
  // Token use counts only for a user onboarded before the page opened: a sign-in is used at Allow, before the agent's
  // first call, and the stamp is what tells a new user's agent has called.
  if (onboardedBefore && !tokenId && !since) return { ok: true, data: false };
  try {
    const data = await graphqlDirect(ContributeAgentConnectedDocument, onboardedBefore ? { tokenId, since } : {}, {
      source: 'client' as const,
      githubLogin,
    });
    const answer = data?.contributeAgentConnected;
    return {
      ok: true,
      data: agentConnectedOf({
        onboardedBefore,
        onboardedAt: answer?.onboardedAt,
        tokenUsedAt: onboardedBefore ? answer?.tokenUsedAt : undefined,
      }),
    };
  } catch (error) {
    return { ok: false, ...contributeErrorOf(error) };
  }
}
