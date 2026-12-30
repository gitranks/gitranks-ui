// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const FIRST = 'contribute_first_entry_v1';
const CLICK = 'contribute_last_click_v1';
const STEPS = 'contribute_steps_once_v1';

const { region } = vi.hoisted(() => ({ region: { outside: Promise.resolve(false) } }));
vi.mock('@/lib/visitor-region/browser-region', () => ({ isOutsideEurope: () => region.outside }));
const { ContributeClickTracker } = await import('./contribute-click-tracker');
const { reportContributeConnect } = await import('@/lib/workspace/click-report');

const beacon = vi.fn((_path: string, _body: Blob) => true);
let root: Root;

/** The first page of a visit from a post, and a click on a link to Contribute. */
async function visit() {
  window.history.replaceState(null, '', '/?utm_source=post');
  document.body.innerHTML = '<div id="root"></div><a href="/contribute">Contribute</a>';
  root = createRoot(document.getElementById('root') as HTMLElement);
  await act(async () => root.render(<ContributeClickTracker />));
  const link = document.querySelector('a') as HTMLElement;
  link.addEventListener('click', (event) => event.preventDefault());
  await act(async () => link.click());
}
const kept = (store: Storage) => [FIRST, CLICK, STEPS].filter((key) => store.getItem(key) !== null);
const sent = () => Promise.all(beacon.mock.calls.map(async ([, body]) => JSON.parse(await body.text())));

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  beacon.mockClear();
  Object.defineProperty(navigator, 'sendBeacon', { value: beacon, configurable: true });
});
afterEach(async () => act(async () => root.unmount()));

it('from Europe: the click is counted, nothing outlives the tab, and what an earlier visit left goes', async () => {
  region.outside = Promise.resolve(false);
  for (const key of [FIRST, CLICK, STEPS]) localStorage.setItem(key, '[]');
  await visit();
  expect(kept(localStorage)).toEqual([]);
  expect(kept(sessionStorage)).toEqual([CLICK]);
  reportContributeConnect('agent');
  // A connect in the same tab still names the click and the post.
  expect(await sent()).toEqual([
    { kind: 'click', path: '/', source: 'other', target: '/contribute', utmSource: 'post' },
    { kind: 'connect', path: '/', target: 'agent', source: 'other', utmSource: 'post' },
  ]);
  expect(kept(sessionStorage)).toEqual([]);
});

it('elsewhere: the first entry and the last click stay in the browser', async () => {
  region.outside = Promise.resolve(true);
  await visit();
  expect(kept(localStorage)).toEqual([FIRST, CLICK]);
  expect(kept(sessionStorage)).toEqual([]);
});

it('before the country is known nothing is kept', async () => {
  region.outside = new Promise(() => {});
  await visit();
  expect([kept(localStorage), kept(sessionStorage)]).toEqual([[], []]);
  expect(beacon).toHaveBeenCalledOnce();
});
