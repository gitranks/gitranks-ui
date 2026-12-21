import { describe, expect, it } from 'vitest';

import {
  type AgentConnectAction,
  type AgentConnectState,
  agentConnectReducer,
  agentConnectStart,
} from './agent-connect-state';

const start = agentConnectStart({ waiting: false, live: 2 });
const stateAfter = (actions: AgentConnectAction[], from: AgentConnectState = start) =>
  actions.reduce(agentConnectReducer, from);
/** What the last action changed. */
const change = (before: AgentConnectState, action: AgentConnectAction) => {
  const next = agentConnectReducer(before, action);
  return Object.fromEntries(
    Object.entries(next).filter(([key, value]) => value !== before[key as keyof AgentConnectState]),
  );
};
const NEW = { token: 'gr_new', id: 'T_1' };

describe('where a run starts', () => {
  it('starts at no token, or at the one the agent has not used', () => {
    expect(start).toMatchObject({ client: 'claude-code', stage: 'none', live: 2, focus: null });
    expect(agentConnectStart({ waiting: true, live: 1 }).stage).toBe('added');
  });

  it('starts over at step 2 for the agent picked', () => {
    expect(agentConnectStart({ startClient: 'cursor', waiting: false, live: 0 })).toMatchObject({
      client: 'cursor',
      focus: { target: 'connect', n: 1 },
    });
  });
});

describe('each thing that happens', () => {
  const watching = stateAfter([{ type: 'byHandPressed', tab: false }, { type: 'watched' }]);
  const failed = stateAfter([{ type: 'refused', error: 'No' }]);
  const made = stateAfter([{ type: 'created', ...NEW }]);

  it.each<[string, AgentConnectState, AgentConnectAction, Partial<AgentConnectState>]>([
    ['the computer read', start, { type: 'osDetected', os: 'linux' }, { os: 'linux', detectedOs: 'linux' }],
    ['the computer picked', start, { type: 'osPicked', os: 'windows' }, { os: 'windows' }],
    ['a name written', start, { type: 'named', name: 'CI' }, { customName: 'CI' }],
    [
      'another agent picked',
      watching,
      { type: 'clientPicked', client: 'codex' },
      { client: 'codex', byHand: false, watching: false },
    ],
    ['a token asked for', failed, { type: 'asked' }, { error: null }],
    ['a refusal', start, { type: 'refused', error: 'No' }, { error: 'No' }],
    [
      'a token made',
      start,
      { type: 'created', ...NEW },
      { stage: 'token', shown: 'gr_new', madeId: 'T_1', live: 3, focus: { target: 'token', n: 1 } },
    ],
    [
      'a token replaced: as many live as before',
      start,
      { type: 'replaced', ...NEW },
      { stage: 'token', shown: 'gr_new', madeId: 'T_1', replaced: true, focus: { target: 'token', n: 1 } },
    ],
    [
      'the old token gone with none made',
      made,
      { type: 'revokedOnly', error: 'No' },
      {
        ...{ stage: 'none', shown: null, madeId: null, replaced: true, revokedOnly: true, live: 2, error: 'No' },
        focus: { target: 'connect', n: 2 },
      },
    ],
    ['"I added it"', made, { type: 'added' }, { stage: 'added', focus: { target: 'hello', n: 2 } }],
    ['an install button pressed', start, { type: 'watched' }, { watching: true }],
    ['the install tab picked', watching, { type: 'installPicked' }, { byHand: false }],
    ['the hint', start, { type: 'hint', on: true }, { hint: true }],
    ['the late line', start, { type: 'late', on: true }, { late: true }],
    ['the agent’s first call', made, { type: 'connected' }, { connected: true, shown: null }],
    ['focus moved', made, { type: 'focused', target: 'token' }, { focus: { target: 'token', n: 2 } }],
  ])('%s', (_name, before, action, expected) => {
    expect(change(before, action)).toEqual(expected);
  });

  it('is the very same state when nothing changes, so the page is not drawn again', () => {
    const called = stateAfter([{ type: 'connected' }]);
    expect(agentConnectReducer(called, { type: 'connected' })).toBe(called);
    expect(agentConnectReducer(start, { type: 'hint', on: false })).toBe(start);
    expect(agentConnectReducer(start, { type: 'asked' })).toBe(start);
  });

  it('opens the setup shown again at the token, or at the sign-in', () => {
    const added = stateAfter([{ type: 'added' }]);
    expect(change(added, { type: 'reopened', to: 'token' })).toMatchObject({
      stage: 'token',
      focus: { target: 'token' },
    });
    expect(change(added, { type: 'reopened', to: 'signIn' })).toMatchObject({
      stage: 'none',
      focus: { target: 'connect' },
    });
  });

  it('opens and closes the steps by hand with a button, and keeps a tab picked', () => {
    const twice = (tab: boolean) =>
      stateAfter([
        { type: 'byHandPressed', tab },
        { type: 'byHandPressed', tab },
      ]).byHand;
    expect([twice(false), twice(true)]).toEqual([false, true]);
  });

  it('makes a token after one was lost, and never counts fewer than none', () => {
    const lost = stateAfter([{ type: 'revokedOnly', error: 'No' }], { ...start, live: 0 });
    expect(lost.live).toBe(0);
    expect(stateAfter([{ type: 'created', ...NEW }], lost)).toMatchObject({
      revokedOnly: false,
      replaced: true,
      live: 1,
    });
  });
});
