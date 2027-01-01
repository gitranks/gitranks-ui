'use client';

import type { Route } from 'next';
import { useCallback, useEffect, useReducer, useRef, useTransition } from 'react';
import { flushSync } from 'react-dom';

import type { AgentConnectViewProps } from './agent-connect-view';
import { useOnboardedPush } from '@/components/workspace/getting-in/use-onboarded-push';
import {
  AGENT_HINT_MS,
  AGENT_POLL_MS,
  type AgentConnectProof,
  type AgentConnectVariant,
  replaceToken,
  unusedTokenOf,
} from '@/lib/workspace/agent/agent-connect';
import { agentConnectReducer, agentConnectStart } from '@/lib/workspace/agent/agent-connect-state';
import { reportContributeConnect } from '@/lib/workspace/click-report';
import type { ContributeSource } from '@/lib/workspace/click-tracking';
import type { ContributeMcpToken } from '@/lib/workspace/contribute.types';
import { contributeErrorMessage } from '@/lib/workspace/errors';
import { flowWayBackHereOf, withFlowWayBack } from '@/lib/workspace/getting-in/flow-way-back';
import { type McpClient, mcpOsOf, type NavigatorLike } from '@/lib/workspace/mcp/clients';
import { createMcpToken, readAgentConnected, revokeMcpToken } from '@/lib/workspace/mcp/mcp-oauth.actions';
import { personalTokensOf } from '@/lib/workspace/mcp/oauth-consent';
import { mcpSignInSetupOf } from '@/lib/workspace/mcp/sign-in';
import { MCP_TOKENS_MAX, mcpTokenNameOf } from '@/lib/workspace/mcp/token';
import { GETTING_IN_PATHS, pullRequestByAttemptPath } from '@/lib/workspace/paths';

export type AgentConnectProps = {
  /** Onboarded already (a key, or another agent): the new token's first use is what the page waits for. */
  onboarded: boolean;
  /**
   * The Agent tab's own page for a person without the Contribute sign: once connected the page stays, with "Finish
   * setting up", and never moves on to the first issue, which would set the sign without the setup's first step.
   */
  finishSetup?: boolean;
  tokens: ContributeMcpToken[] | undefined;
  /** Reached from a proof's card: once the agent calls, the page goes back to the card. */
  proof?: AgentConnectProof | null;
  /** Agents sign in with GitHub: the setup leads with the sign-in, a token is the fallback. */
  signIn?: boolean;
  /**
   * When the server rendered the page: a sign-in used after it is the agent calling, for a user onboarded before. None,
   * for such a user, and the steps do not ask: the page around them does.
   */
  openedAt?: string | null;
  /** The steps inside another page, which `onConnected` hears from instead of a move to Contribute. */
  embedded?: boolean;
  /** The page's "You can also use a Claude key" line. */
  keyLink?: boolean;
  /** Embedded: the agent has called, with the client picked here (our guess: the call does not say which client made it). */
  onConnected?: (client: McpClient) => void;
  /**
   * "I added it" pressed: the person says GitRanks is in their agent now, before the agent's first call. With the agent
   * picked, which the page around may name.
   */
  onAdded?: (client: McpClient) => void;
  /** Where the connect is counted from, in place of the click that led here. */
  connectSource?: ContributeSource;
  /** Embedded, signing in: another page's own words and parts (`AgentConnectViewProps.variant`). */
  variant?: AgentConnectVariant | null;
};

/** One run of the page. */
export type AgentConnectRun = AgentConnectProps & {
  /** A sign-in used after this is the agent calling: when the page first opened, or when it started over. */
  since: string | null;
  /** The agent picked when the page started over: the page starts at it, focus on step 2. */
  startClient?: McpClient;
  onStartOver: (client?: McpClient) => void;
  /** The agent has called: the runs after this one wait for their own agent. */
  onRunConnected: () => void;
};

/**
 * One run of the page, as its view takes it: where it stands (`agentConnectReducer`), the calls that make and replace a
 * token, the wait for the agent's first call, and where the page goes after it.
 */
