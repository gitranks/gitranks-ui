import type { Route } from 'next';

import type { FlowSide } from './getting-in';
import { BOOKMARK_KEY, bookmarkOf, keptBookmarks, withoutBookmark } from './getting-in-bookmark';

/** Writes the record, or removes it for null; with storage off or blocked nothing is kept. */
export function store(record: string | null) {
  try {
    if (record) window.localStorage.setItem(BOOKMARK_KEY, record);
    else window.localStorage.removeItem(BOOKMARK_KEY);
  } catch {
    // Storage is off: the flow works without its bookmark.
  }
}

export function stored(): string | null {
  try {
    return window.localStorage.getItem(BOOKMARK_KEY);
  } catch {
    return null;
  }
}

/** The step `side`'s flow was last on in this browser, when there is one under 30 days old. */
export function readFlowBookmark(side: FlowSide): Route | null {
  const record = stored();
  const now = Date.now();
  // Older or broken records are removed as they are found.
  const kept = keptBookmarks(record, now);
  if (kept !== record) store(kept);
  return bookmarkOf(kept, side, now);
}

/** Forgets `side`'s step: its person left the flow into the workspace. */
export function forgetFlowBookmark(side: FlowSide) {
  store(withoutBookmark(stored(), side, Date.now()));
}
