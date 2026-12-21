// @vitest-environment jsdom
import { Activity, act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn(), refresh: vi.fn() }) }));
const actions = vi.hoisted(() => ({
  createMcpToken: vi.fn(),
  revokeMcpToken: vi.fn(),
  readAgentConnected: vi.fn(async () => ({ ok: true, data: false })),
}));
vi.mock('@/lib/workspace/mcp/mcp-oauth.actions', () => actions);
vi.mock('@/components/contribute-click-tracker/contribute-click-tracker', () => ({
  reportContributeConnect: vi.fn(),
}));
vi.mock('@/components/workspace/getting-in/use-onboarded-push', () => ({ useOnboardedPush: () => vi.fn() }));

const { AgentConnect } = await import('./agent-connect');

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const OPENED = '2026-11-29T21:13:27.000Z';
const READ_AGAIN = '2026-11-29T21:19:28.000Z';

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.useFakeTimers();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.clearAllMocks();
  vi.useRealTimers();
});

/** Claude's "Add to Claude": the press starts the wait (the new tab it opens is not followed here). */
const addToClaude = () => container.querySelector<HTMLAnchorElement>('a[data-install-link]');
const press = (link: HTMLAnchorElement | null) => {
  link?.addEventListener('click', (event) => event.preventDefault());
  link?.click();
};

describe('the connect page, waiting for a signed-in agent', () => {
  it('keeps the time it first opened when the page is read again, so the Allow that read it still counts', async () => {
    await act(async () => root.render(<AgentConnect onboarded tokens={[]} signIn openedAt={OPENED} />));
    await act(async () => press(addToClaude()));
    expect(actions.readAgentConnected).toHaveBeenLastCalledWith({ tokenId: null, onboarded: true, since: OPENED });

    // The workspace reads the page again (the Allow changed the account): the server renders a later time.
    await act(async () => root.render(<AgentConnect onboarded tokens={[]} signIn openedAt={READ_AGAIN} />));
    await act(async () => vi.advanceTimersByTimeAsync(3_000));
    expect(actions.readAgentConnected).toHaveBeenLastCalledWith({ tokenId: null, onboarded: true, since: OPENED });
    expect(actions.readAgentConnected).not.toHaveBeenCalledWith(expect.objectContaining({ since: READ_AGAIN }));
  });
});

