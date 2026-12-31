import { firstTimeFor, takeNotes } from './click-notes';
import {
  CLICK_REPORT_PATH,
  type ClickReport,
  type ConnectWay,
  type ContributeSource,
  type Entry,
  type LearnEvent,
} from './click-tracking';
import { visitReportsOn } from '@/lib/env.public';
import { readTabTouch } from '@/lib/tracking/tab-tags';

/** This tab's entry (campaign tags, referrer), kept for the tab so later clicks carry it. */
export const ENTRY_KEY = 'contribute_entry_v1';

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
  const { source, first } = takeNotes();
  // The channel of the first visit that named one, else this tab's.
  const touch = visitReportsOn('actions') ? readTabTouch() : undefined;
  send({
    kind: 'connect',
    path: window.location.pathname,
    target: way,
    source: from ?? source,
    ...(first ?? entryNow()),
    touch,
  });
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
  if (await firstTimeFor(source)) reportContributeStep(source);
}

/**
 * Tells us something of Learn's was shown or clicked on, for visitors without a sign-in too (the pages are served the
 * same to everyone): the event, where, the lesson when there is one, and the page, never who the visitor is. `path`:
 * the page to name in place of this one, where this one would name the visitor (their own profile).
 */
export function reportLearnEvent(event: LearnEvent, lesson?: string, path = window.location.pathname) {
  send({ ...event, path, ...(lesson ? { lesson } : {}) });
}
