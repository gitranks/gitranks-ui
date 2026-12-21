import { useEffect, useRef } from 'react';

/** A sent page's heading takes the focus the replaced form had, so a screen reader hears what happened. */
export function useFocusOnMount<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => ref.current?.focus(), []);
  return ref;
}
