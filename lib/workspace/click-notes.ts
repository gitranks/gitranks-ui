import { type Entry, firstEntryOf, lastClickOf, namesChannel } from './click-tracking';
import { isOutsideEurope } from '@/lib/visitor-region/browser-region';

/*
 * What a later connect is counted with: the last click into Contribute, and the first visit that came from a channel
 * (tags or another site). Each is noted in the tab at once, so a page left early loses nothing, and moves to the browser,
 * for 30 days, once the visitor is known to be outside Europe. From Europe it stays in the tab.
 */

const LAST_CLICK_KEY = 'contribute_last_click_v1';
const FIRST_ENTRY_KEY = 'contribute_first_entry_v1';
/** The steps counted once for this browser (`firstTimeFor`). */
const ONCE_KEY = 'contribute_steps_once_v1';

const isTagged = (entry: Entry) => Boolean(entry.utmSource || entry.utmCampaign);

/**
 * Whether a later visit takes the first one's place. A tagged one (a campaign, or Product Hunt's `ref`) does when the
 * first only had another site: most visits come from GitHub, and a launch post would otherwise never get the credit for
 * a visitor who had once followed a README link.
 */
const isReplaced = (kept: Entry | null, later: Entry | null) =>
  Boolean(later && (!kept || (isTagged(later) && !isTagged(kept))));

/** Moves the tab's notes to the browser, where they last; what is there past its time goes. */
function moveToBrowser(now: number) {
  const { localStorage: browser, sessionStorage: tab } = window;
  const click = tab.getItem(LAST_CLICK_KEY);
  if (click) browser.setItem(LAST_CLICK_KEY, click);
  const entry = tab.getItem(FIRST_ENTRY_KEY);
  if (entry && isReplaced(firstEntryOf(browser.getItem(FIRST_ENTRY_KEY), now), firstEntryOf(entry, now)))
    browser.setItem(FIRST_ENTRY_KEY, entry);
  for (const key of [LAST_CLICK_KEY, FIRST_ENTRY_KEY]) tab.removeItem(key);
  if (!lastClickOf(browser.getItem(LAST_CLICK_KEY), now)) browser.removeItem(LAST_CLICK_KEY);
  if (!firstEntryOf(browser.getItem(FIRST_ENTRY_KEY), now)) browser.removeItem(FIRST_ENTRY_KEY);
}

/** Puts the notes where this visitor's may be: in the browser outside Europe, else in the tab alone. */
export async function settleNotes(): Promise<void> {
  const outside = await isOutsideEurope();
  try {
    if (outside) moveToBrowser(Date.now());
    else for (const key of [LAST_CLICK_KEY, FIRST_ENTRY_KEY, ONCE_KEY]) window.localStorage.removeItem(key);
  } catch {
    // Storage is off or full: a connect is read by what the tab has.
  }
}

function noteInTab(key: string, note: object) {
  try {
    window.sessionStorage.setItem(key, JSON.stringify({ ...note, at: Date.now() }));
  } catch {
    // Storage is off: the click or the visit is counted, a later connect just cannot name it.
  }
}

/** Notes how the tab's visit began, when a channel brought it. For its first page: a connect uses the note up. */
export function noteFirstEntry(entry: Entry) {
  if (namesChannel(entry)) noteInTab(FIRST_ENTRY_KEY, { entry });
}

export function noteLastClick(source: string, path: string) {
  noteInTab(LAST_CLICK_KEY, { source, path });
  void settleNotes();
}

/** What a connect is counted with, removed as it is read: the next one is another's. */
export function takeNotes(): { source?: string; first?: Entry } {
  const now = Date.now();
  try {
    const { localStorage: browser, sessionStorage: tab } = window;
    // A click still in the tab is the later one.
    const click = lastClickOf(tab.getItem(LAST_CLICK_KEY), now) ?? lastClickOf(browser.getItem(LAST_CLICK_KEY), now);
    const [kept, later] = [browser, tab].map((store) => firstEntryOf(store.getItem(FIRST_ENTRY_KEY), now));
    for (const store of [browser, tab]) {
      store.removeItem(LAST_CLICK_KEY);
      store.removeItem(FIRST_ENTRY_KEY);
    }
    return { source: click?.source, first: (isReplaced(kept, later) ? later : kept) ?? undefined };
  } catch {
    // Storage is off: a connect with no click or first visit on record.
    return {};
  }
}

/** Whether `step` is counted here for the first time, in this browser, or from Europe in this tab. Yes with storage off. */
export async function firstTimeFor(step: string): Promise<boolean> {
  const outside = await isOutsideEurope();
  try {
    const store = outside ? window.localStorage : window.sessionStorage;
    const done: unknown = JSON.parse(store.getItem(ONCE_KEY) ?? '[]');
    const list = Array.isArray(done) ? done.filter((item): item is string => typeof item === 'string') : [];
    if (list.includes(step)) return false;
    store.setItem(ONCE_KEY, JSON.stringify([...list, step]));
  } catch {
    // Storage is off: counted each time.
  }
  return true;
}
