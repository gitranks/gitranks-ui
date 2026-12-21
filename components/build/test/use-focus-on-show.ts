'use client';

import { useEffect, useRef } from 'react';

/** A heading that takes the focus once it shows, so a screen reader starts there. */
export function useFocusOnShow<T extends HTMLElement>(shown: boolean) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (shown) ref.current?.focus({ preventScroll: true });
  }, [shown]);
  return ref;
}
