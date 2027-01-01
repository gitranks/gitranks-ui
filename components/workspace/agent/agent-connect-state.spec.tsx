// @vitest-environment jsdom
import { Activity, act, type ComponentProps } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { AgentConnectViewProps } from './agent-connect-view';
import { mcpToken } from '@/lib/workspace/__fixtures__/contribute-views';

/** What the state hands the view, and what each of the view's controls does to it. The view itself is not drawn. */
const page = vi.hoisted(() => ({
  view: {} as AgentConnectViewProps,
  goTo: vi.fn(),
  report: vi.fn(),
  createMcpToken: vi.fn(),
  revokeMcpToken: vi.fn(),
  readAgentConnected: vi.fn(),
}));
vi.mock('./agent-connect-view', () => ({
  AgentConnectView: (props: AgentConnectViewProps) => {
    page.view = props;
    return null;
  },
}));
vi.mock('@/lib/workspace/mcp/mcp-oauth.actions', () => page);
vi.mock('@/lib/workspace/click-report', () => ({
  reportContributeConnect: page.report,
}));
vi.mock('@/components/workspace/getting-in/use-onboarded-push', () => ({ useOnboardedPush: () => page.goTo }));

const { AgentConnect } = await import('./agent-connect');
const { mcpAgentInstallLinkOf } = await import('@/lib/workspace/mcp/mcp-install-links');
const { mcpSignInSetupOf } = await import('@/lib/workspace/mcp/sign-in');
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

type Props = ComponentProps<typeof AgentConnect>;
const OPENED = '2026-11-29T21:13:27.000Z';
const VARIANT = {
  intro: 'Pick one',
  about: () => 'It builds',
  otherAgent: 'Another one',
  setupOf: mcpSignInSetupOf,
  installOf: mcpAgentInstallLinkOf,
  late: { ms: 5_000, title: () => 'Late', text: () => 'Check it' },
};
const REFUSED = { ok: false, error: 'INVALID', message: 'No' };
const made = (id: string) => ({ ok: true, data: { token: `gr_${id}`, mcpToken: mcpToken({ id }) } });
const unused = mcpToken({ id: 'T_OLD', lastUsedAt: null });
const used = mcpToken({ id: 'T_USED', lastUsedAt: '2026-11-01T00:00:00.000Z' });

let container: HTMLDivElement;
let root: Root;
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(OPENED);
  page.readAgentConnected.mockResolvedValue({ ok: true, data: false });
  container = document.createElement('div');
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  vi.resetAllMocks();
  vi.useRealTimers();
});

const draw = (props: Partial<Props> = {}, mode: 'visible' | 'hidden' = 'visible') =>
  act(async () =>
    root.render(
      <Activity mode={mode}>
        <AgentConnect onboarded tokens={[]} openedAt={OPENED} {...props} />
      </Activity>,
    ),
  );
const press = (
  name: { [K in keyof AgentConnectViewProps]-?: K extends `on${string}` ? K : never }[keyof AgentConnectViewProps],
  ...args: unknown[]
) => act(async () => (page.view[name] as (...given: unknown[]) => void)(...args));
const pass = (ms: number) => act(async () => vi.advanceTimersByTimeAsync(ms));
/** The agent's first call, heard on the next ask. */
const call = async () => {
  page.readAgentConnected.mockResolvedValueOnce({ ok: true, data: true });
  await pass(3_000);
};
/** The state's own part of the view, its controls and the page's fixed props left out. */
const state = () => {
  const { client, stage, shown, os, detectedOs, working, full, error, hint, replaced, revokedOnly, connected } =
    page.view;
  const { focus, signIn, tokenName, late, watching, byHand, stay, pending } = page.view;
  return {
    ...{ client, stage, shown, os, detectedOs, working, full, error, hint, replaced, revokedOnly, connected },
    ...{ focus, signIn, tokenName, late, watching, byHand, stay, pending: pending?.id },
  };
};
const START = {
  client: 'claude-code',
  stage: 'none',
  shown: null,
  os: 'mac',
  detectedOs: 'mac',
  working: false,
  full: false,
  error: null,
  hint: false,
  replaced: false,
  revokedOnly: false,
  connected: false,
  focus: null,
  signIn: false,
  tokenName: 'Claude on macOS',
  late: false,
  watching: false,
  byHand: false,
  stay: true,
  pending: undefined,
};

