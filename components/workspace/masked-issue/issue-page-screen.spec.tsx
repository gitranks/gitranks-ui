// @vitest-environment jsdom
import type { Route } from 'next';
import { act, type ReactNode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { HOLD_OVER_SAID, IssuePageScreen, type IssuePageScreenProps } from './issue-page-screen';
import {
  fullPage,
  issueNumbers,
  issuePage,
  issueScore,
  looksAtLimit,
  MASKED_NOW,
  openAppeal,
} from '@/lib/workspace/__fixtures__/masked-issue';
import type { IssuePageFieldsFragment } from '@/lib/workspace/graphql/issue-page.generated';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;
// The window's dialog asks the width of the screen.
window.matchMedia ??= ((query: string) => ({
  matches: true,
  media: query,
  addEventListener() {},
  removeEventListener() {},
  addListener() {},
  removeListener() {},
  onchange: null,
  dispatchEvent: () => false,
})) as unknown as typeof window.matchMedia;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
  vi.setSystemTime(MASKED_NOW);
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.useRealTimers();
});

const BACK = { href: '/learn/issues' as const, label: 'Issues' };
const render = (node: ReactNode) => act(async () => root.render(node));
const screen = (page: IssuePageFieldsFragment, props: Partial<IssuePageScreenProps> = {}) =>
  render(
    <IssuePageScreen
      page={page}
      from="learn"
      back={BACK}
      numbers={issueNumbers}
      now={MASKED_NOW}
      timeZone="UTC"
      start={{ agents: { own: true, hosted: false }, ownName: 'Claude Code' }}
      {...props}
    />,
  );
const state = () => container.querySelector('[data-issue-page]')?.getAttribute('data-issue-page');
const h1 = () => container.querySelector('h1')?.textContent;
const button = (label: string) =>
  [...container.querySelectorAll<HTMLElement>('button, a')].find(
    (each) => each.textContent?.replace('⏎', '').trim() === label,
  ) ?? null;
const press = (element: HTMLElement | null) =>
  act(async () => {
    if (!element) throw new Error('No button');
    element.click();
  });
const enter = () =>
  act(async () => {
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  });

describe('before the press', () => {
  it('shows the masked card, the button with Enter, the hold, the window and the day', async () => {
    const onSee = vi.fn();
    await screen(issuePage(), { onSee });
    expect(state()).toBe('MASKED');
    expect(h1()).toBe('Tags show twice in a sidebar after one of them is renamed');
    expect(container.querySelector('a[href*="github.com"]')).toBeNull();
    expect(container.querySelector('[data-press-line]')?.textContent).toBe(
      'Uses 1 of your 17 full issues left today. It is held for you for 15 minutes, and stays in full on your list after that.',
    );
    expect(container.querySelector('[data-why-hidden-link]')?.textContent).toBe('Why do we hide issue details?');
    expect(container.querySelector('[data-looks-line]')?.textContent).toBe(
      'You can see 20 full issues a day. 17 left today.',
    );
    await press(button('See the full issue'));
    await enter();
    expect(onSee).toHaveBeenCalledTimes(2);
  });

  it('says the hold moves here from the issue held now, which stays in full', async () => {
    await screen(issuePage({ holding: { id: 'x', until: '2026-10-28T12:09:00.000Z' } }));
    expect(container.querySelector('[data-press-line]')?.textContent).toBe(
      'Uses 1 of your 17 full issues left today. Your hold moves here from the issue you hold now; that one stays in full on your list.',
    );
  });

  it('offers "Skip this issue" beside the press, outlined and of the same size, never to a visitor', async () => {
    const onSkip = vi.fn();
    await screen(issuePage(), { onSkip });
    const skip = button('Skip this issue');
    expect(skip?.getAttribute('data-variant')).toBe('outline');
    expect(skip?.className).toContain('h-10');
    expect(container.querySelector('[data-see-full]')?.className).toContain('h-10');
    await press(skip);
    expect(onSkip).toHaveBeenCalledOnce();
    await screen(issuePage({ looks: null }), { visitor: true, onSkip });
    expect(button('Skip this issue')).toBeNull();
  });

  it('turns the buttons to the two reasons and the note in place once skipped', async () => {
    await screen(issuePage({ state: 'NOT_AVAILABLE' }), { skipped: 'hidden' });
    expect(h1()).toBe('Tags show twice in a sidebar after one of them is renamed');
    expect(container.querySelector('[data-skipped-out="hidden"]')).not.toBeNull();
    expect(button('See the full issue')).toBeNull();
    expect([...container.querySelectorAll('[aria-pressed]')].map((each) => each.textContent)).toEqual([
      'Too hard for me',
      'Not interesting to me',
    ]);
  });

  it('tells a visitor that seeing one needs a sign-in and costs no money', async () => {
    await screen(issuePage({ looks: null }), { visitor: true });
    expect(container.textContent).toContain('Seeing an issue in full needs a GitHub sign-in. It costs no money.');
  });

  it('waits in its place while the press is on its way', async () => {
    const onSee = vi.fn();
    await screen(issuePage(), { onSee, pressing: true });
    await press(button('Opening…'));
    await enter();
    expect(onSee).not.toHaveBeenCalled();
  });

  it('names the project on a page about one project, and keeps the title rewritten', async () => {
    await screen(issuePage({ masked: { ...issuePage().masked!, project: 'acme/notebook' } }));
    expect(container.textContent).toContain('acme/notebook');
    expect(container.textContent).not.toContain('#1290');
  });
});

