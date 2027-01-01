// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn(), refresh: vi.fn() }) }));
const actions = vi.hoisted(() => ({
  createMcpToken: vi.fn(),
  revokeMcpToken: vi.fn(),
  readAgentConnected: vi.fn(async () => ({ ok: true, data: false })),
}));
vi.mock('@/lib/workspace/mcp/mcp-oauth.actions', () => actions);
vi.mock('@/lib/workspace/click-report', () => ({
  reportContributeConnect: vi.fn(),
}));
vi.mock('@/components/workspace/getting-in/use-onboarded-push', () => ({ useOnboardedPush: () => vi.fn() }));

const { AgentConnect } = await import('./agent-connect');

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  actions.createMcpToken.mockResolvedValue({
    ok: true,
    data: { token: 'gr_new', mcpToken: { id: 'T_9', name: 'x', last4: 'new0', createdAt: '', lastUsedAt: null } },
  });
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.clearAllMocks();
});

/** Types into a controlled input the way React hears it. */
function type(input: HTMLInputElement, value: string) {
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
  set?.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

const nameInput = () => container.querySelector<HTMLInputElement>('[data-token-name] input');
const createButton = () =>
  [...container.querySelectorAll('button')].find((button) => button.textContent === 'Create a GitRanks token');

describe('the connect page, naming a token', () => {
  it('suggests the client and the OS, and makes the token with the name the user wrote', async () => {
    await act(async () => root.render(<AgentConnect onboarded tokens={[]} signIn />));
    expect(nameInput()?.value).toMatch(/^Claude on /);
    await act(async () => type(nameInput() as HTMLInputElement, 'CI runner'));
    await act(async () => createButton()?.click());
    expect(actions.createMcpToken).toHaveBeenCalledWith('CI runner');
  });

  it('follows the client picked until the user writes a name, and falls back to it when the field is emptied', async () => {
    await act(async () => root.render(<AgentConnect onboarded tokens={[]} />));
    const codex = [...container.querySelectorAll('button')].find((button) => button.textContent === 'Codex');
    await act(async () => codex?.click());
    expect(nameInput()?.value).toMatch(/^Codex on /);
    await act(async () => type(nameInput() as HTMLInputElement, '   '));
    await act(async () => createButton()?.click());
    expect(actions.createMcpToken).toHaveBeenCalledWith(expect.stringMatching(/^Codex on /));
  });
});

describe('"I added it"', () => {
  it('tells the page around the steps, before the agent first calls', async () => {
    const onAdded = vi.fn();
    const onConnected = vi.fn();
    await act(async () =>
      root.render(<AgentConnect embedded onboarded tokens={[]} signIn onAdded={onAdded} onConnected={onConnected} />),
    );
    const codex = [...container.querySelectorAll('button')].find((button) => button.textContent === 'Codex');
    await act(async () => codex?.click());
    const added = [...container.querySelectorAll('button')].find((button) => button.textContent === 'I added it');
    await act(async () => added?.click());
    expect(onAdded).toHaveBeenCalledOnce();
    expect(onConnected).not.toHaveBeenCalled();
  });

  it("is Claude's Terminal tab too: picked, the plugin's line shows, and the page waits", async () => {
    const onAdded = vi.fn();
    actions.readAgentConnected.mockResolvedValue({ ok: true, data: false });
    await act(async () => root.render(<AgentConnect embedded onboarded tokens={[]} signIn onAdded={onAdded} />));
    const tab = (name: string) =>
      [...container.querySelectorAll('[role="tab"]')].find((each) => each.textContent === name) as HTMLElement;
    // Radix picks a tab on mouse down.
    const pick = (name: string) =>
      act(async () => tab(name).dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0 })));
    await pick('Terminal');
    expect(onAdded).toHaveBeenCalledOnce();
    expect(tab('Terminal').getAttribute('aria-selected')).toBe('true');
    // Picked again, it stays picked.
    await pick('Terminal');
    expect(tab('Terminal').getAttribute('aria-selected')).toBe('true');
    expect(container.textContent).toContain(
      'claude plugin install gitranks-contribute --marketplace gitranks/contribute',
    );
    expect(container.textContent).toContain('Waiting for Claude to sign in…');
    // Back on the Claude app tab: its button again, and the wait goes on.
    await pick('Claude app');
    expect(container.querySelector('a[href^="claude://"]')?.textContent).toContain('Add to Claude app');
    expect(container.textContent).toContain('Waiting for Claude to sign in…');
  });

  it('keeps the Terminal tab picked when the claude.ai link is pressed, and waits', async () => {
    const onAdded = vi.fn();
    actions.readAgentConnected.mockResolvedValue({ ok: true, data: false });
    await act(async () => root.render(<AgentConnect embedded onboarded tokens={[]} signIn onAdded={onAdded} />));
    const terminal = [...container.querySelectorAll('[role="tab"]')].find((each) => each.textContent === 'Terminal');
    await act(async () => terminal?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0 })));
    const web = container.querySelector('a[href^="https://claude.ai/"]') as HTMLAnchorElement;
    web.addEventListener('click', (event) => event.preventDefault());
    await act(async () => web.click());
    expect(onAdded).toHaveBeenCalledOnce();
    expect(terminal?.getAttribute('aria-selected')).toBe('true');
    expect(container.textContent).toContain('Waiting for Claude to sign in…');
  });
});

