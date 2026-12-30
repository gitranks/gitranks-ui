'use client';

import { useEffect } from 'react';

import { analyticsCookieRemovals } from '@/lib/shell/old-analytics-cookies';

/** Removes the cookies Google Analytics left in the browser while the site used it. They would last up to two years. */
export function OldAnalyticsCookies() {
  useEffect(() => {
    for (const removal of analyticsCookieRemovals(document.cookie, window.location.hostname)) {
      // biome-ignore lint/suspicious/noDocumentCookie: the Cookie Store API is not in every browser we serve.
      document.cookie = removal;
    }
  }, []);

  return null;
}
