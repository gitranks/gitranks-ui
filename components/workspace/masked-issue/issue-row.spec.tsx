// @vitest-environment jsdom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { push } = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push, replace: vi.fn(), refresh: vi.fn() }) }));
const issues = vi.hoisted(() => ({ startIssue: vi.fn(), skipIssue: vi.fn() }));
vi.mock('@/lib/workspace/issue/issue-actions', () => issues);
const pageActions = vi.hoisted(() => ({ readStartPageAttempt: vi.fn() }));
vi.mock('@/lib/workspace/start/start-page.actions', () => pageActions);
const masked = vi.hoisted(() => ({ viewIssue: vi.fn(), skipIssueOut: vi.fn() }));
vi.mock('@/lib/workspace/issue/masked-issue.actions', () => masked);

const { IssueRow } = await import('./issue-row');
const { IssueStartsProvider } = await import('@/components/workspace/start/start-control');
const { issue } = await import('@/lib/workspace/__fixtures__/contribute-overview');
const { issueRowOfContribute } = await import('@/lib/workspace/issue/issue-row');
const { maskedIssue } = await import('@/lib/workspace/__fixtures__/masked-issue');

import type { IssueRowProps } from './issue-row';
import type { IssueStart } from '@/lib/workspace/start/start-refusals';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  issues.startIssue.mockReset();
  issues.skipIssue.mockReset();
  masked.viewIssue.mockReset();
  masked.skipIssueOut.mockReset();
  pageActions.readStartPageAttempt.mockReset();
  push.mockReset();
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  window.localStorage.clear();
});

const answer = (patch: Partial<IssueStart>): IssueStart => ({
  attempt: null,
  places: null,
  started: false,
  refusal: null,
  value: null,
  holder: null,
  until: null,
  ...patch,
});
const ROW_A = issueRowOfContribute(issue());
const ROW_B = issueRowOfContribute(issue({ issueId: 'I_2', number: 930, nameWithOwner: 'tidewave/tide' }));
const HOSTED = { hosted: true, own: false };

const render = (node: ReactNode) => act(async () => root.render(<IssueStartsProvider>{node}</IssueStartsProvider>));
/** A row without the "⋯" (the flow's first issue): it keeps its own Start button. */
const row = (props: Partial<IssueRowProps> = {}, which = ROW_A) => (
  <IssueRow key={which.issueId} issue={which} side="contribute" agents={HOSTED} menu={false} {...props} />
);
/** A Contribute list's row, with the "⋯". */
const menuRow = (props: Partial<IssueRowProps> = {}, which = ROW_A) => (
  <IssueRow key={which.issueId} issue={which} side="contribute" agents={HOSTED} {...props} />
);
/** A row the list sends with its page's id: named, with an issue page all the same. */
const WITH_MASK = issueRowOfContribute(issue({ maskId: 'q7k2m9xa' }));
const openMenu = () =>
  act(async () => {
    container
      .querySelector('[data-row-menu]')
      ?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerType: 'mouse' }));
  });