describe("the issue's class and score", () => {
  const classed = { ...issuePage().masked!, issueClass: 'SECURITY' as const };
  const kind = () => container.querySelector('[data-fact="kind"]')?.textContent;
  const lines = () => container.querySelector('[data-score-lines]');

  it('shows both in full, the score opening to its lines, their points and what is not counted yet', async () => {
    await screen(fullPage({ masked: classed, issueScore }));
    expect(kind()).toBe('KindSecurity·Score 62');
    expect(lines()?.querySelector('summary')?.textContent).toBe('›What the score is made of');
    expect([...(lines()?.querySelectorAll('li') ?? [])].map((each) => each.textContent)).toEqual([
      'A first line, in the words the API sends +66.5',
      'A second line, which takes away −4.25',
    ]);
    expect(lines()?.textContent).toContain('Not counted yet: a third line.');
  });

  it('shows a masked issue its score and none of its lines, whatever the API sends', async () => {
    await screen(issuePage({ masked: classed, issueScore }));
    expect(kind()).toBe('KindSecurity·Score 62');
    expect(lines()).toBeNull();
    expect(container.textContent).not.toContain('A first line');
  });

  it('opens to what is not counted yet when there is no line, and to nothing with neither', async () => {
    await screen(fullPage({ issueScore: { ...issueScore, lines: [] } }));
    expect(lines()?.textContent).toContain('Not counted yet: a third line.');
    expect(lines()?.querySelector('ul')).toBeNull();
    await screen(fullPage({ issueScore: { ...issueScore, lines: [], missing: [] } }));
    expect(kind()).toBe('KindBug·Score 62');
    expect(lines()).toBeNull();
  });

  it('is drawn the same with both null as without them, masked and in full', async () => {
    for (const page of [issuePage(), fullPage()]) {
      const { issueClass: _, ...masked } = page.masked!;
      const { issueScore: __, ...without } = page;
      await screen({ ...without, masked });
      const before = container.innerHTML;
      await screen({ ...page, masked: { ...masked, issueClass: null }, issueScore: null });
      expect(container.innerHTML).toBe(before);
    }
  });

  it('leaves Enter on the lines to them', async () => {
    const opened = vi.fn((event: Event) => event.preventDefault());
    await screen(fullPage({ issueScore }));
    container.querySelector('[data-read-issue]')?.addEventListener('click', opened);
    const key = () => new KeyboardEvent('keydown', { key: 'Enter', bubbles: true });
    await act(async () => {
      lines()?.querySelector('summary')?.dispatchEvent(key());
    });
    expect(opened).not.toHaveBeenCalled();
    await enter();
    expect(opened).toHaveBeenCalledOnce();
  });
});

