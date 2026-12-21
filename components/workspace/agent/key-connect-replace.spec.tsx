// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const router = vi.hoisted(() => ({ replace: vi.fn(), push: vi.fn(), refresh: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => router }));
const actions = vi.hoisted(() => ({ connectClaudeKey: vi.fn() }));
vi.mock('@/lib/workspace/settings/key-settings.actions', () => actions);
vi.mock('@/components/contribute-click-tracker/contribute-click-tracker', () => ({
  reportContributeConnect: vi.fn(),
}));

const { KeyConnect } = await import('./key-connect');
const { STORED_RESULTS } = await import('./connect-result');

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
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

/** Ticks the box, pastes a key and sends the form. */
async function connect() {
  await act(async () => container.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click());
  await act(async () => type(container.querySelector('input[type="password"]') as HTMLInputElement, 'sk-ant-new'));
  await act(async () => container.querySelector('form')?.requestSubmit());
}

const answer = (result: string) => ({
  ok: true,
  data: { result, retryAfterSec: null, credential: { last4: 'QAA0', workspaceId: null, ready: true } },
});

describe('replacing a connected key', () => {
  it.each(['CONNECTED', 'EXHAUSTED', 'LIMIT_REACHED'])(
    "goes back to the key on the Agent tab's key page once the new one is saved (%s)",
    async (result) => {
      expect(STORED_RESULTS.has(result as never)).toBe(true);
      actions.connectClaudeKey.mockResolvedValue(answer(result));
      await act(async () => root.render(<KeyConnect guessDay={14} replacing inWorkspace />));
      await connect();
      expect(actions.connectClaudeKey).toHaveBeenCalledWith(expect.objectContaining({ key: 'sk-ant-new' }));
      expect(router.replace).toHaveBeenCalledWith('/my/agent/key?saved=1');
      expect(router.refresh).not.toHaveBeenCalled();
    },
  );

  it("stays in Contribute's flow, saying the check under the button", async () => {
    actions.connectClaudeKey.mockResolvedValue(answer('CONNECTED'));
    await act(async () => root.render(<KeyConnect guessDay={14} replacing />));
    await connect();
    expect(router.replace).not.toHaveBeenCalled();
    expect(router.refresh).toHaveBeenCalledTimes(1);
    expect(container.querySelector('[data-result="CONNECTED"]')).not.toBeNull();
  });

  it('keeps the form and says why when the key is refused', async () => {
    actions.connectClaudeKey.mockResolvedValue(answer('INVALID'));
    await act(async () => root.render(<KeyConnect guessDay={14} replacing inWorkspace />));
    await connect();
    expect(router.replace).not.toHaveBeenCalled();
    expect(container.querySelector<HTMLInputElement>('input[type="password"]')?.value).toBe('sk-ant-new');
    expect(container.querySelector('[data-result="INVALID"]')).not.toBeNull();
  });
});
