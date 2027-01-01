'use client';

import { useEffect } from 'react';

import { hasSessionHint } from '@/lib/auth/session-hint';
import { visitReportsOn } from '@/lib/env.public';
import { isLinkTag, taggedLinkOf } from '@/lib/tracking/link-tag';
import { keepTabTag, readTabTags, readTabTouch, takeFirstPage, takeSignInPage } from '@/lib/tracking/tab-tags';
import { pageVisitOf, SIGN_UP_TOUCH_PATH, VISIT_REPORT_PATH } from '@/lib/tracking/visit-report';

/** Not a beacon: a beacon's answer cannot be relied on to set the cookie. */
function send(path: string, report: object) {
  void fetch(path, {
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
    const firstPage = takeFirstPage();
    const { report, cleanAddress } = pageVisitOf({
      href: window.location.href,
      referrer: document.referrer,
      firstPage,
      reported: readTabTags().map(({ tag }) => tag),
      webdriver: navigator.webdriver === true,
      pagePath: pageFact('data-page-path'),
    });
    if (report) send(VISIT_REPORT_PATH, report);
    if (report?.t) keepTabTag(report.t, new Date());
    if (cleanAddress !== null) showAddress(cleanAddress);

    // The tab came by a post and has just signed in: only the tab can say so where no cookie is kept (in Europe, or with
    // a privacy signal). The route takes it for a new user alone, and leaves it where the cookie has said it.
    if (visitReportsOn('actions') && takeSignInPage(firstPage, hasSessionHint(document.cookie))) {
      const touch = readTabTouch();
      if (touch) send(SIGN_UP_TOUCH_PATH, touch);
    }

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
