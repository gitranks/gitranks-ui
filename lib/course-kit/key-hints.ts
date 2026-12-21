/** The rule, pure: hints show for a fine main pointer, or once a real key was pressed. */
export const keyHintsOf = ({ finePointer, keyPressed }: { finePointer: boolean; keyPressed: boolean }): boolean =>
  finePointer || keyPressed;

/**
 * A key a keyboard pressed, not a phone's on-screen one: typed outside a field (an on-screen keyboard only opens for
 * one), and a key the browser can name (Android's on-screen keyboards send "Unidentified").
 */
export function isRealKey(event: Pick<KeyboardEvent, 'isTrusted' | 'key' | 'target'>): boolean {
  if (!event.isTrusted || !event.key || event.key === 'Unidentified') return false;
  const target = event.target as HTMLElement | null;
  if (!target || typeof target.closest !== 'function') return true;
  return !target.closest(
    'input, textarea, select, [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"]',
  );
}
