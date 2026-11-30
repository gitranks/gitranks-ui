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
vi.mock('@/lib/workspace/actions', () => actions);
vi.mock('@/components/contribute-click-tracker/contribute-click-tracker', () => ({
  reportContributeConnect: vi.fn(),
}));
vi.mock('@/components/workspace/use-onboarded-push', () => ({ useOnboardedPush: () => vi.fn() }));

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