const items = () => [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')];
const item = (text: string) => items().find((each) => each.textContent === text) ?? null;
const openSkip = async () => {
  await openMenu();
  await press(item('Skip'));
};
const startOf = (issueId: string) =>
  container.querySelector<HTMLButtonElement>(`[data-issue="${issueId}"] [data-start-control]`);
const press = (button: HTMLElement | null) =>
  act(async () => {
    if (!button) throw new Error('No button');
    button.click();
  });
/** A promise the test settles. */
function later<T>() {
  let settle!: (value: T) => void;
  const promise = new Promise<T>((resolve) => {
    settle = resolve;
  });
  return { promise, settle };
}

describe("an issue row's hosted Start", () => {
  it('sends one start at a time: a second press sends nothing, the other rows are off until it is answered', async () => {
    const sent = later<{ ok: true; data: IssueStart }>();
    issues.startIssue.mockReturnValueOnce(sent.promise);
    await render(
      <>
        {row()}
        {row({}, ROW_B)}
      </>,
    );
    const start = startOf('I_1');
    start?.focus();
    await press(start);
    await press(startOf('I_1'));
    expect(issues.startIssue).toHaveBeenCalledTimes(1);
    expect(startOf('I_1')?.textContent).toContain('Starting…');
    // It keeps the focus: off for a second press, not disabled.
    expect(startOf('I_1')?.getAttribute('aria-disabled')).toBe('true');
    expect(document.activeElement).toBe(startOf('I_1'));
    expect(startOf('I_2')?.disabled).toBe(true);

    await act(async () => sent.settle({ ok: true, data: answer({ refusal: 'TRY_LATER' }) }));
    expect(startOf('I_2')?.disabled).toBe(false);
  });

  it("opens the run's pull request page", async () => {
    issues.startIssue.mockResolvedValueOnce({
      ok: true,
      data: answer({ started: true, attempt: { id: 'A_1', repo: 'quill-rs/quill', number: 1204, state: 'CLAIMING' } }),
    });
    await render(row());
    await press(startOf('I_1'));
    expect(push).toHaveBeenCalledWith('/my/pull-requests/quill-rs/quill/1204');
  });

  it('after a failed call reads the attempt once and opens a run it finds', async () => {
    issues.startIssue.mockRejectedValueOnce(new Error('timed out'));
    pageActions.readStartPageAttempt.mockResolvedValueOnce({
      ok: true,
      data: { id: 'A_9', mode: 'FIX', state: 'CLAIMING' },
    });
    await render(row());
    await press(startOf('I_1'));
    expect(pageActions.readStartPageAttempt).toHaveBeenCalledWith('quill-rs/quill', 1204);
    expect(push).toHaveBeenCalledWith('/my/pull-requests/quill-rs/quill/1204');
  });

  it('starts from the menu of two ways too', async () => {
    issues.startIssue.mockResolvedValueOnce({ ok: true, data: answer({ refusal: 'DAILY_LIMIT' }) });
    await render(row({ agents: { hosted: true, own: true } }));
    const trigger = startOf('I_1');
    await act(async () => {
      trigger?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerType: 'mouse' }));
    });
    const item = [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find(
      (each) => each.textContent === 'With the hosted agent',
    );
    await press(item ?? null);
    expect(issues.startIssue).toHaveBeenCalledWith('I_1');
    expect(container.textContent).toContain("You've started as many issues as one day allows.");
  });

  it('every place taken: names who holds them, with a link to allow one more in Settings', async () => {
    const places = {
      holders: [{ id: 'A_7', repo: 'acme/widgets', number: 7, agent: 'OWN' as const, agentName: 'Claude Code' }],
      limit: 1,
      most: 3,
    };
    issues.startIssue.mockResolvedValueOnce({ ok: true, data: answer({ refusal: 'AGENT_BUSY', value: 1, places }) });
    await render(row());
    await press(startOf('I_1'));
    expect(container.textContent).toContain(
      'Claude Code is working on acme/widgets#7. You run 1 issue at a time: the hosted agent and a plugin before version 1.0 share it.',
    );
    const allow = [...container.querySelectorAll('a')].find((a) => a.textContent?.includes('Allow 2 at a time'));
    expect(allow?.getAttribute('href')).toBe('/my/settings/pull-requests#attempts');
  });

  it('says a refusal where the focus was, tells the page, and keeps Try again in place while it is sent again', async () => {
    const onRefused = vi.fn();
    issues.startIssue.mockResolvedValueOnce({ ok: true, data: answer({ refusal: 'CLAIM_PENDING' }) });
    await render(row({ onRefused }));
    startOf('I_1')?.focus();
    await press(startOf('I_1'));
    const said = container.querySelector<HTMLElement>('[data-start-refusal="CLAIM_PENDING"]');
    expect(said?.textContent).toContain('Your last Start is still being checked.');
    expect(document.activeElement).toBe(said);
    expect(onRefused).toHaveBeenCalledWith(expect.objectContaining({ code: 'CLAIM_PENDING' }));

    const again = later<{ ok: true; data: IssueStart }>();
    issues.startIssue.mockReturnValueOnce(again.promise);
    const retry = [...container.querySelectorAll('button')].find((each) => each.textContent === 'Try again');
    retry?.focus();
    await press(retry ?? null);
    const sending = [...container.querySelectorAll('button')].find((each) => each.textContent === 'Trying again…');
    expect(sending?.getAttribute('aria-disabled')).toBe('true');
    expect(document.activeElement).toBe(sending);
    await act(async () => again.settle({ ok: true, data: answer({ refusal: 'LIMIT_REACHED', value: 3 }) }));
    expect(onRefused).toHaveBeenLastCalledWith(expect.objectContaining({ code: 'LIMIT_REACHED' }));
    expect(container.querySelector('[data-limit-notice="3"]')).not.toBeNull();
  });

  it('folds the row once for an issue that is gone, saying why and nothing about another contributor', async () => {
    const onFold = vi.fn();
    const onTaken = vi.fn();
    issues.startIssue.mockResolvedValueOnce({ ok: true, data: answer({ refusal: 'CLOSED' }) });
    const live = () => ({ status: 'AVAILABLE' as const, attemptId: null, onFold, onTaken });
    await render(row({ live: live() }));
    await press(startOf('I_1'));
    // The list draws the row again with new callbacks: still once.
    await render(row({ live: live() }));
    expect(onFold).toHaveBeenCalledTimes(1);
    expect(onTaken).not.toHaveBeenCalled();
    expect(container.textContent).toContain('This issue was closed meanwhile.');
    expect(container.textContent).not.toContain('Taken by another contributor');
    expect(container.querySelector('[data-issue="I_1"]')?.getAttribute('data-gone')).toBe('true');
    expect(startOf('I_1')).toBeNull();
  });

  it('drops the Start and "Fix it and teach me" for a repo closed to us; the skip stays in the menu', async () => {
    issues.startIssue.mockResolvedValueOnce({ ok: true, data: answer({ refusal: 'REPO_UNAVAILABLE' }) });
    await render(menuRow());
    await openMenu();
    await press(item('Start with the hosted agent'));
    expect(issues.startIssue).toHaveBeenCalledWith('I_1');
    await openMenu();
    expect(items().map((each) => each.textContent)).toEqual(['Just skip it']);
  });
});

