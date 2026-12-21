import type { AgentFocus, AgentStage } from './agent-connect';
import type { McpClient, McpOs } from '@/lib/workspace/mcp/clients';

/**
 * One run of "Connect your own agent" as it stands: the agent and the computer picked, the token made here, and how far
 * the wait for the agent's first call is. `useAgentConnect` runs the calls and the timers, and tells it what happened.
 * Pure.
 */
export type AgentConnectState = {
  client: McpClient;
  os: McpOs;
  /** The computer the browser told; null until it is read. */
  detectedOs: McpOs | null;
  /** A name the user wrote for the next token; null for the client and the OS. */
  customName: string | null;
  stage: AgentStage;
  /** The token made here, while it is on the page. */
  shown: string | null;
  /** Its id alone: watched still once the token itself is off the page. */
  madeId: string | null;
  /** A token the user had (their agent may hold it) was replaced: the setup takes it out first. */
  replaced: boolean;
  /** The old token is gone and no new one was made. */
  revokedOnly: boolean;
  /** Live tokens: those listed, and those made or revoked here since. */
  live: number;
  error: string | null;
  /** An install link's button, or its setup by hand, was pressed: the page waits for the sign-in from then on. */
  watching: boolean;
  byHand: boolean;
  /** Long without a call once the setup is done. */
  hint: boolean;
  /** With a variant: longer still. */
  late: boolean;
  /** The agent has called. */
  connected: boolean;
  focus: AgentFocus | null;
};

/** A token as it was made: shown this once, watched by its id. */
type TokenMade = { token: string; id: string };

export type AgentConnectAction =
  | { type: 'osDetected'; os: McpOs }
  | { type: 'osPicked'; os: McpOs }
  | { type: 'named'; name: string }
  | { type: 'clientPicked'; client: McpClient }
  /** A token is being made or replaced. */
  | { type: 'asked' }
  | { type: 'refused'; error: string }
  | ({ type: 'created' } & TokenMade)
  | ({ type: 'replaced' } & TokenMade)
  /** The old token was revoked, and the new one could not be made: the user tries again. */
  | { type: 'revokedOnly'; error: string }
  | { type: 'added' }
  /** The setup shown again: the token's, or the sign-in's. */
  | { type: 'reopened'; to: 'token' | 'signIn' }
  | { type: 'watched' }
  /** The setup by hand pressed: a tab (`tab`) stays picked when picked again, a button opens and closes the steps. */
  | { type: 'byHandPressed'; tab: boolean }
  | { type: 'installPicked' }
  | { type: 'hint'; on: boolean }
  | { type: 'late'; on: boolean }
  | { type: 'connected' }
  | { type: 'focused'; target: AgentFocus['target'] };

/**
 * Where a run starts. `startClient`: started over for the agent picked, whose picker is drawn afresh, so focus goes on
 * to step 2. `waiting`: the user came back to a token their agent has not used.
 */
export const agentConnectStart = ({
  startClient,
  waiting,
  live,
}: {
  startClient?: McpClient;
  waiting: boolean;
  live: number;
}): AgentConnectState => ({
  client: startClient ?? 'claude-code',
  os: 'mac',
  detectedOs: null,
  customName: null,
  stage: waiting ? 'added' : 'none',
  shown: null,
  madeId: null,
  replaced: false,
  revokedOnly: false,
  live,
  error: null,
  watching: false,
  byHand: false,
  hint: false,
  late: false,
  connected: false,
  focus: startClient ? { target: 'connect', n: 1 } : null,
});

/** The state after `action`: the very same one when nothing in it changes, so that nothing is drawn again. */
export function agentConnectReducer(state: AgentConnectState, action: AgentConnectAction): AgentConnectState {
  const next = nextOf(state, action);
  return (Object.keys(next) as (keyof AgentConnectState)[]).every((key) => next[key] === state[key]) ? state : next;
}

function nextOf(state: AgentConnectState, action: AgentConnectAction): AgentConnectState {
  const focusOn = (target: AgentFocus['target']): AgentFocus => ({ target, n: (state.focus?.n ?? 0) + 1 });
  switch (action.type) {
    case 'osDetected':
      return { ...state, os: action.os, detectedOs: action.os };
    case 'osPicked':
      return { ...state, os: action.os };
    case 'named':
      return { ...state, customName: action.name };
    case 'clientPicked':
      return { ...state, client: action.client, byHand: false, watching: false };
    case 'asked':
      return { ...state, error: null };
    case 'refused':
      return { ...state, error: action.error };
    case 'created':
      return {
        ...state,
        stage: 'token',
        shown: action.token,
        madeId: action.id,
        revokedOnly: false,
        live: state.live + 1,
        focus: focusOn('token'),
      };
    case 'replaced':
      return {
        ...state,
        stage: 'token',
        shown: action.token,
        madeId: action.id,
        replaced: true,
        focus: focusOn('token'),
      };
    case 'revokedOnly':
      return {
        ...state,
        stage: 'none',
        shown: null,
        madeId: null,
        replaced: true,
        revokedOnly: true,
        live: Math.max(0, state.live - 1),
        error: action.error,
        focus: focusOn('connect'),
      };
    case 'added':
      return { ...state, stage: 'added', focus: focusOn('hello') };
    case 'reopened':
      return action.to === 'signIn'
        ? { ...state, stage: 'none', focus: focusOn('connect') }
        : { ...state, stage: 'token', focus: focusOn('token') };
    case 'watched':
      return { ...state, watching: true };
    case 'byHandPressed':
      return { ...state, byHand: action.tab || !state.byHand };
    case 'installPicked':
      return { ...state, byHand: false };
    case 'hint':
      return { ...state, hint: action.on };
    case 'late':
      return { ...state, late: action.on };
    case 'connected':
      return { ...state, connected: true, shown: null };
    case 'focused':
      return { ...state, focus: focusOn(action.target) };
  }
}
