// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const FIRST = 'contribute_first_entry_v1';
const CLICK = 'contribute_last_click_v1';
const STEPS = 'contribute_steps_once_v1';
const DAY = 24 * 60 * 60 * 1000;

const beacon = vi.fn((_path: string, _body: Blob) => true);
/** The edge's answer about the visitor's country. */
const edge = vi.fn<() => Promise<Response>>();
const from = (country: string) => edge.mockImplementation(async () => new Response(`loc=${country}\n`));
let root: Root | undefined;

/** A full page load: the modules start anew, what the tab and the browser hold stays. */
async function load(address: string) {
  await act(async () => root?.unmount());
  vi.resetModules();
  const { ContributeClickTracker } = await import('./contribute-click-tracker');
  window.history.replaceState(null, '', address);
  document.body.innerHTML = '<div id="root"></div><a href="/contribute">Contribute</a>';
  root = createRoot(document.getElementById('root') as HTMLElement);
  await act(async () => root?.render(<ContributeClickTracker />));
}
async function click() {
  const link = document.querySelector('a') as HTMLElement;
  link.addEventListener('click', (event) => event.preventDefault());
  await act(async () => link.click());
}
async function connect() {
  beacon.mockClear();
  const { reportContributeConnect } = await import('@/lib/workspace/click-report');
  reportContributeConnect('agent');
  return JSON.parse(await beacon.mock.calls[0][1].text());
}
const kept = (store: Storage) => [FIRST, CLICK, STEPS].filter((key) => store.getItem(key) !== null);
const entry = (utmSource: string, at = Date.now()) => JSON.stringify({ entry: { utmSource }, at });

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  beacon.mockClear();
  vi.stubGlobal('fetch', edge);
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  Object.defineProperty(navigator, 'sendBeacon', { value: beacon, configurable: true });
});
afterEach(async () => {
  await act(async () => root?.unmount());
  root = undefined;
  vi.useRealTimers();
});

it('from Europe: nothing outlives the tab, what an earlier visit left goes, and the tab still names both', async () => {
  from('DE');
  for (const key of [FIRST, CLICK, STEPS]) localStorage.setItem(key, '[]');
  await load('/?utm_source=post');
  await click();
  expect(beacon).toHaveBeenCalledOnce();
  expect(kept(localStorage)).toEqual([]);
  expect(kept(sessionStorage)).toEqual([FIRST, CLICK]);
  expect(await connect()).toMatchObject({ kind: 'connect', source: 'other', utmSource: 'post' });
  expect(kept(sessionStorage)).toEqual([]);
});

it('elsewhere: both stay in the browser, for a connect in another tab', async () => {
  from('US');
  await load('/?utm_source=post');
  await click();
  expect([kept(localStorage), kept(sessionStorage)]).toEqual([[FIRST, CLICK], []]);
  sessionStorage.clear();
  await load('/');
  expect(await connect()).toMatchObject({ source: 'other', utmSource: 'post' });
  expect(kept(localStorage)).toEqual([]);
  // Used up: the tab's next page does not note its visit again.
  await load('/terms');
  expect(kept(localStorage)).toEqual([]);
});

it('elsewhere: a page left before the country is known loses nothing', async () => {
  edge.mockImplementation(() => new Promise(() => {}));
  await load('/?utm_source=post');
  await click();
  expect([kept(localStorage), kept(sessionStorage)]).toEqual([[], [FIRST, CLICK]]);
  from('US');
  await load('/terms');
  expect([kept(localStorage), kept(sessionStorage)]).toEqual([[FIRST, CLICK], []]);
});

it('elsewhere: one failed lookup removes nothing', async () => {
  localStorage.setItem(FIRST, entry('earlier'));
  from('US');
  edge.mockRejectedValueOnce(new Error('stopped'));
  await load('/');
  expect(kept(localStorage)).toEqual([FIRST]);
  await act(async () => vi.runAllTimersAsync());
  expect(kept(localStorage)).toEqual([FIRST]);
});

it('a country that cannot be read at all counts as Europe', async () => {
  localStorage.setItem(FIRST, entry('earlier'));
  edge.mockRejectedValue(new Error('blocked'));
  await load('/');
  await act(async () => vi.runAllTimersAsync());
  expect(kept(localStorage)).toEqual([]);
});

it('elsewhere: the first tagged visit keeps its place, and a note past 30 days goes', async () => {
  from('US');
  localStorage.setItem(FIRST, entry('earlier'));
  await load('/?utm_source=post');
  expect(localStorage.getItem(FIRST)).toContain('earlier');
  localStorage.setItem(FIRST, entry('earlier', Date.now() - 31 * DAY));
  sessionStorage.clear();
  await load('/');
  expect(kept(localStorage)).toEqual([]);
});