describe("a Contribute row's menu", () => {
  it("takes the page's id the list sends, a masked issue's own id before the API sends one, and none for no page", () => {
    expect(WITH_MASK.maskId).toBe('q7k2m9xa');
    expect(issueRowOfContribute(issue({ masked: { ...maskedIssue(), id: 'r3n8p1vd' } })).maskId).toBe('r3n8p1vd');
    expect(issueRowOfContribute(issue({ maskId: null })).maskId).toBeNull();
    expect(ROW_A.maskId).toBeNull();
  });

  it("links the title to the issue's page, or to its Start page while the list sends no mask id", async () => {
    await render(menuRow({}, WITH_MASK));
    expect(container.querySelector('[data-issue-title]')?.getAttribute('href')).toBe(
      '/my/issues/q7k2m9xa?from=contribute',
    );
    await render(menuRow());
    expect(container.querySelector('[data-issue-title]')?.getAttribute('href')).toBe('/my/start/quill-rs/quill/1204');
  });

  it('holds the Starts, "Fix it and teach me" and Skip, and no Start button on the row', async () => {
    await render(menuRow({ agents: { hosted: true, own: true } }, WITH_MASK));
    expect(container.querySelector('[data-issue="I_1"] [data-start-control]')).toBeNull();
    expect(container.querySelector('[data-row-menu]')?.textContent).toBe('More for quill-rs/quill #1204');
    await openMenu();
    expect(items().map((each) => each.textContent)).toEqual([
      'Start with the hosted agent',
      'Start with my own agent',
      'Fix it and teach me',
      'Skip',
    ]);
    expect(item('Fix it and teach me')?.getAttribute('href')).toBe(
      '/my/start/quill-rs/quill/1204?lesson=1&from=contribute',
    );
  });

  it('offers "Start", to the issue\'s page, when no agent is connected', async () => {
    await render(menuRow({ agents: { hosted: false, own: false } }, WITH_MASK));
    await openMenu();
    expect(item('Start')?.getAttribute('href')).toBe('/my/issues/q7k2m9xa?from=contribute');
  });

  it('shows the issue in full first, holding nothing, then starts', async () => {
    masked.viewIssue.mockResolvedValueOnce({
      ok: true,
      data: { outcome: 'OK', page: { until: null } },
    });
    issues.startIssue.mockResolvedValueOnce({ ok: true, data: answer({ refusal: 'TRY_LATER' }) });
    await render(menuRow({ timeZone: 'UTC' }, WITH_MASK));
    expect(container.querySelector('[data-held-mark]')).toBeNull();
    await openMenu();
    await press(item('Start with the hosted agent'));
    expect(masked.viewIssue).toHaveBeenCalledWith('q7k2m9xa');
    expect(issues.startIssue).toHaveBeenCalledWith('I_1');
    expect(container.querySelector('[data-held-mark]')).toBeNull();
  });

  it('presses nothing first on the issue the person holds', async () => {
    issues.startIssue.mockResolvedValueOnce({ ok: true, data: answer({ refusal: 'TRY_LATER' }) });
    await render(menuRow({ heldUntil: '2026-10-28T12:14:00.000Z', timeZone: 'UTC' }, WITH_MASK));
    await openMenu();
    await press(item('Start with the hosted agent'));
    expect(masked.viewIssue).not.toHaveBeenCalled();
    expect(issues.startIssue).toHaveBeenCalledOnce();
  });

  it('says a refused press under the title and starts nothing', async () => {
    masked.viewIssue.mockResolvedValueOnce({ ok: true, data: { outcome: 'LIMIT', page: null } });
    await render(menuRow({}, WITH_MASK));
    await openMenu();
    await press(item('Start with the hosted agent'));
    expect(issues.startIssue).not.toHaveBeenCalled();
    expect(container.querySelector('[data-press-line]')?.textContent).toBe(
      'You have seen all the full issues you can see today. More at 00:00 UTC.',
    );
  });

  it('skips with a reason by the mask id, saying so in place at once', async () => {
    const onSkipped = vi.fn();
    masked.skipIssueOut.mockResolvedValueOnce({ ok: true, data: {} });
    const live = { status: 'AVAILABLE' as const, attemptId: null, onSkipped };
    await render(menuRow({ live }, WITH_MASK));
    await openSkip();
    expect(document.body.textContent).toContain('Why skip it?');
    await press(item('Too hard for me'));
    expect(masked.skipIssueOut).toHaveBeenCalledWith('q7k2m9xa', 'TOO_HARD');
    const line = container.querySelector('[data-skipped]');
    expect(line?.textContent).toBe('Skipped. It will not be shown to you again.');
    expect(document.activeElement).toBe(line);
    expect(onSkipped).toHaveBeenCalledOnce();
  });

  it('offers "Just skip it" alone for an issue with no page, skipped by its id with no reason', async () => {
    issues.skipIssue.mockResolvedValueOnce({ ok: true, data: true });
    await render(menuRow());
    await openMenu();
    expect(items().map((each) => each.textContent)).toEqual([
      'Start with the hosted agent',
      'Fix it and teach me',
      'Just skip it',
    ]);
    await press(item('Just skip it'));
    expect(issues.skipIssue).toHaveBeenCalledWith('I_1');
    expect(container.querySelector('[data-skipped]')).not.toBeNull();
  });

  it('puts the row back with a short line when the skip did not go through, the focus on its "⋯"', async () => {
    masked.skipIssueOut.mockResolvedValueOnce({ ok: false, error: 'FAILED' });
    await render(menuRow({}, WITH_MASK));
    await openSkip();
    await press(item('Just skip it'));
    expect(container.querySelector('[data-skipped]')).toBeNull();
    expect(container.querySelector('[data-skip-error]')?.textContent).toBe(
      'The issue was not skipped. Try again in a minute.',
    );
    expect(document.activeElement).toBe(container.querySelector('[data-row-menu]'));
  });

  it("lets go of the hold's mark once the held issue is skipped, or its run opens", async () => {
    const KEY = 'gitranks:held-issue';
    const hold = () =>
      window.localStorage.setItem(KEY, JSON.stringify({ id: 'q7k2m9xa', until: '2099-10-28T12:14:00.000Z' }));
    hold();
    masked.skipIssueOut.mockResolvedValueOnce({ ok: true, data: {} });
    await render(menuRow({}, WITH_MASK));
    await openSkip();
    await press(item('Too hard for me'));
    expect(window.localStorage.getItem(KEY)).toBeNull();

    hold();
    issues.startIssue.mockResolvedValueOnce({
      ok: true,
      data: answer({ started: true, attempt: { id: 'A_1', repo: 'quill-rs/quill', number: 1204, state: 'CLAIMING' } }),
    });
    await render(menuRow({}, { ...WITH_MASK, issueId: 'I_9' }));
    await openMenu();
    await press(item('Start with the hosted agent'));
    expect(masked.viewIssue).not.toHaveBeenCalled();
    expect(push).toHaveBeenCalledWith('/my/pull-requests/quill-rs/quill/1204');
    expect(window.localStorage.getItem(KEY)).toBeNull();
  });
});

