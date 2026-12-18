'use client';

import { Check } from 'lucide-react';
import { useEffect, useRef } from 'react';

import type { ContributeKeyState } from '@/lib/workspace/contribute.types';

/** The parameter a key page is reached with right after a new key is saved over the old one. */
export const KEY_SAVED_PARAM = 'saved';

/**
 * The line on the key page right after a new key is saved over the old one. The Save button is gone with its form, so
 * the focus comes here and a screen reader says it; the parameter leaves the address, so a reload or a bookmark does
 * not say it again. Only a working key is said to run attempts: a key whose credits are used up, or whose spend limit
 * is reached, has its notice say when work starts.
 */
export function KeySaved({ state }: { state: ContributeKeyState }) {
  const line = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    line.current?.focus();
    const url = new URL(window.location.href);
    if (!url.searchParams.has(KEY_SAVED_PARAM)) return;
    url.searchParams.delete(KEY_SAVED_PARAM);
    window.history.replaceState(window.history.state, '', url);
  }, []);

  return (
    <p
      ref={line}
      role="status"
      tabIndex={-1}
      data-key-saved
      className="flex items-center gap-2 text-sm font-semibold text-positive outline-none"
    >
      <Check aria-hidden="true" className="size-4 flex-none" />
      {state === 'VALID' ? 'Your new key is saved. Hosted attempts run on it from now on.' : 'Your new key is saved.'}
    </p>
  );
}
