// @vitest-environment jsdom
import { act, StrictMode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { VisitTracker } from './visit-tracker';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const TAG = 'aB3_x-9Z';
const LATER = 'zZ9_y-8A';
const fetchMock = vi.fn(async () => new Response(null, { status: 204 }));
let root: Root;

/** A page of the tab: the address it opens with, where from, and what stands on it. */
async function open(address: string, { referrer = '', html = '' } = {}) {
  if (root) await act(async () => root.unmount());
  window.history.replaceState(null, '', address);
  vi.spyOn(document, 'referrer', 'get').mockReturnValue(referrer);
  document.body.innerHTML = `<div id="root"></div>${html}`;
  root = createRoot(document.getElementById('root') as HTMLElement);
  await act(async () => root.render(<VisitTracker />));
  await later();
}
/** Until what the page left for a moment later is done. */
const later = () => act(async () => new Promise((done) => setTimeout(done)));
const reports = () =>
  (fetchMock.mock.calls as unknown as [string, RequestInit][]).map(([, init]) => JSON.parse(String(init.body)));
const address = () => window.location.pathname + window.location.search;
/** Where a click on the page's link leads. */
function follow(type = 'click', button = 0) {
  const link = document.querySelector('a') as HTMLAnchorElement;
  link.addEventListener('click', (event) => event.preventDefault());
  link.firstElementChild?.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, button }));
  return link.href;
}
const OTHER_SITE = '<a href="https://roleford.com"><b>Jobs</b></a>';

beforeEach(() => {
  window.sessionStorage.clear();
  fetchMock.mockClear();
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  // biome-ignore lint/suspicious/noDocumentCookie: the spec clears the session hint.
  document.cookie = 'has-session=; Max-Age=0; Path=/';
});

it('one tab: a plain page, then a tagged link, then a second one', async () => {
  await open('/');
  expect(reports()).toEqual([]);
  await open(`/orgs?t=${TAG}`, { referrer: 'https://t.co/x' });
  expect(address()).toBe('/orgs');
  await open(`/orgs?t=${LATER}`);
  expect(address()).toBe('/orgs');
  await open(`/orgs?t=${TAG}`);
  expect(reports()).toEqual([
    { t: TAG, path: '/orgs' },
    { t: LATER, path: '/orgs' },
  ]);
  const [url, init] = (fetchMock.mock.calls as unknown as [string, RequestInit][])[0];
  expect([url, init.method, init.keepalive]).toEqual(['/api/insight/cta/log', 'POST', true]);
});

it('a return from the sign-in in the same tab is no arrival', async () => {
  await open('/profile/octocat');
  await open('/profile/octocat', { referrer: 'https://github.com/' });
  expect(reports()).toEqual([]);
});

it('a page drawn twice reports once', async () => {
  await open('/', { referrer: 'https://news.ycombinator.com/' });
  await act(async () =>
    root.render(
      <StrictMode>
        <VisitTracker />
      </StrictMode>,
    ),
  );
  expect(reports()).toEqual([{ referrerHost: 'news.ycombinator.com', path: '/' }]);
});

it('a link to roleford.com carries the first tag of the tab, before the tag of the page', async () => {
  const html = `<main data-page-tag="page_tag">${OTHER_SITE}</main>`;
  await open('/', { html });
  expect(follow()).toBe('https://roleford.com/?t=page_tag');
  await open(`/?t=${TAG}`, { html });
  await open(`/?t=${LATER}`, { html });
  expect(follow()).toBe(`https://roleford.com/?t=${TAG}`);
  await later();
  expect(follow('auxclick', 1)).toBe(`https://roleford.com/?t=${TAG}`);
});

it('a link copied from the menu carries no tag, before a click and after one', async () => {
  await open(`/?t=${TAG}`, { html: OTHER_SITE });
  expect(follow('auxclick', 2)).toBe('https://roleford.com/');
  follow();
  await later();
  expect(document.querySelector('a')?.getAttribute('href')).toBe('https://roleford.com');
  expect(follow('auxclick', 2)).toBe('https://roleford.com/');
});