describe("a named row's class and score", () => {
  const facts = (patch: Parameters<typeof issue>[0]) => render(menuRow({}, issueRowOfContribute(issue(patch))));
  const word = () => container.querySelector('[data-issue-word]')?.textContent;

  it('says the class after the size, with the score beside it', async () => {
    await facts({ issueClass: 'BUG', issueScore: { value: 62 } });
    expect(word()).toBe('Bug·Score 62');
    expect(container.querySelector('[data-size]')?.nextElementSibling?.hasAttribute('data-issue-word')).toBe(true);
    await facts({ issueClass: 'IMPROVEMENT' });
    expect(word()).toBe('Improvement');
    await facts({ issueClass: 'OTHER', issueScore: { value: 62 } });
    expect(word()).toBe('Score 62');
  });

  it('says neither where the API gives neither: a named row never says its kind', async () => {
    await facts({ kind: 'BUG' });
    const before = container.innerHTML;
    expect(word()).toBeUndefined();
    await facts({ kind: 'BUG', issueClass: null, issueScore: null });
    expect(container.innerHTML).toBe(before);
    await facts({ kind: 'BUG', issueClass: 'OTHER' });
    expect(container.innerHTML).toBe(before);
    await facts({ kind: 'BUG', issueClass: 'NEW_ONE' as never });
    expect(container.innerHTML).toBe(before);
  });
});

