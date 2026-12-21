'use client';

import { useEffect } from 'react';

import { scrollToHash } from '@/lib/workspace/shell/scroll-to-hash';

/**
 * Scrolls to the URL's `#section` once the screen that holds it is on the page. A screen streamed in behind Suspense
 * arrives after the browser's (or the router's) jump to the anchor, which then finds nothing and stays at the top.
 */
export function ScrollToHash() {
  useEffect(scrollToHash, []);
  return null;
}
