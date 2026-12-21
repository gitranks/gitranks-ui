'use client';

import { useRef } from 'react';

/** A dialog the button opens has no trigger to return the focus to: it goes back to the first button in `ref`. */
export function useFocusBack() {
  const ref = useRef<HTMLDivElement>(null);
  const focusBack = (event: Event) => {
    event.preventDefault();
    ref.current?.querySelector('button')?.focus();
  };

  return { ref, focusBack };
}