describe('the connect page, once the agent has called', () => {
  // This computer's clock runs 3s ahead of the server's.
  const CLIENT_OPENED = '2026-11-29T21:13:30.000Z';
  const pick = (name: string) =>
    [...container.querySelectorAll<HTMLButtonElement>('fieldset button')].find((each) => each.textContent === name);
  const next = () => container.querySelector('[data-agent-next]');

  const connect = async () => {
    await act(async () => press(addToClaude()));
    actions.readAgentConnected.mockResolvedValueOnce({ ok: true, data: true });
    await act(async () => vi.advanceTimersByTimeAsync(3_000));
  };

  it('ends step 3 with where to go: Contribute and Learn', async () => {
    await act(async () => root.render(<AgentConnect onboarded tokens={[]} signIn openedAt={OPENED} />));
    await connect();
    expect(next()?.getAttribute('data-agent-next')).toBe('go');
    expect([...(next()?.querySelectorAll('a') ?? [])].map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
      ['Go to Contribute', '/contribute'],
      ['Go to Learn', '/learn/issues'],
    ]);
  });

  it('starts over for another agent picked, waiting for a sign-in after the pick by the server’s clock', async () => {
    vi.setSystemTime(CLIENT_OPENED);
    await act(async () => root.render(<AgentConnect onboarded tokens={[]} signIn openedAt={OPENED} />));
    await connect();
    expect(next()).not.toBeNull();

    vi.setSystemTime('2026-11-29T21:20:03.000Z');
    await act(async () => pick('Cursor')?.click());
    expect(next()).toBeNull();
    expect(pick('Cursor')?.getAttribute('aria-pressed')).toBe('true');
    expect(container.querySelector('[data-agent-sign-in="setup"]')).not.toBeNull();

    // Claude's sign-in, before the pick, does not count for Cursor.
    await act(async () => press(addToClaude()));
    expect(actions.readAgentConnected).toHaveBeenLastCalledWith({
      tokenId: null,
      onboarded: true,
      since: '2026-11-29T21:20:00.000Z',
    });
  });

  it('starts over when the router shows the page again, as "Connect another agent" in Settings does', async () => {
    const page = (mode: 'visible' | 'hidden') => (
      <Activity mode={mode}>
        <AgentConnect onboarded tokens={[]} signIn openedAt={OPENED} />
      </Activity>
    );
    await act(async () => root.render(page('visible')));
    await act(async () => pick('Cursor')?.click());
    await connect();
    expect(next()).not.toBeNull();

    await act(async () => root.render(page('hidden')));
    await act(async () => root.render(page('visible')));
    expect(next()).toBeNull();
    expect(pick('Claude')?.getAttribute('aria-pressed')).toBe('true');
    expect(container.querySelector('[data-agent-sign-in="setup"]')).not.toBeNull();
  });

  it('without the onboarded stamp before (a learner), waits for the next agent itself, not the stamp the first set', async () => {
    await act(async () =>
      root.render(<AgentConnect onboarded={false} finishSetup tokens={[]} signIn openedAt={OPENED} />),
    );
    await connect();
    expect(next()?.getAttribute('data-agent-next')).toBe('finish-setup');

    await act(async () => pick('Cursor')?.click());
    await act(async () => press(addToClaude()));
    expect(actions.readAgentConnected).toHaveBeenLastCalledWith(
      expect.objectContaining({ tokenId: null, onboarded: true }),
    );
  });

  it('puts focus on step 2 once it starts over for the agent picked', async () => {
    await act(async () => root.render(<AgentConnect onboarded tokens={[]} signIn openedAt={OPENED} />));
    await connect();
    await act(async () => pick('Cursor')?.click());
    expect(document.activeElement?.textContent).toBe('2 · Add GitRanks to Cursor');
  });

  it('stays as it was when shown again before any agent called, a token made on it included', async () => {
    actions.createMcpToken.mockResolvedValueOnce({
      ok: true,
      data: { token: 'gr_shownonce', mcpToken: { id: 'T_1' } },
    });
    const page = (mode: 'visible' | 'hidden') => (
      <Activity mode={mode}>
        <AgentConnect onboarded tokens={[]} openedAt={OPENED} />
      </Activity>
    );
    await act(async () => root.render(page('visible')));
    const make = [...container.querySelectorAll('button')].find((each) => /token/i.test(each.textContent ?? ''));
    await act(async () => make?.click());
    expect(container.textContent).toContain('gr_shownonce');

    await act(async () => root.render(page('hidden')));
    await act(async () => root.render(page('visible')));
    expect(container.textContent).toContain('gr_shownonce');
  });

  it('leaves focus where the user put it while a token is still being replaced', async () => {
    const button = (name: string | RegExp) =>
      [...container.querySelectorAll('button')].find((each) => each.textContent?.match(name)) as HTMLButtonElement;
    actions.createMcpToken.mockResolvedValueOnce({
      ok: true,
      data: { token: 'gr_shownonce', mcpToken: { id: 'T_1' } },
    });
    await act(async () => root.render(<AgentConnect onboarded tokens={[]} openedAt={OPENED} />));
    await act(async () => button('Create a GitRanks token').click());
    let refuse = (_: unknown) => {};
    actions.revokeMcpToken.mockReturnValueOnce(new Promise((resolve) => (refuse = resolve)));
    await act(async () => button(/Make a new one/).click());
    await act(async () => button("I've added it").click());
    expect(document.activeElement?.textContent).toBe('3 · Say hello from your agent');

    const cursor = button('Cursor');
    cursor.focus();
    await act(async () => cursor.click());
    expect(document.activeElement).toBe(cursor);
    await act(async () => refuse({ ok: false, error: 'INVALID' }));
    expect(container.querySelector('[data-agent-error]')).not.toBeNull();
    expect(document.activeElement).toBe(cursor);
  });

  it('keeps where it stands inside another page, which holds the steps', async () => {
    const page = (mode: 'visible' | 'hidden') => (
      <Activity mode={mode}>
        <AgentConnect onboarded tokens={[]} signIn openedAt={OPENED} embedded />
      </Activity>
    );
    await act(async () => root.render(page('visible')));
    await act(async () => pick('Cursor')?.click());
    await act(async () => root.render(page('hidden')));
    await act(async () => root.render(page('visible')));
    expect(pick('Cursor')?.getAttribute('aria-pressed')).toBe('true');
  });
});
