import {
  CLICK_REPORT_PATH,
  type ClickReport,
  type ConnectWay,
  type ContributeSource,
  type Entry,
  firstEntryOf,
  type LearnEvent,
  lastClickOf,
} from './click-tracking';
import { isOutsideEurope } from '@/lib/visitor-region/browser-region';

/** This tab's entry (campaign tags, referrer), kept for the tab so later clicks carry it. */
export const ENTRY_KEY = 'contribute_entry_v1';
/** The last click into Contribute, kept so a later connect can name it: in this browser, from Europe in the tab alone. */
export const LAST_CLICK_KEY = 'contribute_last_click_v1';
/** The steps counted once for this browser (`reportContributeStepOnce`). */
const ONCE_KEY = 'contribute_steps_once_v1';
/** The first visit that came from a channel (tags or another site), kept so a later connect can name it. */
export const FIRST_ENTRY_KEY = 'contribute_first_entry_v1';

/** Removes every note above that outlives the tab, for a visitor from Europe. */
export function forgetNotes() {
  try {
    for (const key of [LAST_CLICK_KEY, FIRST_ENTRY_KEY, ONCE_KEY]) window.localStorage.removeItem(key);
  } catch {
    // Storage is off: nothing is kept.
  }
}

/** Sends one report. */
export function send(report: ClickReport) {
  try {
    const body = JSON.stringify(report);
    if (typeof navigator.sendBeacon === 'function') {
      if (navigator.sendBeacon(CLICK_REPORT_PATH, new Blob([body], { type: 'application/json' }))) return;
    }
    void fetch(CLICK_REPORT_PATH, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Counting never gets in the way of the click.
  }
}

export const entryNow = (): Entry => {
  try {
    return JSON.parse(window.sessionStorage.getItem(ENTRY_KEY) ?? '{}') as Entry;
  } catch {
    return {};
  }
};

/**
 * Tells us a key or an agent was just connected, with the click into Contribute this browser remembers, so the count
 * of clicks can say how many led somewhere. `from`: the place the connect was made, named in place of that click (a
 * connect on Learn's start page, not the Start that led there).
 */
export function reportContributeConnect(way: ConnectWay, from?: ContributeSource) {
  let source: string | undefined = from;
  let first: Entry | null = null;
  try {
    first = firstEntryOf(window.localStorage.getItem(FIRST_ENTRY_KEY), Date.now());
    window.localStorage.removeItem(FIRST_ENTRY_KEY);
    for (const store of [window.localStorage, window.sessionStorage]) {
      source ??= lastClickOf(store.getItem(LAST_CLICK_KEY), Date.now())?.source;
      store.removeItem(LAST_CLICK_KEY);
    }
  } catch {
    // Storage is off: a connect with no click or first visit on record.
  }
  // The channel of the first visit that named one, else this tab's.
  send({ kind: 'connect', path: window.location.pathname, target: way, source, ...(first ?? entryNow()) });
}

/**
 * Tells us of a step on the way to a first pull request that is no click on a marked control: the Contribute sign set,
 * Approve and send pressed by its key or its button, GitHub's permission asked for. Counted as a click from `source` on
 * this page, never remembered for a later connect.
 */
export function reportContributeStep(source: ContributeSource) {
  send({ kind: 'click', path: window.location.pathname, source, ...entryNow() });
}

/**
 * A step counted once for this browser (the Contribute sign set): a page drawn again from stale data, or open in two
 * tabs, does not count it again. From Europe it is once for the tab. With storage off it is counted each time.
 */
export async function reportContributeStepOnce(source: ContributeSource): Promise<void> {
  const outside = await isOutsideEurope();
  try {
    const store = outside ? window.localStorage : window.sessionStorage;
    const done: unknown = JSON.parse(store.getItem(ONCE_KEY) ?? '[]');
    const list = Array.isArray(done) ? done.filter((item): item is string => typeof item === 'string') : [];
    if (list.includes(source)) return;
    store.setItem(ONCE_KEY, JSON.stringify([...list, source]));
  } catch {
    // Storage is off: counted each time.
  }
  reportContributeStep(source);
}

/**
 * Tells us something of Learn's was shown or clicked on, for visitors without a sign-in too (the pages are served the
 * same to everyone): the event, where, the lesson when there is one, and the page, never who the visitor is. `path`:
 * the page to name in place of this one, where this one would name the visitor (their own profile).
 */
export function reportLearnEvent(event: LearnEvent, lesson?: string, path = window.location.pathname) {
  send({ ...event, path, ...(lesson ? { lesson } : {}) });
}
