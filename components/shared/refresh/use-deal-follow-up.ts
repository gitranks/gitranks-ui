'use client';

import { useEffect, useRef } from 'react';

import { dealReturnOf, takeDealSignIn } from './deal-sign-in';
import type { VisitorPhase } from '@/lib/repo/visitor-phase';

/**
 * Back from a finished sign-in that started at the deal on this page: the next step comes by itself, once the visitor's
 * state is known, and once a page. A sign-in given up at GitHub takes none, signed out or still signed in: its mark is
 * dropped. What the return added to the address is taken off first, so a reload or a shared link carries nothing.
 */
export function useDealFollowUp(page: string, phase: VisitorPhase, onBack: () => void) {
  const followedUp = useRef(false);

  useEffect(() => {
    if (followedUp.current || phase === 'wait') {
      return;
    }
    followedUp.current = true;
    const { returned, cleaned } = dealReturnOf(window.location.href);
    if (returned !== null) {
      window.history.replaceState(null, '', cleaned);
    }
    if (takeDealSignIn(page, Date.now(), returned) && phase === 'ready') {
      onBack();
    }
  });
}