describe('after the press', () => {
  it('holds the issue with its end and minutes, shows it in full, then the form and "Not for me", one under the other', async () => {
    const onSkip = vi.fn();
    await screen(fullPage(), { onSkip });
    expect(state()).toBe('FULL');
    expect(container.querySelector('[data-held]')?.textContent).toBe(
      'Held for you until 12:14 · 14 minutes leftNobody else sees this issue while you hold it.',
    );
    const card = container.querySelector('[data-issue-card="full"]');
    expect(card?.textContent).toContain('acme/notebook');
    expect(card?.textContent).toContain('Issue #1290');
    expect(card?.textContent).toContain('18.4k stars');
    expect(card?.querySelector('[data-masked-facts]')).not.toBeNull();
    expect(h1()).toBe('Duplicate tags appear in the sidebar after a rename');
    expect(button('Read the issue on GitHub (opens GitHub in a new tab)')?.getAttribute('href')).toBe(
      'https://github.com/acme/notebook/issues/1290',
    );
    expect([...container.querySelectorAll('[data-hints] li')].map((each) => each.textContent)).toEqual([
      'A maintainer agreed it should be fixed',
      'Merges outside pull requests',
      'No agreement to sign',
    ]);
    const order = [...container.querySelectorAll('[data-start-form], [data-not-for-me]')];
    expect(order.map((each) => (each.hasAttribute('data-start-form') ? 'form' : 'not for me'))).toEqual([
      'form',
      'not for me',
    ]);
    expect(container.textContent).toContain('others can take it at once');
    await press(button('Skip this issue'));
    expect(onSkip).toHaveBeenCalledOnce();
  });

  it("draws the route's line into Build last, only while the issue can be started", async () => {
    const buildDoor = <p data-door="" />;
    await screen(fullPage(), { buildDoor });
    expect(container.querySelector('[data-door]')).not.toBeNull();
    await screen(issuePage(), { buildDoor });
    expect(container.querySelector('[data-door]')).toBeNull();
  });

  it('counts the minutes down, and asks once what the issue is when the hold is over, making no state up', async () => {
    const onHoldOver = vi.fn();
    await screen(fullPage(), { onHoldOver });
    await act(async () => {
      vi.advanceTimersByTime(5 * 60_000);
    });
    expect(container.querySelector('[data-held]')?.textContent).toContain('9 minutes left');
    expect(onHoldOver).not.toHaveBeenCalled();
    await act(async () => {
      vi.advanceTimersByTime(9 * 60_000);
    });
    expect(onHoldOver).toHaveBeenCalledOnce();
    // Until the answer, the page is as the server last said.
    expect(state()).toBe('FULL');
    expect(container.querySelector('[data-strip]')).toBeNull();
  });

  it('says the 15 minutes are over when the hold ends with no one to ask (the catalogue)', async () => {
    await screen(fullPage());
    await act(async () => {
      vi.advanceTimersByTime(14 * 60_000);
    });
    expect(state()).toBe('EXPIRED');
    expect(h1()).toBe('The 15 minutes are over');
  });

  it('takes the focus to the new heading, says the end of the minutes once, and stops its clock', async () => {
    await screen(issuePage());
    expect(document.activeElement).toBe(document.body);
    await screen(fullPage());
    expect(document.activeElement).toBe(container.querySelector('h1'));
    expect(document.activeElement?.textContent).toBe('Duplicate tags appear in the sidebar after a rename');
    const said = () => container.querySelector('[data-page-said]')?.textContent;
    await act(async () => {
      vi.advanceTimersByTime(5 * 60_000);
    });
    // The countdown says nothing.
    expect(said()).toBe('');
    await act(async () => {
      vi.advanceTimersByTime(9 * 60_000);
    });
    expect(container.querySelector('[data-page-said]')?.getAttribute('aria-live')).toBe('polite');
    expect(said()).toBe(HOLD_OVER_SAID);
    expect(document.activeElement?.textContent).toBe('The 15 minutes are over');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('writes the end of the hold only in the browser when no zone is given, so the two renders agree', async () => {
    const node = (
      <IssuePageScreen
        page={fullPage()}
        from="learn"
        back={BACK}
        numbers={issueNumbers}
        now={MASKED_NOW}
        start={{ agents: { own: true, hosted: false }, ownName: 'Claude Code' }}
      />
    );
    const html = renderToString(node);
    expect(html).toContain('Held for you · 14 minutes left');
    expect(html).not.toContain('until');
    act(() => root.unmount());
    container.innerHTML = html;
    const errors = vi.fn();
    await act(async () => {
      root = hydrateRoot(container, node, { onRecoverableError: errors });
    });
    expect(errors).not.toHaveBeenCalled();
    expect(container.querySelector('[data-held]')?.textContent).toMatch(
      /^Held for you until \d\d:\d\d · 14 minutes left/,
    );
  });

  it('says when the project asks for an agreement to be signed', async () => {
    await screen(fullPage({ full: { ...fullPage().full!, agreementToSign: true } }));
    expect(container.textContent).toContain('The project asks you to sign an agreement before it merges.');
    expect(container.textContent).not.toContain('No agreement to sign');
  });
});

describe('the two steps of a held issue', () => {
  const marks = () =>
    [...container.querySelectorAll('[data-step-mark]')].map((each) => each.getAttribute('data-step-mark'));
  const copy = () => button('Copy the prompt');
  // The link opens GitHub in a new tab: here the click goes no further than the page's own handler.
  beforeEach(() => container.addEventListener('click', (event) => event.preventDefault()));

  it('makes reading the issue the main step until it is opened, with Enter; the start waits, working, as step 2', async () => {
    const onRead = vi.fn();
    await screen(fullPage(), { onRead });
    expect(marks()).toEqual(['main', 'later']);
    const read = button('Read the issue on GitHub (opens GitHub in a new tab)');
    expect(read?.getAttribute('target')).toBe('_blank');
    expect(read?.getAttribute('data-variant')).toBe('default');
    expect(container.querySelector('[data-read-line]')?.textContent).toBe(
      'Opens in a new tab: what is broken, and what the maintainers said. This page waits here.',
    );
    expect(container.querySelector('[data-start-form]')?.hasAttribute('data-later')).toBe(true);
    expect(container.querySelector('[data-start-form]')?.textContent).toContain('once you have read it');
    expect(copy()?.getAttribute('data-variant')).toBe('outline');
    await enter();
    expect(onRead).toHaveBeenCalledOnce();
    await press(read);
    expect(onRead).toHaveBeenCalledTimes(2);
  });

  it('once opened, says when in place and makes the start the main step, with Enter', async () => {
    const onRead = vi.fn();
    await screen(fullPage(), { onRead, readAt: '2026-10-28T11:58:00.000Z' });
    expect(marks()).toEqual(['done', 'main']);
    expect(container.querySelector('[data-read-at]')?.textContent).toBe('Opened on GitHub at 11:58');
    expect(button('Open it again (opens GitHub in a new tab)')?.getAttribute('data-variant')).toBe('outline');
    expect(container.querySelector('[data-read-line]')?.textContent).toBe('Back from GitHub? Start the fix below.');
    expect(container.querySelector('[data-start-form]')?.hasAttribute('data-later')).toBe(false);
    expect(copy()?.getAttribute('data-variant')).toBe('default');
    await enter();
    expect(onRead).not.toHaveBeenCalled();
  });

  it('keeps the setup button outlined and off Enter until the issue is opened', async () => {
    const onRead = vi.fn();
    const onPress = vi.fn();
    await screen(fullPage(), { onRead, setup: { line: 'First time here?', onPress } });
    const setup = container.querySelector('[data-setup-press]');
    expect(setup?.getAttribute('data-variant')).toBe('outline');
    await enter();
    expect(onRead).toHaveBeenCalledOnce();
    expect(onPress).not.toHaveBeenCalled();
    await screen(fullPage(), {
      onRead,
      readAt: '2026-10-28T11:58:00.000Z',
      setup: { line: 'First time here?', onPress },
    });
    expect(container.querySelector('[data-setup-press]')?.getAttribute('data-variant')).toBe('default');
    await enter();
    expect(onPress).toHaveBeenCalledOnce();
  });
});

describe('shown in full, not held', () => {
  const seen = (state: 'SEEN' | 'TAKEN' | 'LEFT_POOL' | 'NOT_AVAILABLE') =>
    fullPage({ state, until: null, looks: null });
  const strip = () => container.querySelector('[data-strip]')?.textContent;
  const parts = () =>
    [...container.querySelectorAll('[data-issue-card="full"], [data-start-form], [data-not-for-me]')].map((each) =>
      each.hasAttribute('data-start-form') ? 'form' : each.hasAttribute('data-not-for-me') ? 'not for me' : 'issue',
    );

  it('seen before: the same page, the strip says it is not held, and "Not for me" skips it', async () => {
    await screen(seen('SEEN'));
    expect(state()).toBe('SEEN');
    expect(strip()).toBe('Not held nowSomeone else may take it before you start.');
    expect(h1()).toBe('Duplicate tags appear in the sidebar after a rename');
    expect(parts()).toEqual(['issue', 'form', 'not for me']);
    expect(container.textContent).toContain('Skip this issue. It leaves your list for good.');
    expect(container.textContent).not.toContain('others can take it at once');
  });

  it('taken by someone else: still readable, no start', async () => {
    await screen(seen('TAKEN'));
    expect(strip()).toBe('Someone else is working on this issue nowIf they give it up, you can start it here.');
    expect(parts()).toEqual(['issue', 'not for me']);
    // Reading is no main step here: an outlined link, no Enter.
    expect(container.querySelector('[data-read-issue]')?.getAttribute('data-variant')).toBe('outline');
  });

  it('no longer open: the page stays, with nothing to start or skip', async () => {
    await screen(seen('LEFT_POOL'));
    expect(strip()).toBe('This issue is no longer open for a fixIt was closed, fixed, or its project left GitRanks.');
    expect(parts()).toEqual(['issue']);
    expect(container.querySelector('[data-read-line]')?.textContent).toBe('Opens in a new tab.');
  });

  it('skipped from a taken page: the strip says it is skipped, never that it can be started here', async () => {
    await screen(seen('TAKEN'), { skipped: 'full' });
    expect(strip()).toBe('You skipped this issueIt will not be shown to you again.');
    expect(container.querySelector('[data-skipped-out="full"]')).not.toBeNull();
  });

  it('skipped from in full, answered as given back: the page stays in full with the six reasons', async () => {
    await screen(fullPage({ state: 'GIVEN_BACK', until: null }), { skipped: 'full' });
    expect(h1()).toBe('Duplicate tags appear in the sidebar after a rename');
    expect(strip()).toBe('You skipped this issueIt will not be shown to you again.');
    expect(container.querySelectorAll('[aria-pressed]')).toHaveLength(6);
    expect(container.querySelector('[data-start-form]')).toBeNull();
  });

  it('skipped here: the strip says so, and "Not for me" turns to the reasons and the note in place', async () => {
    await screen(seen('NOT_AVAILABLE'), { skipped: 'full' });
    expect(strip()).toBe('You skipped this issueIt will not be shown to you again.');
    expect(container.querySelector('[data-skipped-out="full"]')).not.toBeNull();
    expect(container.querySelectorAll('[aria-pressed]')).toHaveLength(6);
    expect(container.querySelector('[data-start-form]')).toBeNull();
    // Read before the skip: not on the list, nothing to do.
    await screen(seen('NOT_AVAILABLE'));
    expect(strip()).toBe(
      'This issue is not on your listYou skipped it or gave it back, or the project is not open to you right now.',
    );
    expect(parts()).toEqual(['issue']);
  });
});

describe('after giving back', () => {
  it('shows the reasons saved and the way back to the list', async () => {
    await screen(issuePage({ state: 'GIVEN_BACK', reasons: ['FIXED'] }));
    expect(h1()).toBe('You gave this issue back');
    expect(container.querySelector('[aria-pressed="true"]')?.textContent).toBe('It is already fixed');
    expect(button('Back to Issues')?.getAttribute('href')).toBe('/learn/issues');
  });
});

describe('the other ends', () => {
  it.each([
    ['EXPIRED', 'The 15 minutes are over', 'See the full issue again'],
    ['REPLACED', 'You gave this issue back when you saw another', 'See the full issue again'],
    ['TAKEN', 'Someone else is looking at this issue', 'Back to Issues'],
    ['LEFT_POOL', 'This issue is no longer open for a fix', 'Back to Issues'],
    ['NOT_AVAILABLE', 'This issue is not on your list', 'Back to Issues'],
  ] as const)('%s: one sentence and one way on', async (end, title, way) => {
    const onSee = vi.fn();
    await screen(issuePage({ state: end }), { onSee });
    expect(state()).toBe(end);
    expect(h1()).toBe(title);
    expect(container.querySelector('[data-end] p')?.textContent).not.toMatch(/—/);
    expect(button(way)).not.toBeNull();
    await enter();
    if (way === 'See the full issue again') expect(onSee).toHaveBeenCalledOnce();
  });

  it.each(['EXPIRED', 'REPLACED'] as const)('%s: waits in its place while the press is on its way', async (end) => {
    const onSee = vi.fn();
    await screen(issuePage({ state: end }), { onSee, pressing: true });
    const opening = button('Opening…');
    expect(opening?.getAttribute('aria-disabled')).toBe('true');
    expect(button('See the full issue again')).toBeNull();
    await press(opening);
    await enter();
    expect(onSee).not.toHaveBeenCalled();
  });

  it("says at the day's limit what the tier gives, when more come, and links the window", async () => {
    await screen(issuePage({ state: 'LIMIT', looks: looksAtLimit }));
    expect(h1()).toBe('You have seen 10 full issues today');
    expect(container.textContent).toContain('That is the most for your GitRanks tier, Rookie.');
    expect(container.querySelector('[data-why-hidden-link]')).not.toBeNull();
  });

  it('goes to the work on an issue the person started', async () => {
    await screen(issuePage({ state: 'STARTED', startPath: '/my/pull-requests/acme/notebook/1290' }));
    expect(h1()).toBe('You started this issue');
    expect(button('Go to its page')?.getAttribute('href')).toBe('/my/pull-requests/acme/notebook/1290');
  });

  it('shows a closed access with the request to look again in place of the page', async () => {
    await screen(issuePage(), { suspended: { appeal: openAppeal } });
    expect(container.querySelector('[data-fair-use-appeal]')).not.toBeNull();
    expect(container.querySelector('[data-issue-card]')).toBeNull();
  });
});

describe("the page of one issue: Learn's parts", () => {
  const LESSON = { title: 'A queue: first in, first out', href: '/learn/lessons/a-queue' as Route, learned: false };
  const lessonLine = () => container.querySelector('[data-lesson]')?.textContent;
  const STARTED = { agent: 'Claude Code', at: '2026-10-28T11:48:00.000Z', walkthrough: true };
  const startedPage = issuePage({ state: 'STARTED', startPath: '/my/pull-requests/acme/notebook/1290' });

  it('says the lesson and why on the masked card, which names no project', async () => {
    await screen(issuePage(), { lesson: LESSON });
    expect(lessonLine()).toBe('Teaches A queue: first in, first out, which is new for you.');
    expect(container.querySelector('[data-lesson] a')?.getAttribute('href')).toBe('/learn/lessons/a-queue');
    expect(container.textContent).not.toMatch(/acme|#1290/);
  });

  it('says it on the full issue too, as "Uses" once the lesson is learned', async () => {
    await screen(fullPage(), { lesson: { ...LESSON, learned: true } });
    expect(lessonLine()).toBe('Uses A queue: first in, first out, which you learned.');
  });

  it('has no "How" step for an issue kept for learners', async () => {
    await screen(fullPage(), { learnOnly: true });
    const steps = [...container.querySelectorAll('[data-step] h3')].map((each) => each.textContent);
    expect(steps).toEqual(['Your agent', 'Paste this in Claude Code']);
    expect(container.querySelector('[data-learn-only]')).not.toBeNull();
  });

  it('says in one line how the work started, with the walkthrough or without', async () => {
    await screen(startedPage, { started: STARTED });
    expect(container.querySelector('[data-end="STARTED"] p')?.textContent).toBe(
      'Claude Code started it 12 minutes ago, with the walkthrough. Its page shows each step as it goes.',
    );
    await screen(startedPage, { started: { ...STARTED, walkthrough: false } });
    expect(container.textContent).toContain('Claude Code started it 12 minutes ago, without the walkthrough.');
    expect(container.textContent).not.toMatch(/—/);
  });

  it("keeps today's words without the started line", async () => {
    await screen(startedPage);
    expect(container.querySelector('[data-end="STARTED"] p')?.textContent).toBe(
      'Your agent is on it. Its page shows each step as it goes.',
    );
  });
});

describe('from Contribute, an issue kept for learners', () => {
  const CONTRIBUTE_BACK = { href: '/contribute#issues' as Route, label: 'Issues' };
  const LEARN_HREF = '/my/issues/q7k2m9xa?from=learn' as Route;
  const ALWAYS = { until: null };
  /** Kept until 14:30, two and a half hours after the fixtures' clock. */
  const FOR_NOW = { until: '2026-10-28T14:30:00.000Z' };
  const keptLine = () => container.querySelector('[data-kept-line]')?.textContent;
  const kept = (page: IssuePageFieldsFragment, props: Partial<IssuePageScreenProps> = {}) =>
    screen(page, { from: 'contribute', back: CONTRIBUTE_BACK, ...props });

  it('says so in one line in place of the press: no "See the full issue", Enter presses nothing', async () => {
    const onSee = vi.fn();
    await kept(issuePage(), { kept: ALWAYS, onSee });
    expect(state()).toBe('MASKED');
    expect(h1()).toBe('Tags show twice in a sidebar after one of them is renamed');
    expect(keptLine()).toBe('This issue is kept for learners.');
    expect(button('See the full issue')).toBeNull();
    expect(container.querySelector('[data-press-line]')).toBeNull();
    expect(container.querySelector('[data-open-in-learn]')).toBeNull();
    await enter();
    expect(onSee).not.toHaveBeenCalled();
    // The way back and the window stay.
    expect(button(`← Issues`)?.getAttribute('href')).toBe('/contribute#issues');
    expect(container.querySelector('[data-why-hidden-link]')).not.toBeNull();
    expect(container.textContent).not.toMatch(/acme|#1290|—|claim/i);
  });

  it('says when it opens to Contribute, for one kept for now', async () => {
    await kept(issuePage(), { kept: FOR_NOW });
    expect(keptLine()).toBe('This issue is kept for learners for now. It opens to Contribute at 14:30.');
    await kept(issuePage(), { kept: { until: '2026-10-29T09:05:00.000Z' } });
    expect(keptLine()).toBe('This issue is kept for learners for now. It opens to Contribute on 29 Oct at 09:05.');
    // A time already past: not kept any more.
    await kept(issuePage(), { kept: { until: '2026-10-28T11:00:00.000Z' } });
    expect(keptLine()).toBeUndefined();
  });

  it('writes when it opens only in the browser when no zone is given, so the two renders agree', async () => {
    const node = (
      <IssuePageScreen
        page={issuePage()}
        from="contribute"
        back={CONTRIBUTE_BACK}
        numbers={issueNumbers}
        now={MASKED_NOW}
        start={{ agents: { own: true, hosted: false }, ownName: 'Claude Code' }}
        kept={FOR_NOW}
      />
    );
    const html = renderToString(node);
    expect(html).toContain('This issue is kept for learners for now.');
    expect(html).not.toContain('It opens to Contribute');
    act(() => root.unmount());
    container.innerHTML = html;
    const errors = vi.fn();
    await act(async () => {
      root = hydrateRoot(container, node, { onRecoverableError: errors });
    });
    expect(errors).not.toHaveBeenCalled();
    expect(keptLine()).toMatch(/^This issue is kept for learners for now\. It opens to Contribute at \d\d:\d\d\.$/);
  });

  it('leads a person who uses Learn to the same issue in Learn, which Enter opens', async () => {
    await kept(issuePage(), { kept: ALWAYS, learnHref: LEARN_HREF });
    expect(button('Open it in Learn')?.getAttribute('href')).toBe(LEARN_HREF);
    const clicked = vi.fn((event: Event) => event.preventDefault());
    button('Open it in Learn')?.addEventListener('click', clicked);
    await enter();
    expect(clicked).toHaveBeenCalledOnce();
  });

  it('offers no start on an issue held in full: the line in place of the form, "Not for me" under it', async () => {
    await kept(fullPage(), { kept: ALWAYS, learnHref: LEARN_HREF });
    expect(state()).toBe('FULL');
    expect(keptLine()).toBe('This issue is kept for learners.');
    expect(container.querySelector('[data-agent-step], [data-step]')).toBeNull();
    expect(container.textContent).not.toContain('Start fixing it');
    expect(button('Open it in Learn')).not.toBeNull();
    expect(container.textContent).toContain('Not for me');
  });

  it.each(['NOT_AVAILABLE', 'EXPIRED', 'REPLACED'] as const)(
    '%s: says the line in place of the end, with no press again',
    async (end) => {
      await kept(issuePage({ state: end }), { kept: FOR_NOW, keptOnRefusal: true });
      expect(state()).toBe(end);
      expect(h1()).toBe('This issue is kept for learners for now');
      expect(container.querySelector('[data-end] p')?.textContent).toBe('It opens to Contribute at 14:30.');
      expect(container.querySelector('[data-end]')?.hasAttribute('data-kept')).toBe(true);
      expect(button('See the full issue again')).toBeNull();
      expect(button('Back to Issues')?.getAttribute('href')).toBe('/contribute#issues');
      expect(container.textContent).not.toContain('This issue is not on your list');
      await kept(issuePage({ state: end }), { kept: ALWAYS, learnHref: LEARN_HREF, keptOnRefusal: true });
      expect(h1()).toBe('This issue is kept for learners');
      expect(container.querySelector('[data-end] p')).toBeNull();
      expect(button('Open it in Learn')?.getAttribute('data-primary-action')).toBe('');
      expect(button('Back to Issues')?.getAttribute('data-primary-action')).toBeNull();
    },
  );

  it("keeps the plain end of a not available page read before any press: the person's own skip or give-back", async () => {
    await kept(issuePage({ state: 'NOT_AVAILABLE' }), { kept: ALWAYS, learnHref: LEARN_HREF });
    expect(h1()).toBe('This issue is not on your list');
    expect(container.querySelector('[data-kept], [data-open-in-learn]')).toBeNull();
    // EXPIRED and REPLACED end the person's own look: kept stands in for them without a press.
    await kept(issuePage({ state: 'EXPIRED' }), { kept: ALWAYS });
    expect(h1()).toBe('This issue is kept for learners');
  });

  it('is not kept once its time has passed: the press and the plain ends come back', async () => {
    const past = { until: '2026-10-28T11:00:00.000Z' };
    await kept(issuePage(), { kept: past });
    expect(container.querySelector('[data-kept]')).toBeNull();
    expect(button('See the full issue')).not.toBeNull();
    await kept(issuePage({ state: 'EXPIRED' }), { kept: past });
    expect(h1()).toBe('The 15 minutes are over');
    expect(button('See the full issue again')).not.toBeNull();
    await kept(issuePage({ state: 'NOT_AVAILABLE' }), { kept: past, keptOnRefusal: true });
    expect(h1()).toBe('This issue is not on your list');
  });

  it('moves its clock while a kept time is to come, and gives the press back once it passes', async () => {
    await kept(issuePage(), { kept: { until: '2026-10-28T12:05:00.000Z' } });
    expect(button('See the full issue')).toBeNull();
    expect(vi.getTimerCount()).toBe(1);
    await act(async () => vi.advanceTimersByTime(5 * 60 * 1000));
    expect(container.querySelector('[data-kept]')).toBeNull();
    expect(button('See the full issue')).not.toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('keeps no clock for an issue kept for good', async () => {
    await kept(issuePage(), { kept: ALWAYS });
    expect(vi.getTimerCount()).toBe(0);
  });

  it.each(['TAKEN', 'LEFT_POOL', 'GIVEN_BACK'] as const)('%s: keeps its own end', async (end) => {
    await kept(issuePage({ state: end }), { kept: ALWAYS });
    expect(container.querySelector('[data-kept], [data-kept-line]')).toBeNull();
  });

  it('is not said from Learn, where the person can take it', async () => {
    await screen(issuePage(), { kept: ALWAYS, learnHref: LEARN_HREF });
    expect(container.querySelector('[data-kept]')).toBeNull();
    expect(button('See the full issue')).not.toBeNull();
    await screen(issuePage({ state: 'NOT_AVAILABLE' }), { kept: ALWAYS, keptOnRefusal: true });
    expect(h1()).toBe('This issue is not on your list');
  });
});