describe('where the connect page starts', () => {
  it('starts with nothing made, on the computer the browser tells', async () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)');
    await draw();
    expect(state()).toEqual(START);
    expect(page.readAgentConnected).not.toHaveBeenCalled();
  });

  it('comes back to the token the agent has not used, for an account not onboarded, and asks about it', async () => {
    await draw({ onboarded: false, signIn: true, tokens: [used, unused] });
    expect(state()).toMatchObject({ stage: 'added', pending: 'T_OLD', signIn: false, stay: false });
    expect(page.readAgentConnected).toHaveBeenCalledWith({ tokenId: 'T_OLD', onboarded: false, since: null });
  });

  it('leaves the tokens of an onboarded account out, and says when every one is taken', async () => {
    await draw({ tokens: [unused, ...Array.from({ length: 30 }, (_, n) => mcpToken({ id: `T_${n}` }))] });
    expect(state()).toMatchObject({ stage: 'none', pending: undefined, full: true });
    await draw({ tokens: undefined });
    expect(page.view.unavailable).toBe(true);
  });
});

describe('a token made here', () => {
  it('is shown with its setup, focus on it, and asked about', async () => {
    page.createMcpToken.mockResolvedValue(made('NEW'));
    await draw({ signIn: true });
    await press('onTokenName', ' My laptop ');
    expect(state()).toMatchObject({ tokenName: ' My laptop ', signIn: true });
    await press('onCreate');
    expect(page.createMcpToken).toHaveBeenCalledWith('My laptop');
    expect(state()).toMatchObject({
      stage: 'token',
      shown: 'gr_NEW',
      signIn: false,
      error: null,
      working: false,
      focus: { target: 'token', n: 1 },
    });
    expect(page.readAgentConnected).toHaveBeenLastCalledWith({ tokenId: 'NEW', onboarded: true, since: null });
  });

  it('is being made while the answer is awaited, the last refusal still said', async () => {
    page.createMcpToken.mockResolvedValueOnce(REFUSED);
    await draw();
    await press('onCreate');
    const { error } = state();
    expect(error).toBeTruthy();
    expect(state()).toMatchObject({ stage: 'none', shown: null, focus: null });

    let answer = (_: unknown) => {};
    page.createMcpToken.mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
    await press('onCreate');
    expect(state()).toMatchObject({ working: true, error });
    await press('onOs', 'windows');
    expect(state()).toMatchObject({ working: true, error, os: 'windows' });
    await act(async () => answer(made('NEW')));
    expect(state()).toMatchObject({ working: false, error: null, os: 'windows', shown: 'gr_NEW' });
  });

  it('goes to "added" and back to its setup, focus following', async () => {
    const onAdded = vi.fn();
    page.createMcpToken.mockResolvedValue(made('NEW'));
    await draw({ onAdded });
    await press('onCreate');
    await press('onAdded');
    expect(state()).toMatchObject({ stage: 'added', shown: 'gr_NEW', focus: { target: 'hello', n: 2 } });
    expect(onAdded).toHaveBeenCalledExactlyOnceWith('claude-code');
    await press('onReopen');
    expect(state()).toMatchObject({ stage: 'token', focus: { target: 'token', n: 3 } });
  });
});