export function useAgentConnect({
  onboarded,
  finishSetup = false,
  tokens,
  proof = null,
  signIn = false,
  since,
  startClient,
  onStartOver,
  onRunConnected,
  embedded = false,
  onConnected,
  onAdded,
  connectSource,
  variant = null,
}: AgentConnectRun) {
  const goTo = useOnboardedPush();
  // Mid-setup: the newest token the agent has not called with is the one the user came back to.
  const unused = onboarded ? undefined : unusedTokenOf(tokens);
  const [state, dispatch] = useReducer(agentConnectReducer, null, () =>
    agentConnectStart({ startClient, waiting: !!unused, live: personalTokensOf(tokens).length }),
  );
  const { client, os, customName, stage, shown, madeId, replaced, revokedOnly, watching, connected } = state;
  const [working, startTransition] = useTransition();
  const tokenName = customName?.trim() ? customName : mcpTokenNameOf(client, os);
  const pending = madeId || replaced ? undefined : unused;
  const watchId = madeId ?? pending?.id ?? null;
  // The sign-in path, while no token is made or waiting here.
  const viaSignIn = signIn && !madeId && !pending && !revokedOnly && !replaced;
  // Its setup done, or an install link's button pressed: the page waits for the agent's first call, with no token.
  const waitingOn = stage === 'added' || (viaSignIn && watching);
  const watchSignIn = viaSignIn && waitingOn;

  const clientRef = useRef(client);
  clientRef.current = client;
  const gone = useRef(false);
  const goOn = useCallback(() => {
    if (gone.current) return;
    gone.current = true;
    // The token off the page first: the router keeps a page it leaves mounted, hidden, for Back.
    flushSync(() => dispatch({ type: 'connected' }));
    onRunConnected();
    // Another page's connect (a variant) is not Contribute's: it is not counted there, and leaves its click alone.
    if (!proof && !variant) reportContributeConnect('agent', connectSource);
    if (embedded) {
      onConnected?.(clientRef.current);
      return;
    }
    // In the workspace already, or without the Contribute sign on the Agent tab: the page stays, with the next step.
    if (!proof && (onboarded || finishSetup)) return;
    // A first connect goes on to the first issue, the last step of Contribute's flow, the way back (`?issue=`) kept.
    goTo(
      proof
        ? pullRequestByAttemptPath(proof.attemptId, { query: { session: 'next' } })
        : (withFlowWayBack(GETTING_IN_PATHS.contributeIssue, flowWayBackHereOf()) as Route),
      { replace: true },
    );
  }, [goTo, proof, embedded, onboarded, finishSetup, onConnected, connectSource, variant, onRunConnected]);

  useEffect(() => {
    const detected = mcpOsOf(typeof navigator === 'undefined' ? null : (navigator as NavigatorLike));
    dispatch({ type: 'osDetected', os: detected });
  }, []);

  // Whether the agent has called, asked while the tab is shown, until it has.
  useEffect(() => {
    if (!watchId && !watchSignIn) return;
    // Onboarded before and no time to count a sign-in from: the page around asks for itself (Build's start flow).
    if (!watchId && onboarded && !since) return;
    // Shown again (Back to a page the router kept): it may go on again.
    gone.current = false;
    let stopped = false;
    let asking = false;
    const stop = () => {
      stopped = true;
      clearInterval(timer);
    };
    const ask = async () => {
      if (stopped || asking || document.visibilityState !== 'visible') return;
      asking = true;
      try {
        const result = await readAgentConnected({ tokenId: watchId, onboarded, since: watchId ? null : since });
        if (!stopped && result.ok && result.data) {
          stop();
          goOn();
        }
      } catch {
        // Offline, or a deploy under way: the next ask tries again.
      } finally {
        asking = false;
      }
    };
    const timer = setInterval(ask, AGENT_POLL_MS);
    void ask();
    return stop;
  }, [watchId, watchSignIn, since, onboarded, goOn]);

  // Connected while waiting under an install link's steps, whose block is gone now: focus goes to step 3, the prompt.
  useEffect(() => {
    if (connected && watching) dispatch({ type: 'focused', target: 'hello' });
  }, [connected, watching]);

  // Long without a call once the setup is done: the hint.
  useEffect(() => {
    if (!waitingOn) return;
    const timer = setTimeout(() => dispatch({ type: 'hint', on: true }), AGENT_HINT_MS);
    return () => {
      clearTimeout(timer);
      dispatch({ type: 'hint', on: false });
    };
  }, [waitingOn]);

  // With a variant, longer still: the late line, until the setup is shown again.
  const lateMs = variant && !variant.unseen ? variant.late.ms : null;
  useEffect(() => {
    if (!waitingOn || lateMs === null) return;
    const timer = setTimeout(() => dispatch({ type: 'late', on: true }), lateMs);
    return () => {
      clearTimeout(timer);
      dispatch({ type: 'late', on: false });
    };
  }, [waitingOn, lateMs]);

  // The first press of an install link's buttons is the person setting it up: the page around hears it as "I added it".
  const startWatching = () => {
    if (!watching) onAdded?.(client);
    dispatch({ type: 'watched' });
  };

  const create = () =>
    startTransition(async () => {
      dispatch({ type: 'asked' });
      const result = await createMcpToken(tokenName.trim());
      if (!result.ok) {
        dispatch({ type: 'refused', error: contributeErrorMessage(result.error, result.message) });
        return;
      }
      dispatch({ type: 'created', token: result.data.token, id: result.data.mcpToken.id });
    });

  const replace = () => {
    const current = madeId ?? pending?.id;
    if (!current) return;
    startTransition(async () => {
      dispatch({ type: 'asked' });
      const result = await replaceToken(current, tokenName.trim(), {
        revoke: revokeMcpToken,
        create: createMcpToken,
      });
      if (!result.ok) {
        const error = contributeErrorMessage(result.error.error, result.error.message);
        dispatch({ type: result.stage === 'create' ? 'revokedOnly' : 'refused', error });
        return;
      }
      dispatch({ type: 'replaced', token: result.created.token, id: result.created.mcpToken.id });
    });
  };

  return {
    client,
    stage,
    shown,
    pending,
    os,
    detectedOs: state.detectedOs,
    working,
    full: !shown && !revokedOnly && state.live >= MCP_TOKENS_MAX,
    error: state.error,
    hint: state.hint,
    late: state.late,
    replaced,
    revokedOnly,
    connected,
    focus: state.focus,
    signIn: viaSignIn,
    tokenName: customName ?? tokenName,
    watching,
    byHand: state.byHand,
    onClient: (next) => {
      // Connected, then another agent picked: the page starts over for it, the agent connected before not counted.
      if (connected && !embedded && next !== client) {
        onStartOver(next);
        return;
      }
      // Pressed for one agent, then another picked: the page around names the agent picked now.
      if (watching && next !== client) onAdded?.(next);
      dispatch({ type: 'clientPicked', client: next });
    },
    onOs: (picked) => dispatch({ type: 'osPicked', os: picked }),
    onTokenName: (name) => dispatch({ type: 'named', name }),
    onCreate: create,
    onReplace: replace,
    onAdded: () => {
      dispatch({ type: 'added' });
      onAdded?.(client);
    },
    onReopen: () => dispatch({ type: 'reopened', to: viaSignIn && !shown ? 'signIn' : 'token' }),
    onInstall: () => {
      dispatch({ type: 'installPicked' });
      startWatching();
    },
    onByHand: () => {
      dispatch({ type: 'byHandPressed', tab: !!(variant?.setupOf ?? mcpSignInSetupOf)(client, os).tabs });
      startWatching();
    },
    onPickInstall: () => dispatch({ type: 'installPicked' }),
    onWeb: startWatching,
  } satisfies Partial<AgentConnectViewProps>;
}
