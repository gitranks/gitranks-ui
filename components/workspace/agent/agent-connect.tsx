'use client';

import type { Route } from 'next';
import { useCallback, useEffect, useRef, useState, useTransition } from 'react';
import { flushSync } from 'react-dom';

import { AgentConnectView } from './agent-connect-view';
import { reportContributeConnect } from '@/components/contribute-click-tracker/contribute-click-tracker';
import { useOnboardedPush } from '@/components/workspace/use-onboarded-push';
import {
  AGENT_HINT_MS,
  AGENT_POLL_MS,
  type AgentConnectProof,
  type AgentConnectVariant,
  type AgentFocus,
  type AgentStage,
  replaceToken,
  unusedTokenOf,
} from '@/lib/workspace/agent-connect';
import type { ContributeSource } from '@/lib/workspace/click-tracking';
import type { ContributeMcpToken } from '@/lib/workspace/contribute.types';
import { contributeErrorMessage } from '@/lib/workspace/errors';
import { flowWayBackHereOf, withFlowWayBack } from '@/lib/workspace/flow-way-back';
import { type McpClient, type McpOs, mcpOsOf, type NavigatorLike } from '@/lib/workspace/mcp/clients';
import { mcpSignInSetupOf } from '@/lib/workspace/mcp/sign-in';
import { MCP_TOKENS_MAX, mcpTokenNameOf } from '@/lib/workspace/mcp/token';
import { createMcpToken, readAgentConnected, revokeMcpToken } from '@/lib/workspace/mcp-oauth.actions';
import { personalTokensOf } from '@/lib/workspace/oauth-consent';
import { GETTING_IN_PATHS, pullRequestByAttemptPath } from '@/lib/workspace/paths';

/**
 * B1 with its state: the token lives in this component's memory alone, never in storage or the URL. While a token is
 * live and the page is shown, it asks every 3s whether the agent has called; once it has, the token is taken off the
 * page (which the router may keep, hidden) and the page goes on to B2 in its place, the layout read again for the tabs.
 * For an account already in the workspace the page stays instead: step 2 says the agent is connected, step 3 shows the
 * prompt. `embedded`, it tells
 * `onConnected`, and the page around it goes on in place. `tokens` is `undefined` while the API does not answer them.
 */
export function AgentConnect(props: AgentConnectProps) {
  const { openedAt = null, embedded = false } = props;
  // The server's clock less this one, from when the page first opened: a start over waits from the server's now.
  const skew = useRef<number | null>(null);
  useEffect(() => {
    skew.current ??= openedAt ? Date.parse(openedAt) - Date.now() : 0;
  }, [openedAt]);
  // Each start over draws the steps afresh, from the agent picked (if any), waiting for a call after it. The time is
  // kept, not read from `openedAt` again: the workspace reads the page again when the account changes, and a sign-in's
  // Allow is such a change, so a later `openedAt` would pass the very use it marks and the page would wait on.
  const [run, setRun] = useState<{ n: number; since: string | null; client?: McpClient; connectedBefore?: boolean }>({
    n: 0,
    since: openedAt,
  });
  // An agent connected on this page: the account is onboarded from then on, whatever the props read before say (the
  // page that stays reads them no more), so a later run waits for its own agent's sign-in, not the onboarded stamp.
  const connectedHere = useRef(false);
  const onRunConnected = useCallback(() => {
    connectedHere.current = true;
  }, []);
  const startOver = useCallback((client?: McpClient) => {
    const since = new Date(Date.now() + (skew.current ?? 0)).toISOString();
    const connectedBefore = connectedHere.current;
    setRun(({ n }) => ({ n: n + 1, since, client, connectedBefore }));
  }, []);
  // The router keeps a page it leaves, hidden, and shows it again on the way back ("Connect another agent" in
  // Settings): shown again after an agent connected, the page starts over rather than at that agent. Before a
  // connect it stays as it was, a token made on it included. Embedded, the page around it holds where the steps stand.
  const shownBefore = useRef(false);
  useEffect(() => {
    if (embedded) return;
    if (shownBefore.current && connectedHere.current) startOver();
    shownBefore.current = true;
  }, [embedded, startOver]);

  return (
    <AgentConnectSteps
      key={run.n}
      {...props}
      onboarded={props.onboarded || run.connectedBefore === true}
      since={run.since}
      startClient={run.client}
      onStartOver={startOver}
      onRunConnected={onRunConnected}
    />
  );
}

