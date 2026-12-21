'use client';

import { useEffect, useRef } from 'react';

import type { ViewerRead } from '@/components/daily-updates/use-daily-updates-viewer';
import { takeDealSignIn } from '@/components/refresh-dialogs/deal-sign-in';

/** Whether the visitor's state is known yet: still read, settled signed out, or settled. */
type VisitorPhase = 'wait' | 'signed-out' | 'ready';

/** The phase on a page anyone can pick: signed in, it waits for the visitor's daily updates. */
export function visitorPhaseOf(
  status: 'loading' | 'authenticated' | 'unauthenticated',
  login: string | null | undefined,
  read: ViewerRead,
): VisitorPhase {
  if (status === 'loading' || (login && read !== 'done')) {
    return 'wait';
  }
  return status === 'unauthenticated' ? 'signed-out' : 'ready';
}

/**
 * Back from a sign-in that started at the deal on this page: the next step comes by itself, once the visitor's state is
 * known, and once a page. Back signed out (the sign-in was given up), the mark is dropped, so a later sign-in takes no
 * step by itself.
 */
export function useDealFollowUp(page: string, phase: VisitorPhase, onBack: () => void) {
  const followedUp = useRef(false);

  useEffect(() => {
    if (followedUp.current || phase === 'wait') {
      return;
    }
    followedUp.current = true;
    if (takeDealSignIn(page, Date.now()) && phase === 'ready') {
      onBack();
    }
  });
}
