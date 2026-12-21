// @vitest-environment jsdom
import type { ReactNode } from 'react';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const router = vi.hoisted(() => ({ refresh: vi.fn() }));
const learnActions = vi.hoisted(() => ({ removeLesson: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('@/lib/learn/actions', () => learnActions);

const { WalkthroughTakeDown } = await import('./walkthrough-take-down');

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
  document.body.innerHTML = '';
});

const draw = (node: ReactNode) => act(async () => root.render(node));
const button = (label: string) =>
  [...document.querySelectorAll<HTMLButtonElement>('button')].find((each) =>
    each.textContent?.trim().startsWith(label),
  ) ?? null;
const press = (element: HTMLElement | null) =>
  act(async () => {
    if (!element) throw new Error('No control');
    element.click();
  });
const dialog = () => document.querySelector<HTMLElement>('[role="alertdialog"]');

describe('taking a walkthrough down', () => {
  it('asks first, then takes it down for good', async () => {
    learnActions.removeLesson.mockResolvedValue({ ok: true, data: true });
    await draw(<WalkthroughTakeDown slug="retry-list-1x" />);
    await press(button('Take the walkthrough down'));
    expect(learnActions.removeLesson).not.toHaveBeenCalled();
    expect(dialog()?.textContent).toContain('Take this walkthrough down?');
    await press(
      [...(dialog()?.querySelectorAll('button') ?? [])].find((each) => each.textContent === 'Take it down') ?? null,
    );
    expect(learnActions.removeLesson).toHaveBeenCalledWith('retry-list-1x');
    expect(router.refresh).toHaveBeenCalled();
  });
});