type AgentConnectProps = {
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
  /** When the server rendered the page: a sign-in used after it is the agent calling, for a user onboarded before. */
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

/** The steps of one run of the page: `AgentConnect` draws them afresh on a start over. */
function AgentConnectSteps({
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
  keyLink = true,
  onConnected,
  onAdded,
  connectSource,
  variant = null,
}: AgentConnectProps & {
  /** A sign-in used after this is the agent calling: when the page first opened, or when it started over. */
  since: string | null;
  /** The agent picked when the page started over: the page starts at it, focus on step 2. */
  startClient?: McpClient;
  onStartOver: (client?: McpClient) => void;
  /** The agent has called: the runs after this one wait for their own agent. */
  onRunConnected: () => void;
}) {
  const goTo = useOnboardedPush();
  // Mid-setup: the newest token the agent has not called with is the one the user came back to.
  const unused = onboarded ? undefined : unusedTokenOf(tokens);
  const [client, setClient] = useState<McpClient>(startClient ?? 'claude-code');
  const [os, setOs] = useState<McpOs>('mac');
  const [detectedOs, setDetectedOs] = useState<McpOs | null>(null);
  // A name the user wrote for the next token; the client and the OS until they do.
  const [customName, setCustomName] = useState<string | null>(null);
  const tokenName = customName?.trim() ? customName : mcpTokenNameOf(client, os);
  const [shown, setShown] = useState<{ token: string; id: string } | null>(null);
  // The token made here, by its id alone: watched still once the token itself is off the page.
  const [madeId, setMadeId] = useState<string | null>(null);
  // A token the user had (their agent may hold it) was replaced: the setup takes it out first.
  const [replaced, setReplaced] = useState(false);
  const [revokedOnly, setRevokedOnly] = useState(false);
  const [connected, setConnected] = useState(false);
  const [stage, setStage] = useState<AgentStage>(unused ? 'added' : 'none');
  const [error, setError] = useState<string | null>(null);
  const [hint, setHint] = useState(false);
  // With a variant: long without a call once the setup is done.
  const [late, setLate] = useState(false);
  // An install link's button, or its setup by hand, was pressed: the page waits for the sign-in from then on.
  const [watching, setWatching] = useState(false);
  const [byHand, setByHand] = useState(false);
  // Started over for an agent picked: the picker it was pressed in is drawn afresh, so focus goes on to step 2.
  const [focus, setFocus] = useState<AgentFocus | null>(startClient ? { target: 'connect', n: 1 } : null);
  // Live tokens: those listed, and those made or revoked here since.
  const [live, setLive] = useState(personalTokensOf(tokens).length);
  const [working, startTransition] = useTransition();
  const pending = madeId || replaced ? undefined : unused;
  const watchId = madeId ?? pending?.id ?? null;
  // The sign-in path, while no token is made or waiting here.
  const viaSignIn = signIn && !madeId && !pending && !revokedOnly && !replaced;
  // Its setup done, or an install link's button pressed: the page waits for the agent's first call, with no token.
  const waitingOn = stage === 'added' || (viaSignIn && watching);
  const watchSignIn = viaSignIn && waitingOn;
  const moveFocus = useCallback(
    (target: AgentFocus['target']) => setFocus((last) => ({ target, n: (last?.n ?? 0) + 1 })),
    [],
  );

  const clientRef = useRef(client);
  clientRef.current = client;
  const gone = useRef(false);
  const goOn = useCallback(() => {
    if (gone.current) return;
    gone.current = true;
    // The token off the page first: the router keeps a page it leaves mounted, hidden, for Back.
    flushSync(() => {
      setShown(null);
      setConnected(true);
    });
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
    setDetectedOs(detected);
    setOs(detected);
  }, []);

  // Whether the agent has called, asked while the tab is shown, until it has.
  useEffect(() => {
    if (!watchId && !watchSignIn) return;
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
    if (connected && watching) moveFocus('hello');
  }, [connected, watching, moveFocus]);

  // Long without a call once the setup is done: the hint.
  useEffect(() => {
    if (!waitingOn) return;
    const timer = setTimeout(() => setHint(true), AGENT_HINT_MS);
    return () => {
      clearTimeout(timer);
      setHint(false);
    };
  }, [waitingOn]);

  // With a variant, longer still: the late line, until the setup is shown again.
  const lateMs = variant?.late.ms ?? null;
  useEffect(() => {
    if (!waitingOn || lateMs === null) return;
    const timer = setTimeout(() => setLate(true), lateMs);
    return () => {
      clearTimeout(timer);
      setLate(false);
    };
  }, [waitingOn, lateMs]);

  // The first press of an install link's buttons is the person setting it up: the page around hears it as "I added it".
  const startWatching = () => {
    if (!watching) onAdded?.(client);
    setWatching(true);
  };

  const create = () =>
    startTransition(async () => {
      setError(null);
      const result = await createMcpToken(tokenName.trim());
      if (!result.ok) {
        setError(contributeErrorMessage(result.error, result.message));
        return;
      }
      setShown({ token: result.data.token, id: result.data.mcpToken.id });
      setMadeId(result.data.mcpToken.id);
      setLive((count) => count + 1);
      setRevokedOnly(false);
      setStage('token');
      moveFocus('token');
    });

  const replace = () => {
    const current = madeId ?? pending?.id;
    if (!current) return;
    startTransition(async () => {
      setError(null);
      const result = await replaceToken(current, tokenName.trim(), {
        revoke: revokeMcpToken,
        create: createMcpToken,
      });
      if (!result.ok) {
        setError(contributeErrorMessage(result.error.error, result.error.message));
        if (result.stage === 'create') {
          // The old token is gone and no new one was made: the user tries again.
          setShown(null);
          setMadeId(null);
          setReplaced(true);
          setRevokedOnly(true);
          setLive((count) => Math.max(0, count - 1));
          setStage('none');
          moveFocus('connect');
        }
        return;
      }
      setShown({ token: result.created.token, id: result.created.mcpToken.id });
      setMadeId(result.created.mcpToken.id);
      setReplaced(true);
      setStage('token');
      moveFocus('token');
    });
  };

  return (
    <AgentConnectView
      client={client}
      onClient={(next) => {
        // Connected, then another agent picked: the page starts over for it, the agent connected before not counted.
        if (connected && !embedded && next !== client) {
          onStartOver(next);
          return;
        }
        setClient(next);
        setByHand(false);
        // Pressed for one agent, then another picked: the page around names the agent picked now.
        if (watching && next !== client) onAdded?.(next);
        setWatching(false);
      }}
      stage={stage}
      shown={shown?.token ?? null}
      pending={pending}
      os={os}
      detectedOs={detectedOs}
      onOs={setOs}
      onCreate={create}
      onAdded={() => {
        setStage('added');
        moveFocus('hello');
        onAdded?.(client);
      }}
      onReopen={() => {
        if (viaSignIn && !shown) {
          setStage('none');
          moveFocus('connect');
          return;
        }
        setStage('token');
        moveFocus('token');
      }}
      onReplace={replace}
      working={working}
      full={!shown && !revokedOnly && live >= MCP_TOKENS_MAX}
      unavailable={tokens === undefined}
      error={error}
      hint={hint}
      replaced={replaced}
      revokedOnly={revokedOnly}
      connected={connected}
      focus={focus}
      proof={proof}
      signIn={viaSignIn}
      embedded={embedded}
      keyLink={keyLink}
      stay={(onboarded || finishSetup) && !proof}
      finishSetup={finishSetup}
      tokenName={customName ?? tokenName}
      onTokenName={setCustomName}
      variant={variant}
      late={late}
      watching={watching}
      byHand={byHand}
      onInstall={() => {
        setByHand(false);
        startWatching();
      }}
      onByHand={() => {
        // A tab stays picked when picked again; the button beside an install link opens and closes its steps.
        setByHand((open) => (mcpSignInSetupOf(client, os).tabs ? true : !open));
        startWatching();
      }}
      onPickInstall={() => setByHand(false)}
      onWeb={startWatching}
    />
  );
}
