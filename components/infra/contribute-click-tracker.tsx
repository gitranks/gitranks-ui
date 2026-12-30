'use client';

import { useEffect } from 'react';

import { isOutsideEurope } from '@/lib/visitor-region/browser-region';
import { ENTRY_KEY, entryNow, FIRST_ENTRY_KEY, forgetNotes, LAST_CLICK_KEY, send } from '@/lib/workspace/click-report';
import {
  CONTRIBUTE_SOURCE_ATTR,
  clickOf,
  type Entry,
  entryOf,
  firstEntryOf,
  isFlowSource,
  isLanding,
  isStepSource,
  namesChannel,
} from '@/lib/workspace/click-tracking';

/**
 * Keeps the entry as the browser's first one, unless a recent one is on record already. A tagged visit (a campaign, or
 * Product Hunt's `ref`) takes the place of one that only had another site: most visits come from GitHub, and a launch
 * post would otherwise never get the credit for a visitor who had once followed a README link.
 */
function keepFirstEntry(entry: Entry) {
  if (!namesChannel(entry)) return;
  const tagged = (value: Entry) => Boolean(value.utmSource || value.utmCampaign);
  try {
    const stored = firstEntryOf(window.localStorage.getItem(FIRST_ENTRY_KEY), Date.now());
    if (stored && (tagged(stored) || !tagged(entry))) return;
    window.localStorage.setItem(FIRST_ENTRY_KEY, JSON.stringify({ entry, at: Date.now() }));
  } catch {
    // Storage is off: a connect is read by the tab's own entry.
  }
}

/**
 * The tab's entry: read from storage, or worked out on its first page and stored (`fresh`). `landing`: this page began a
 * visit, not a tab opened from one of our own pages (its referrer is ours) and not a page shown with storage off, where
 * a return from sign-in would look like a new visit (only a tagged address counts then).
 */
function readEntry(): { entry: Entry; landing: boolean; fresh: boolean } {
  const read = () =>
    entryOf(window.location.pathname, window.location.search, document.referrer, window.location.origin);
  const fromUs = () => {
    try {
      return Boolean(document.referrer) && new URL(document.referrer).origin === window.location.origin;
    } catch {
      return false;
    }
  };
  try {
    const stored = window.sessionStorage.getItem(ENTRY_KEY);
    if (stored) return { entry: JSON.parse(stored) as Entry, landing: false, fresh: false };
  } catch {
    const entry = read();
    return { entry, landing: Boolean(entry.utmSource || entry.utmCampaign), fresh: false };
  }
  const entry = read();
  try {
    window.sessionStorage.setItem(ENTRY_KEY, JSON.stringify(entry));
  } catch {
    // Storage is full: the entry is still good for this page.
  }
  return { entry, landing: !fromUs(), fresh: true };
}

/**
 * Counts the steps into Contribute, from the browser, so pages served from a shared cache count too: a visit that
 * starts on one of Contribute's pages, and every click on a link or button marked with `contributeSource()` or on any
 * other link to Contribute. No cookie is set and nothing about the visitor is sent beyond the page, the mark, the
 * campaign tags of the address and the site the visit came from. The first entry and the last click, for a later
 * connect, outlive the tab only outside Europe.
 */
export function ContributeClickTracker() {
  useEffect(() => {
    const { entry, landing, fresh } = readEntry();
    void isOutsideEurope().then((outside) => {
      if (!outside) forgetNotes();
      else if (fresh) keepFirstEntry(entry);
    });
    // Not a page that answered 404: a closed page of Contribute keeps its address.
    if (landing && isLanding(window.location.pathname, entry) && !document.querySelector('[data-not-found]')) {
      send({ kind: 'landing', path: window.location.pathname, ...entry });
    }

    const onClick = (event: MouseEvent) => {
      // `auxclick` is also the right button (a menu, to copy the link): only the middle one opens it.
      if (event.type === 'auxclick' && event.button !== 1) return;
      if (!(event.target instanceof Element)) return;
      const clicked = event.target.closest('a[href], button');
      if (!clicked) return;
      const click = clickOf({
        own: clicked.getAttribute(CONTRIBUTE_SOURCE_ATTR),
        around: clicked.closest(`[${CONTRIBUTE_SOURCE_ATTR}]`)?.getAttribute(CONTRIBUTE_SOURCE_ATTR),
        href: clicked.getAttribute('href'),
        pagePath: window.location.pathname,
        origin: window.location.origin,
      });
      if (!click) return;

      const path = window.location.pathname;
      send({ kind: 'click', path, ...click, ...entryNow() });
      // A step of a flow, or on the way to a first pull request, is counted, but the connect keeps naming the click
      // that led in.
      if (isFlowSource(click.source) || isStepSource(click.source)) return;
      const note = JSON.stringify({ source: click.source, path, at: Date.now() });
      void isOutsideEurope().then((outside) => {
        try {
          (outside ? window.localStorage : window.sessionStorage).setItem(LAST_CLICK_KEY, note);
        } catch {
          // Storage is off: the click is counted, a later connect just cannot name it.
        }
      });
    };

    // Capture: a handler that stops the event on its way up must not hide the click. `auxclick` is the middle button.
    document.addEventListener('click', onClick, true);
    document.addEventListener('auxclick', onClick, true);
    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('auxclick', onClick, true);
    };
  }, []);

  return null;
}
