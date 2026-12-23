// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const router = vi.hoisted(() => ({ refresh: vi.fn(), push: vi.fn() }));
const takeBackContributeProof = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ useRouter: () => router, usePathname: () => '/my/pull-requests/acme/widgets/42' }));
vi.mock('@/lib/workspace/pull-request/proof.actions', () => ({ takeBackContributeProof }));
vi.mock('@/lib/workspace/pull-request/replies.actions', () => ({}));
vi.mock('@/lib/workspace/pull-request/attempts.actions', () => ({}));
vi.mock('@/lib/workspace/settings/key-settings.actions', () => ({}));

const { ProofTakeBack } = await import('./proof-actions');

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let container: HTMLDivElement;
let root: Root;
beforeEach(async () => {
  router.refresh.mockReset();
  takeBackContributeProof.mockReset();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  await act(async () => root.render(<ProofTakeBack id="PF_1" />));
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const button = () => container.querySelector('button') as HTMLButtonElement;
const press = () => act(async () => button().click());

describe('Take it back', () => {
  it('frees the proof and reads the page again, the button waiting in its place', async () => {
    takeBackContributeProof.mockResolvedValue({ ok: true, data: { id: 'PF_1', state: 'WAITING' } });
    await press();
    expect(takeBackContributeProof).toHaveBeenCalledWith('PF_1');
    expect(router.refresh).toHaveBeenCalled();
    expect(button().disabled).toBe(true);
    expect(button().textContent).toBe('Taking it back…');
  });

  it('says a refusal under the button, which can be pressed again', async () => {
    takeBackContributeProof.mockResolvedValue({ ok: false, error: 'FAILED' });
    await press();
    expect(container.querySelector('[role="alert"]')?.textContent).toBeTruthy();
    expect(router.refresh).not.toHaveBeenCalled();
    expect(button().disabled).toBe(false);
  });
});
