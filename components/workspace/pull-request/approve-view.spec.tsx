// @vitest-environment jsdom
import type { Route } from 'next';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { prApprovals, prFlaggedLockfile, prFlaggedPatch } from '@/lib/workspace/__fixtures__/pull-request';

const { setLeftOut } = vi.hoisted(() => ({ setLeftOut: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }) }));
vi.mock('@/components/workspace/setup/use-grant-github', () => ({
  useGrantGithub: () => ({ grant: vi.fn(), pending: false }),
}));
vi.mock('@/lib/workspace/pull-request/attempts.actions', () => ({ sendBackToAgent: vi.fn() }));
vi.mock('@/lib/workspace/pull-request/pull-request.actions', () => ({
  sendPullRequestAction: vi.fn(),
  setAttemptFileLeftOutAction: setLeftOut,
}));

const { ApproveView } = await import('./approve-view');

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  setLeftOut.mockReset();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const view = () =>
  act(async () =>
    root.render(
      <ApproveView
        refInput={{ owner: 'harbor-kit', repo: 'relay', issue: 431, attempt: 'att_1' }}
        attemptId="att_1"
        page={'/my/pull-requests' as Route}
        approvePath={'/my/pull-requests/approve' as Route}
        resume={null}
        sendBack={false}
        made="CONTRIBUTE"
        repo="harbor-kit/relay"
        issueNumber={431}
        issueTitle="The retry list grows"
        approval={prApprovals.contribute}
        patch={prFlaggedPatch}
        flagged={prFlaggedLockfile}
      />,
    ),
  );
const button = (label: string) =>
  [...container.querySelectorAll<HTMLButtonElement>('button')].find((each) =>
    each.textContent?.trim().startsWith(label),
  ) ?? null;
const press = (element: HTMLElement | null) =>
  act(async () => {
    if (!element) throw new Error('No control');
    element.click();
  });

describe('leaving a file out on Approve', () => {
  it('shows what the API answers', async () => {
    setLeftOut.mockResolvedValue({ ok: true, data: ['package-lock.json'] });
    await view();
    await press(button('Leave it out of the pull request'));
    expect(setLeftOut).toHaveBeenCalledWith('att_1', 'package-lock.json', true);
    expect(button('Put it back')).not.toBeNull();
    expect(container.textContent).toContain('You left out package-lock.json.');
  });

  it('says why under the row when it is refused, and keeps the file in', async () => {
    setLeftOut.mockResolvedValue({ ok: false, error: 'INVALID', message: 'every file would be left out' });
    await view();
    await press(button('Leave it out of the pull request'));
    expect(container.querySelector('[data-flagged-file] [role="alert"]')).not.toBeNull();
    expect(button('Leave it out of the pull request')?.getAttribute('aria-disabled')).toBeNull();
  });

  it('frees the rows and the send after a call that throws', async () => {
    setLeftOut.mockRejectedValue(new Error('network'));
    await view();
    await press(button('Leave it out of the pull request'));
    expect(container.querySelector('[data-flagged-file] [role="alert"]')).not.toBeNull();
    expect(button('Leave it out of the pull request')?.getAttribute('aria-disabled')).toBeNull();
    expect(button('Send the pull request')?.hasAttribute('disabled')).toBe(false);
  });
});
