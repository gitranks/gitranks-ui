'use client';

import { useEffect, useRef } from 'react';

import { takeDealSignIn } from './deal-sign-in';
import type { VisitorPhase } from '@/lib/repo/visitor-phase';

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
