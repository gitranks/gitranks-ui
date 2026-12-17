/**
 * A short hash of a text (32-bit FNV-1a, in base 36): a share picture's version, so a change to anything it draws is a
 * new address.
 */
export function hashOf(text: string): string {
  let hash = 0x811c9dc5;
  for (let at = 0; at < text.length; at++) {
    hash ^= text.charCodeAt(at);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(36);
}