describe('a token replaced', () => {
  it('shows the new one in its place, its setup taking the old one out', async () => {
    page.revokeMcpToken.mockResolvedValue({ ok: true, data: true });
    page.createMcpToken.mockResolvedValue(made('NEW'));
    await draw({ onboarded: false, tokens: [unused] });
    await press('onReplace');
    expect(page.revokeMcpToken).toHaveBeenCalledWith('T_OLD');
    expect(state()).toMatchObject({
      stage: 'token',
      shown: 'gr_NEW',
      replaced: true,
      revokedOnly: false,
      pending: undefined,
      focus: { target: 'token', n: 1 },
    });
  });

  it('changes nothing but the message when the old one is still live', async () => {
    page.revokeMcpToken.mockResolvedValue(REFUSED);
    await draw({ onboarded: false, tokens: [unused] });
    const before = state();
    await press('onReplace');
    expect(state()).toEqual({ ...before, error: expect.any(String) });
  });

  it('goes back to making one when the old one is gone and no new one was made', async () => {
    page.revokeMcpToken.mockResolvedValue({ ok: true, data: true });
    page.createMcpToken.mockResolvedValueOnce(REFUSED).mockResolvedValueOnce(made('NEW'));
    await draw({ onboarded: false, signIn: true, tokens: [unused] });
    await press('onReplace');
    expect(state()).toMatchObject({
      stage: 'none',
      shown: null,
      replaced: true,
      revokedOnly: true,
      signIn: false,
      pending: undefined,
      error: expect.any(String),
      focus: { target: 'connect', n: 1 },
    });
    // Nothing is left to replace.
    await press('onReplace');
    expect(page.revokeMcpToken).toHaveBeenCalledOnce();
    await press('onCreate');
    expect(state()).toMatchObject({ stage: 'token', shown: 'gr_NEW', replaced: true, revokedOnly: false, error: null });
  });

  it('frees a place among the live tokens when none was made in its stead', async () => {
    page.revokeMcpToken.mockResolvedValue({ ok: true, data: true });
    page.createMcpToken.mockResolvedValue(REFUSED);
    const { MCP_TOKENS_MAX } = await import('@/lib/workspace/mcp/token');
    await draw({ onboarded: false, tokens: [...Array.from({ length: MCP_TOKENS_MAX - 1 }, () => used), unused] });
    expect(state().full).toBe(true);
    await press('onReplace');
    expect(state()).toMatchObject({ full: false, revokedOnly: true });
  });
});

describe('signing in', () => {
  it('waits from the first press of an install button, and tells the page around once', async () => {
    const onAdded = vi.fn();
    await draw({ signIn: true, onAdded });
    await press('onInstall');
    await press('onWeb');
    expect(state()).toMatchObject({ stage: 'none', watching: true, byHand: false });
    expect(onAdded).toHaveBeenCalledExactlyOnceWith('claude-code');
    expect(page.readAgentConnected).toHaveBeenLastCalledWith({ tokenId: null, onboarded: true, since: OPENED });
  });

  it('keeps a tab picked, and opens and closes the steps by hand of an agent without tabs', async () => {
    await draw({ signIn: true });
    await press('onByHand');
    await press('onByHand');
    expect(state()).toMatchObject({ byHand: true, watching: true });
    await press('onPickInstall');
    expect(state()).toMatchObject({ byHand: false, watching: true });
    await press('onClient', 'cursor');
    await press('onByHand');
    expect(state().byHand).toBe(true);
    await press('onByHand');
    expect(state().byHand).toBe(false);
  });

  it('drops the wait and the steps by hand for another agent picked, and names it to the page around', async () => {
    const onAdded = vi.fn();
    await draw({ signIn: true, onAdded });
    await press('onByHand');
    await press('onClient', 'cursor');
    expect(state()).toMatchObject({ client: 'cursor', watching: false, byHand: false });
    expect(onAdded.mock.calls).toEqual([['claude-code'], ['cursor']]);
    await press('onClient', 'codex');
    expect(onAdded).toHaveBeenCalledTimes(2);
  });

  it('goes back to step 2 from "added"', async () => {
    await draw({ signIn: true });
    await press('onAdded');
    expect(state()).toMatchObject({ stage: 'added', focus: { target: 'hello', n: 1 } });
    await press('onReopen');
    expect(state()).toMatchObject({ stage: 'none', focus: { target: 'connect', n: 2 } });
  });
});

describe('the wait for the first call', () => {
  it('gives the hint after three minutes, and takes it back with the wait', async () => {
    await draw({ signIn: true });
    await press('onAdded');
    await pass(179_000);
    expect(state().hint).toBe(false);
    await pass(1_000);
    expect(state()).toMatchObject({ hint: true, late: false });
    await press('onReopen');
    expect(state().hint).toBe(false);
  });

  it('says it is late by the variant’s own time, and not once the setup shows again', async () => {
    await draw({ signIn: true, embedded: true, variant: VARIANT });
    await press('onAdded');
    await pass(5_000);
    expect(state()).toMatchObject({ late: true, hint: false });
    await press('onReopen');
    expect(state().late).toBe(false);
  });

  it('asks on after a failed ask, and not while the tab is hidden', async () => {
    await draw({ signIn: true });
    page.readAgentConnected.mockRejectedValueOnce(new Error('offline'));
    await press('onAdded');
    await pass(3_000);
    expect(page.readAgentConnected).toHaveBeenCalledTimes(2);
    const hidden = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    await pass(9_000);
    expect(page.readAgentConnected).toHaveBeenCalledTimes(2);
    hidden.mockRestore();
    await pass(3_000);
    expect(page.readAgentConnected).toHaveBeenCalledTimes(3);
  });
});

