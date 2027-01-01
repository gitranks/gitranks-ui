// @vitest-environment jsdom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { McpClient } from '@/lib/workspace/mcp/clients';

const { replace } = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace, push: vi.fn(), refresh: vi.fn() }) }));
const actions = vi.hoisted(() => ({ readStartPageIssue: vi.fn(), readStartPageAttempt: vi.fn() }));
vi.mock('@/lib/workspace/start/start-page.actions', () => actions);
const settings = vi.hoisted(() => ({ saveContributeSettings: vi.fn() }));
vi.mock('@/lib/workspace/settings/key-settings.actions', () => settings);
const tracker = vi.hoisted(() => ({ reportLearnEvent: vi.fn(), reportContributeConnect: vi.fn() }));
vi.mock('@/lib/workspace/click-report', () => tracker);
// Step 1's connect steps, as a button that says the agent has called.
vi.mock('@/components/workspace/agent/agent-connect', () => ({
  AgentConnect: ({
    onConnected,
    embedded,
    connectSource,
  }: {
    onConnected: (client: McpClient) => void;
    embedded?: boolean;
    connectSource: string;
  }) => (
    <button
      type="button"
      data-fake-connect={`${embedded ? 'embedded' : 'page'}:${connectSource}`}
      onClick={() => onConnected('codex')}
    >
      Agent called
    </button>
  ),
}));

const { StartPageBody } = await import('./start-page-body');
const { clearChangesWake, emitContributeChanges, fastChangesHeld, setChangesWake } = await import(
  '@/lib/workspace/shell/changes-bus'
);
const { START_FALLBACK_ASK_MS, START_WAIT_FOR_MS } = await import('@/lib/workspace/start/start-watch');
const { fixAttemptOf, lessonAttempt, START_REF, startPageViewOf, startViewOf, startViews } = await import(
  '@/lib/workspace/start/__fixtures__/start-page'
);

import type { StartPageView } from '@/lib/workspace/start/start-page.types';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;
/** The workspace's poll, as the tabs run it: present unless a test takes it away. */
const pollReadNow = () => {};

beforeEach(() => {
  vi.useFakeTimers();
  Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  actions.readStartPageAttempt.mockResolvedValue({ ok: true, data: null });
  actions.readStartPageIssue.mockResolvedValue({ ok: true, data: startViews.open });
  setChangesWake(pollReadNow);
});

afterEach(() => {
  clearChangesWake(pollReadNow);
  act(() => root.unmount());
  container.remove();
  vi.useRealTimers();
  vi.clearAllMocks();
});

const render = (node: ReactNode) => act(async () => root.render(node));
const mount = (
  view: StartPageView | null = startPageViewOf(),
  extra: { locked?: boolean; onLeave?: () => void } = {},
) =>
  render(
    <StartPageBody
      issueRef={START_REF}
      view={view}
      backHref="/contribute#issues"
      backLabel="Issues for you"
      frame="tabs"
      {...extra}
    />,
  );
const stage = () => container.querySelector('[data-start-page]')?.getAttribute('data-start-page');
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
/** One poll that names what moved. */
const poll = (...areas: Parameters<typeof emitContributeChanges>[0]) =>
  act(async () => {
    emitContributeChanges(areas);
    await vi.advanceTimersByTimeAsync(0);
  });
const click = async (selector: string) => {
  const button = container.querySelector<HTMLButtonElement>(selector);
  if (!button) throw new Error(`No ${selector}`);
  await act(async () => button.click());
};
const button = (label: string) =>
  [...container.querySelectorAll('button')].find((each) => each.textContent?.trim() === label) ?? null;
const press = async (label: string) => {
  const found = button(label);
  if (!found) throw new Error(`No ${label}`);
  await act(async () => found.click());
};