describe('VS Code among the agents to pick', () => {
  const picks = () => [...container.querySelectorAll('fieldset button')].map((button) => button.textContent);
  const docsLink = () => container.querySelector('a[href="/contribute/mcp"]')?.textContent;

  it('is offered on every page, and the docs link names other agents', async () => {
    await act(async () => root.render(<AgentConnect onboarded tokens={[]} signIn />));
    expect(picks()).toEqual(['Claude', 'Codex', 'Cursor', 'Gemini', 'Antigravity', 'VS Code']);
    expect(docsLink()).toBe('Another agent? The MCP docs →');
    await act(async () => root.render(<AgentConnect embedded onboarded tokens={[]} signIn />));
    expect(picks()).toEqual(['Claude', 'Codex', 'Cursor', 'Gemini', 'Antigravity', 'VS Code']);
    expect(docsLink()).toBe('Another agent? The MCP docs →');
  });

  it("shows VS Code's own setup once picked, and names the agent that connects", async () => {
    const onConnected = vi.fn();
    actions.readAgentConnected.mockResolvedValue({ ok: true, data: true });
    await act(async () =>
      root.render(
        <AgentConnect
          embedded
          onboarded
          tokens={[]}
          signIn
          openedAt="2026-11-29T21:13:27.000Z"
          onConnected={onConnected}
        />,
      ),
    );
    const vsCode = [...container.querySelectorAll('button')].find((button) => button.textContent === 'VS Code');
    await act(async () => vsCode?.click());
    expect(container.textContent).toContain('installs the GitRanks plugin');
    // The setup by hand starts the wait, as the install button does.
    const byHand = [...container.querySelectorAll('button')].find(
      (button) => button.textContent === 'Set it up by hand',
    );
    await act(async () => byHand?.click());
    await vi.waitFor(() => expect(onConnected).toHaveBeenCalledWith('vscode'));
  });

  it('with a token, says VS Code calls once a message is sent in Agent mode, not as it starts', async () => {
    actions.readAgentConnected.mockResolvedValue({ ok: true, data: false });
    await act(async () => root.render(<AgentConnect embedded onboarded tokens={[]} signIn={false} />));
    const vsCode = [...container.querySelectorAll('button')].find((button) => button.textContent === 'VS Code');
    await act(async () => vsCode?.click());
    await act(async () => createButton()?.click());
    const added = [...container.querySelectorAll('button')].find((button) => button.textContent === "I've added it");
    await act(async () => added?.click());
    await vi.waitFor(() => expect(container.textContent).toContain('Open VS Code and send a message in Agent mode'));
    expect(container.textContent).not.toContain('it calls GitRanks as it starts');
  });
});