describe('once the agent has called', () => {
  const makeAndAdd = async (props: Partial<Props>) => {
    page.createMcpToken.mockResolvedValue(made('NEW'));
    await draw(props);
    await press('onCreate');
    await press('onAdded');
  };

  it('stays for an account already in the workspace, the token off the page', async () => {
    await makeAndAdd({ connectSource: 'nav' as never });
    await call();
    expect(state()).toMatchObject({ connected: true, shown: null, stage: 'added', stay: true });
    expect(page.report).toHaveBeenCalledExactlyOnceWith('agent', 'nav');
    expect(page.goTo).not.toHaveBeenCalled();
    page.readAgentConnected.mockClear();
    await pass(9_000);
    expect(page.readAgentConnected).not.toHaveBeenCalled();
  });

  it('stays, too, for a person who has the setup to finish', async () => {
    await makeAndAdd({ onboarded: false, finishSetup: true });
    await call();
    expect(state()).toMatchObject({ connected: true, stay: true });
    expect(page.goTo).not.toHaveBeenCalled();
  });

  it('goes on to the first issue on a first connect, with the token off the page before it leaves', async () => {
    let shownAsItLeft: string | null = 'not left';
    page.goTo.mockImplementation(() => {
      shownAsItLeft = page.view.shown;
    });
    await makeAndAdd({ onboarded: false });
    await call();
    expect(page.goTo.mock.calls).toMatchInlineSnapshot(`
      [
        [
          "/contribute/start/issue",
          {
            "replace": true,
          },
        ],
      ]
    `);
    expect(shownAsItLeft).toBeNull();
  });

  it('goes back to the proof it was reached from, and counts no connect', async () => {
    await makeAndAdd({ proof: { attemptId: 'A_1', prompt: 'Prove it', prNumber: 7 } });
    await call();
    expect(page.goTo.mock.calls).toMatchInlineSnapshot(`
      [
        [
          "/my/pull-requests/by-attempt/A_1?session=next",
          {
            "replace": true,
          },
        ],
      ]
    `);
    expect(page.report).not.toHaveBeenCalled();
    expect(state().stay).toBe(false);
  });

  it('tells the page around, with the agent picked, and counts none for a variant', async () => {
    const onConnected = vi.fn();
    await draw({ embedded: true, signIn: true, onConnected, variant: VARIANT });
    await press('onClient', 'cursor');
    await press('onInstall');
    await call();
    expect(onConnected).toHaveBeenCalledExactlyOnceWith('cursor');
    expect(page.goTo).not.toHaveBeenCalled();
    expect(page.report).not.toHaveBeenCalled();
    // Embedded, another agent picked is only picked.
    await press('onClient', 'codex');
    expect(state()).toMatchObject({ client: 'codex', connected: true });
  });

  it('moves focus to step 3 when the wait was under an install button', async () => {
    await draw({ signIn: true });
    await press('onInstall');
    await call();
    expect(state()).toMatchObject({ connected: true, focus: { target: 'hello', n: 1 } });
  });

  it('leaves focus alone after "added", which moved it there', async () => {
    await makeAndAdd({});
    const { focus } = state();
    await call();
    expect(state()).toMatchObject({ connected: true, focus });
  });

  it('starts over for another agent picked, focus on step 2, waiting for a call after it', async () => {
    await draw({ signIn: true });
    await press('onInstall');
    await call();
    await press('onClient', 'claude-code');
    expect(state().connected).toBe(true);
    await press('onClient', 'cursor');
    expect(state()).toMatchObject({
      client: 'cursor',
      stage: 'none',
      connected: false,
      watching: false,
      focus: { target: 'connect', n: 1 },
    });
  });

  it('starts over when shown again; before a call it keeps its place, asking again', async () => {
    await draw({ signIn: true });
    await press('onInstall');
    const asked = page.readAgentConnected.mock.calls.length;
    await draw({ signIn: true }, 'hidden');
    await draw({ signIn: true });
    expect(state()).toMatchObject({ watching: true, connected: false });
    expect(page.readAgentConnected.mock.calls.length).toBe(asked + 1);
    await call();
    await draw({ signIn: true }, 'hidden');
    await draw({ signIn: true });
    expect(state()).toMatchObject({ watching: false, connected: false, focus: null });
  });
});