describe('the Start page, waiting for the agent', () => {
  it('counts the page shown once, holds the poll fast while it waits, and asks on each change of attempts', async () => {
    await mount();
    expect(tracker.reportLearnEvent).toHaveBeenCalledTimes(1);
    expect(tracker.reportLearnEvent).toHaveBeenCalledWith({
      kind: 'learn_view',
      event: 'contribute_start_view',
      source: 'contribute_start',
    });
    expect(stage()).toBe('waiting');
    expect(fastChangesHeld()).toBe(true);
    // No timer of its own.
    await wait(60_000);
    expect(actions.readStartPageAttempt).not.toHaveBeenCalled();
    await poll('FEED', 'SETTINGS');
    expect(actions.readStartPageAttempt).not.toHaveBeenCalled();
    await poll('ATTEMPTS');
    expect(actions.readStartPageAttempt).toHaveBeenCalledWith(START_REF.repo, START_REF.issue);
    expect(actions.readStartPageAttempt).toHaveBeenCalledTimes(1);
  });

  it('asks once when the page is shown again', async () => {
    await mount();
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
    await act(async () => document.dispatchEvent(new Event('visibilitychange')));
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
    await act(async () => document.dispatchEvent(new Event('visibilitychange')));
    expect(actions.readStartPageAttempt).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['a fix', fixAttemptOf('RUNNING')],
    ['a lesson begun before', lessonAttempt],
  ] as const)('opens the pull request’s page of %s once the agent took the issue, once', async (_name, attempt) => {
    actions.readStartPageAttempt.mockResolvedValue({ ok: true, data: attempt });
    await mount();
    await poll('ATTEMPTS');
    expect(replace).toHaveBeenCalledWith('/my/pull-requests/driftwood-js/driftwood/934');
    expect(tracker.reportLearnEvent).toHaveBeenCalledWith({
      kind: 'learn_view',
      event: 'contribute_start_claimed',
      source: 'contribute_start',
    });
    await poll('ATTEMPTS');
    expect(replace).toHaveBeenCalledTimes(1);
  });

  it('tells the page it leaves once, as it moves on to the pull request’s page (a flow forgets its step)', async () => {
    const onLeave = vi.fn();
    actions.readStartPageAttempt.mockResolvedValue({ ok: true, data: lessonAttempt });
    await mount(startPageViewOf(), { onLeave });
    await poll('ATTEMPTS');
    await poll('ATTEMPTS');
    expect(onLeave).toHaveBeenCalledOnce();
    expect(replace).toHaveBeenCalledOnce();
  });

  it('every place taken: Allow saves one more place at once, asks the issue again, and keeps the notice', async () => {
    const places = {
      holders: [{ id: 'A_7', repo: 'acme/widgets', number: 7, agent: 'HOSTED' as const, agentName: null }],
      limit: 1,
      most: 3,
    };
    const full = startViewOf({ refusal: 'LIMIT_REACHED', limit: 'attempts_at_a_time', places });
    settings.saveContributeSettings.mockResolvedValue({ ok: true, data: { attemptsAtATime: 2 } });
    await mount(startPageViewOf({ issue: full }));
    const allow = [...container.querySelectorAll('button')].find(
      (button) => button.textContent === 'Allow 2 at a time',
    );
    expect(allow).toBeDefined();
    await act(async () => allow?.click());
    expect(settings.saveContributeSettings).toHaveBeenCalledWith({ attemptsAtATime: 2 });
    expect(actions.readStartPageIssue).toHaveBeenCalledWith(START_REF.repo, START_REF.issue);
    // The issue read again has room: the steps open, the notice stays with its button off and the status under it.
    expect(container.querySelector('[data-places-saved]')).not.toBeNull();
    expect(container.textContent).toContain('Saved: 2 at a time. You can change it in Settings.');
    expect(stage()).toBe('waiting');
  });

  it('a save that does not go through: says so under the buttons, and the button stays on', async () => {
    const places = {
      holders: [{ id: 'A_7', repo: 'acme/widgets', number: 7, agent: 'HOSTED' as const, agentName: null }],
      limit: 1,
      most: 3,
    };
    const full = startViewOf({ refusal: 'LIMIT_REACHED', limit: 'attempts_at_a_time', places });
    settings.saveContributeSettings.mockResolvedValue({ ok: false, error: 'FAILED' });
    await mount(startPageViewOf({ issue: full }));
    const allow = () => [...container.querySelectorAll('button')].find((b) => b.textContent === 'Allow 2 at a time');
    await act(async () => allow()?.click());
    expect(container.textContent).toContain(
      'Something went wrong. Try again in a minute. You can change it in Settings.',
    );
    expect(allow()?.disabled).toBe(false);
    expect(actions.readStartPageIssue).not.toHaveBeenCalled();
  });

  it('saved, but the read after it does not go through: the button stays off and Check again reads it', async () => {
    const places = {
      holders: [{ id: 'A_7', repo: 'acme/widgets', number: 7, agent: 'HOSTED' as const, agentName: null }],
      limit: 1,
      most: 3,
    };
    const full = startViewOf({ refusal: 'LIMIT_REACHED', limit: 'attempts_at_a_time', places });
    settings.saveContributeSettings.mockResolvedValue({ ok: true, data: { attemptsAtATime: 2 } });
    actions.readStartPageIssue.mockResolvedValueOnce({ ok: false, error: 'FAILED' });
    await mount(startPageViewOf({ issue: full }));
    const button = (label: string) => [...container.querySelectorAll('button')].find((b) => b.textContent === label);
    await act(async () => button('Allow 2 at a time')?.click());
    expect(button('Allow 2 at a time')?.getAttribute('aria-disabled')).toBe('true');
    expect(container.textContent).toContain('Saved: 2 at a time.');
    await act(async () => button('Check again')?.click());
    expect(actions.readStartPageIssue).toHaveBeenCalledTimes(2);
    expect(stage()).toBe('waiting');
    expect(container.textContent).toContain('A place is free now: this one can start.');
  });

  it('waits for nothing before the agent has called; its first call asks the issue again', async () => {
    await mount(startPageViewOf({ connection: null }));
    expect(stage()).toBe('connect');
    expect(fastChangesHeld()).toBe(false);
    expect(container.querySelector('[data-fake-connect="embedded:contribute_start"]')).not.toBeNull();
    await poll('ATTEMPTS');
    expect(actions.readStartPageAttempt).not.toHaveBeenCalled();

    await click('[data-fake-connect]');
    expect(actions.readStartPageIssue).toHaveBeenCalledWith(START_REF.repo, START_REF.issue);
    expect(stage()).toBe('waiting');
    expect(container.textContent).toContain('Codex is connected. Its last call was a moment ago.');
    expect(container.textContent).toContain('2 · Paste this in Codex');
  });

  it('opens the pull request’s page when the second ask names an attempt of theirs', async () => {
    actions.readStartPageIssue.mockResolvedValueOnce({ ok: true, data: startViews.yoursLesson });
    await mount(startPageViewOf({ connection: null }));
    await click('[data-fake-connect]');
    expect(actions.readStartPageIssue).toHaveBeenCalledWith(START_REF.repo, START_REF.issue);
    expect(replace).toHaveBeenCalledWith('/my/pull-requests/driftwood-js/driftwood/934');
  });

  it('shows a refusal the second ask answers, and waits for nothing', async () => {
    actions.readStartPageIssue.mockResolvedValueOnce({ ok: true, data: startViews.taken });
    await mount(startPageViewOf({ connection: null }));
    await click('[data-fake-connect]');
    expect(stage()).toBe('refused');
    expect(container.textContent).toContain("Someone else's agent took this issue.");
    expect(fastChangesHeld()).toBe(false);
    await poll('ATTEMPTS');
    expect(actions.readStartPageAttempt).not.toHaveBeenCalled();
  });

  it('after 30 minutes shown says so and lets the poll slow down; Check again asks the issue and waits anew', async () => {
    await mount();
    await wait(START_WAIT_FOR_MS);
    expect(stage()).toBe('timeout');
    expect(container.textContent).toContain(
      'Nothing from your agent yet. Check that it is connected, or paste the prompt again.',
    );
    expect(fastChangesHeld()).toBe(false);
    await poll('ATTEMPTS');
    expect(actions.readStartPageAttempt).not.toHaveBeenCalled();

    await press('Check again');
    expect(actions.readStartPageIssue).toHaveBeenCalledWith(START_REF.repo, START_REF.issue);
    expect(stage()).toBe('waiting');
    expect(fastChangesHeld()).toBe(true);
    await poll('ATTEMPTS');
    expect(actions.readStartPageAttempt).toHaveBeenCalledTimes(1);
    // A new 30 minutes.
    await wait(START_WAIT_FOR_MS - 1);
    expect(stage()).toBe('waiting');
    await wait(1);
    expect(stage()).toBe('timeout');
  });

  it('keeps the page when Check again fails, and waits anew', async () => {
    await mount();
    await wait(START_WAIT_FOR_MS);
    actions.readStartPageIssue.mockRejectedValueOnce(new Error('offline'));
    await press('Check again');
    expect(stage()).toBe('waiting');
    expect(container.textContent).toContain('Fix this issue');
  });

  it('asks every 10 seconds by itself in a tab where no poll runs, within the same 30 minutes', async () => {
    clearChangesWake(pollReadNow);
    actions.readStartPageAttempt.mockResolvedValueOnce({ ok: true, data: null });
    actions.readStartPageAttempt.mockResolvedValue({ ok: true, data: fixAttemptOf('RUNNING') });
    await mount();
    await wait(START_FALLBACK_ASK_MS - 1);
    expect(actions.readStartPageAttempt).not.toHaveBeenCalled();
    await wait(1);
    expect(actions.readStartPageAttempt).toHaveBeenCalledTimes(1);
    expect(replace).not.toHaveBeenCalled();
    await wait(START_FALLBACK_ASK_MS);
    expect(replace).toHaveBeenCalledWith('/my/pull-requests/driftwood-js/driftwood/934');
  });

  it('asks nothing by itself while the poll runs, and nothing after the 30 minutes without one', async () => {
    await mount();
    await wait(START_FALLBACK_ASK_MS * 3);
    expect(actions.readStartPageAttempt).not.toHaveBeenCalled();

    act(() => root.unmount());
    root = createRoot(container);
    clearChangesWake(pollReadNow);
    await mount();
    await wait(START_WAIT_FOR_MS);
    expect(stage()).toBe('timeout');
    const asked = actions.readStartPageAttempt.mock.calls.length;
    await wait(START_FALLBACK_ASK_MS * 3);
    expect(actions.readStartPageAttempt).toHaveBeenCalledTimes(asked);
  });

  it.each([
    ['attempts at a time', startViews.limitAttempts],
    ['open pull requests', startViews.limitPrs],
  ] as const)(
    'asks the issue again on each change of attempts under a limit on %s, and the steps come back',
    async (_name, refused) => {
      actions.readStartPageIssue.mockResolvedValueOnce({ ok: true, data: refused });
      actions.readStartPageIssue.mockResolvedValueOnce({ ok: true, data: startViews.open });
      await mount(startPageViewOf({ issue: refused }));
      expect(stage()).toBe('refused');
      await poll('FEED');
      expect(actions.readStartPageIssue).not.toHaveBeenCalled();
      await poll('ATTEMPTS');
      expect(actions.readStartPageIssue).toHaveBeenCalledTimes(1);
      expect(stage()).toBe('refused');
      await poll('ATTEMPTS');
      expect(actions.readStartPageIssue).toHaveBeenCalledTimes(2);
      expect(stage()).toBe('waiting');
    },
  );

  it('does not ask the issue again under a refusal no attempt of the viewer clears', async () => {
    await mount(startPageViewOf({ issue: startViews.taken }));
    await poll('ATTEMPTS');
    expect(actions.readStartPageIssue).not.toHaveBeenCalled();
  });

  it('lets the poll go once the page is gone', async () => {
    await mount();
    expect(fastChangesHeld()).toBe(true);
    act(() => root.unmount());
    root = createRoot(container);
    expect(fastChangesHeld()).toBe(false);
    await poll('ATTEMPTS');
    expect(actions.readStartPageAttempt).not.toHaveBeenCalled();
  });
});

describe('the Start page with nothing read, or locked', () => {
  it.each([
    ['no read', null, false],
    ['locked', startPageViewOf({ connection: null }), true],
  ] as const)('%s: draws the page and asks nothing', async (_name, view, locked) => {
    await mount(view, { locked });
    expect(container.textContent).toContain('Fix this issue');
    expect(tracker.reportLearnEvent).not.toHaveBeenCalled();
    expect(fastChangesHeld()).toBe(false);
    expect(container.querySelector('[data-fake-connect]')).toBeNull();
    await poll('ATTEMPTS');
    await wait(START_WAIT_FOR_MS * 2);
    expect(actions.readStartPageAttempt).not.toHaveBeenCalled();
    expect(actions.readStartPageIssue).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
  });
});