it('cleans the address once the router follows it, and not one the visitor has left by then', async () => {
  const replace = vi.spyOn(window.history, 'replaceState');
  window.history.replaceState(null, '', `/orgs?t=${TAG}&own=k1`);
  replace.mockClear();
  act(() => root.render(<VisitTracker key="again" />));
  expect(replace).not.toHaveBeenCalled();
  await later();
  expect(replace).toHaveBeenCalledExactlyOnceWith(null, '', '/orgs');

  window.history.replaceState(null, '', `/orgs?t=${TAG}`);
  act(() => root.render(<VisitTracker key="left" />));
  window.history.pushState(null, '', '/repos');
  await later();
  expect(address()).toBe('/repos');
});

it('is left bare with no tag, and another link always is', async () => {
  await open('/', { html: OTHER_SITE });
  expect(follow()).toBe('https://roleford.com/');
  await open(`/?t=${TAG}`, { html: '<a href="https://github.com/a/b"><b>Code</b></a>' });
  expect(follow()).toBe('https://github.com/a/b');
});

it('reads a tag at the end of the path of a page that names its own', async () => {
  await open('/findings/react-rising-7k2x', { html: '<main data-page-path="/findings/react-rising"></main>' });
  expect(reports()).toEqual([{ t: '7k2x', path: '/findings/react-rising' }]);
  expect(address()).toBe('/findings/react-rising');
});

it("leaves the first visit kept for Contribute's count alone when a badge is followed", async () => {
  window.localStorage.setItem('contribute_first_entry_v1', 'as it was');
  await open('/profile/octocat?b=1', { referrer: 'https://github.com/' });
  expect(reports()).toEqual([{ referrerHost: 'github.com', badge: true, path: '/profile/octocat' }]);
  expect(address()).toBe('/profile/octocat');
  expect(window.localStorage.getItem('contribute_first_entry_v1')).toBe('as it was');
});

it('the first of many tags stays, and an entry from before times were kept is read', async () => {
  window.sessionStorage.setItem('tracked_cta_short_ids_v1', JSON.stringify([TAG]));
  for (let i = 0; i < 55; i += 1) await open(`/?t=tag_${String(i).padStart(4, '0')}`);
  await open(`/?t=${TAG}`, { html: OTHER_SITE });
  expect(reports()).toHaveLength(55);
  expect(JSON.parse(String(window.sessionStorage.getItem('tracked_cta_short_ids_v1')))).toHaveLength(50);
  expect(follow()).toBe(`https://roleford.com/?t=${TAG}`);
});

it('with storage off a tag still reports, and a referrer alone does not', async () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('off');
  });
  await open('/', { referrer: 'https://t.co/x' });
  await open(`/?t=${TAG}`, { referrer: 'https://t.co/x' });
  expect(reports()).toEqual([{ t: TAG, path: '/' }]);
});

describe("the tab's tag after a sign-in", () => {
  const signIn = () => {
    // biome-ignore lint/suspicious/noDocumentCookie: the spec sets the session hint the tracker reads.
    document.cookie = 'has-session=1; Path=/';
  };
  const late = () =>
    (fetchMock.mock.calls as unknown as [string, RequestInit][])
      .filter(([url]) => url === '/api/insight/sign-up')
      .map(([, init]) => JSON.parse(String(init.body)));

  it('is sent once, by the first page with a session, with other pages opened before it', async () => {
    vi.stubEnv('NEXT_PUBLIC_VISIT_REPORTS', 'visits,actions');
    await open(`/?t=${TAG}`);
    await open(`/orgs?t=${LATER}`);
    await open('/profile/octocat');
    expect(late()).toEqual([]);
    signIn();
    await open('/profile/octocat', { referrer: 'https://github.com/' });
    await open('/orgs');
    expect(late()).toEqual([{ tag: TAG, landedAt: expect.any(String) }]);
  });

  it('is not sent by a tab with no tag, nor by one that landed signed in', async () => {
    vi.stubEnv('NEXT_PUBLIC_VISIT_REPORTS', 'visits,actions');
    await open('/');
    signIn();
    await open('/');
    await open(`/?t=${TAG}`);
    window.sessionStorage.clear();
    await open(`/?t=${TAG}`);
    await open('/');
    expect(late()).toEqual([]);
  });

  it('is not sent with that switch off', async () => {
    await open(`/?t=${TAG}`);
    signIn();
    await open('/');
    expect(late()).toEqual([]);
  });
});