describe('an issue row, placed', () => {
  it('words each size, the one that takes more than one pull request too', async () => {
    for (const [size, words] of [
      ['L', 'Size large'],
      ['XL', 'Size very large'],
    ] as const) {
      await render(menuRow({}, issueRowOfContribute(issue({ size }))));
      expect(container.querySelector(`[data-size="${size}"]`)?.textContent).toBe(words);
    }
  });

  it('says the size before the class and the score, and leaves out a size it does not know', async () => {
    const scored = { issueClass: 'BUG', issueScore: { value: 62 } } as const;
    const facts = () => container.querySelector('[data-issue-word]')?.parentElement?.textContent;
    await render(menuRow({}, issueRowOfContribute(issue({ ...scored, size: 'XL' }))));
    expect(facts()).toMatch(/Size very largeBug·Score 62$/);
    await render(menuRow({}, issueRowOfContribute(issue({ ...scored, size: 'NEW_ONE' as never }))));
    expect(facts()).toMatch(/Bug·Score 62$/);
    expect(facts()).not.toContain('Size');
  });

  it('keeps the menu at the limit (no Start), and leaves it out with menu={false}', async () => {
    await render(menuRow({ control: false }, WITH_MASK));
    expect(container.querySelector('[data-row-menu]')).not.toBeNull();
    await openMenu();
    expect(items().map((each) => each.textContent)).toEqual(['Skip']);
    await render(row());
    expect(container.querySelector('[data-row-menu]')).toBeNull();
    expect(startOf('I_1')).not.toBeNull();
  });

  it("at the limit offers the own agent's Start alone: no hosted one, no walkthrough", async () => {
    await render(menuRow({ agents: { hosted: true, own: true }, atLimit: true }, WITH_MASK));
    await openMenu();
    expect(items().map((each) => each.textContent)).toEqual(['Start with my own agent', 'Skip']);
  });

  it('shows the rules a repo sets, and nothing when it sets none', async () => {
    await render(menuRow());
    expect(container.querySelector('[data-repo-rules]')).toBeNull();
  });
});
