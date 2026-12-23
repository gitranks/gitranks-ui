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
const { ProofStatusCard } = await import('./proof-status-card');
const { NOW } = await import('@/lib/workspace/__fixtures__/contribute-views');
const { nextForProof, proofSession } = await import('@/lib/workspace/__fixtures__/needs-you');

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

  it('gives the focus to the next card, unless the person took it elsewhere', async () => {
    takeBackContributeProof.mockResolvedValue({ ok: true, data: { id: 'PF_1', state: 'WAITING' } });
    const draw = (step: 'held' | 'free') =>
      act(async () =>
        root.render(
          <>
            <a href="/elsewhere">Elsewhere</a>
            <section id="proof">
              <h2 tabIndex={-1}>{step}</h2>
              {step === 'held' ? <ProofTakeBack id="PF_1" /> : null}
            </section>
          </>,
        ),
      );
    await draw('held');
    button().focus();
    await press();
    await draw('free');
    expect(document.activeElement?.textContent).toBe('free');

    await draw('held');
    button().focus();
    await press();
    container.querySelector('a')?.focus();
    await draw('free');
    expect(document.activeElement?.textContent).toBe('Elsewhere');

    // Drawn away without a press: the focus is not moved.
    (document.activeElement as HTMLElement).blur();
    await draw('held');
    await draw('free');
    expect(document.activeElement).toBe(document.body);
  });

  it('can be pressed again when an agent holds the same proof anew', async () => {
    takeBackContributeProof.mockResolvedValue({ ok: true, data: { id: 'PF_1', state: 'WAITING' } });
    const draw = (stateAt: string) => {
      const session = proofSession({ stateAt });
      const status = { stage: 'working' as const, session, bot: null, reply: false, answers: true };
      return act(async () => root.render(<ProofStatusCard status={status} first={nextForProof.working} now={NOW} />));
    };
    await draw('2026-10-28T11:50:00.000Z');
    await press();
    expect(button().disabled).toBe(true);
    await draw('2026-10-28T11:58:00.000Z');
    expect(button().disabled).toBe(false);
    expect(button().textContent).toBe('Take it back');
  });

  it('says a refusal under the button, which can be pressed again', async () => {
    takeBackContributeProof.mockResolvedValue({ ok: false, error: 'FAILED' });
    await press();
    expect(container.querySelector('[role="alert"]')?.textContent).toBeTruthy();
    expect(router.refresh).not.toHaveBeenCalled();
    expect(button().disabled).toBe(false);
  });
});
