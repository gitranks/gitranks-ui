'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { AgentConnectView } from './agent-connect-view';
import { type AgentConnectProps, type AgentConnectRun, useAgentConnect } from './use-agent-connect';
import type { McpClient } from '@/lib/workspace/mcp/clients';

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

/** The steps of one run of the page: `AgentConnect` draws them afresh on a start over. */
function AgentConnectSteps(props: AgentConnectRun) {
  const { finishSetup = false, proof = null, embedded = false, keyLink = true, variant = null } = props;
  const run = useAgentConnect(props);
  return (
    <AgentConnectView
      {...run}
      unavailable={props.tokens === undefined}
      proof={proof}
      embedded={embedded}
      keyLink={keyLink}
      stay={(props.onboarded || finishSetup) && !proof}
      finishSetup={finishSetup}
      variant={variant}
    />
  );
}
