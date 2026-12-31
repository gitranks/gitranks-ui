'use client';

import { useEffect } from 'react';

import { isLinkTag, taggedLinkOf } from '@/lib/tracking/link-tag';
import { keepTabTag, readTabTags, takeFirstPage } from '@/lib/tracking/tab-tags';
import { pageVisitOf, VISIT_REPORT_PATH, type VisitReport } from '@/lib/tracking/visit-report';

/** Not a beacon: a beacon's answer cannot be relied on to set the cookie. */
function send(report: VisitReport) {
  void fetch(VISIT_REPORT_PATH, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(report),
    keepalive: true,
  }).catch(() => {
    // A count lost is not worth an error on the page.
  });
}

/** What a page may say of itself on one of its elements: its own path, and the tag its links to our other site carry. */
const pageFact = (name: 'data-page-path' | 'data-page-tag') =>
  document.querySelector(`[${name}]`)?.getAttribute(name) ?? null;

/**
 * Puts the address without our own marks in the address bar. A moment later than the effect: the router follows an
 * address changed by a script only once its own effects have run, and would bring the old one back.
 */
function showAddress(address: string) {
  const loaded = window.location.href;
  window.setTimeout(() => {
    if (window.location.href === loaded) window.history.replaceState(null, '', address);
  });
}

/**
 * Reports how a visit began, from the browser, so pages served from a shared cache count too: the tag of the post that
 * was followed, and, on the tab's first page alone, the site the visitor came from. Takes our own marks out of the
 * address bar. A link to roleford.com is followed with the tag this tab first came with, else the page's own.
 */
export function VisitTracker() {
  useEffect(() => {
    const { report, cleanAddress } = pageVisitOf({
      href: window.location.href,
      referrer: document.referrer,
      firstPage: takeFirstPage(),
      reported: readTabTags().map(({ tag }) => tag),
      webdriver: navigator.webdriver === true,
      pagePath: pageFact('data-page-path'),
    });
    if (report) send(report);
    if (report?.t) keepTabTag(report.t, new Date());
    if (cleanAddress !== null) showAddress(cleanAddress);

    const onClick = (event: MouseEvent) => {
      // `auxclick` is also the right button (a menu, to copy the link): only the middle one opens it.
      if (event.type === 'auxclick' && event.button !== 1) return;
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest('a[href]');
      const tag = readTabTags()[0]?.tag ?? pageFact('data-page-tag');
      if (!(link instanceof HTMLAnchorElement) || !isLinkTag(tag)) return;
      const tagged = taggedLinkOf(link.href, tag);
      if (!tagged) return;
      // For this one opening: a link copied later is the page's own.
      const own = link.getAttribute('href') ?? '';
      link.href = tagged;
      window.setTimeout(() => link.setAttribute('href', own));
    };
    // Capture: a handler that stops the event on its way up must not hide it.
    document.addEventListener('click', onClick, true);
    document.addEventListener('auxclick', onClick, true);
    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('auxclick', onClick, true);
    };
  }, []);

  return null;
}
