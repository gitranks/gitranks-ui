import { describe, expect, it } from 'vitest';

import { hashOf } from './version-hash';

describe('hashOf', () => {
  it('is the 32-bit FNV-1a hash in base 36', () => {
    expect(hashOf('')).toBe((0x811c9dc5).toString(36));
    expect(hashOf('a')).toBe((0xe40c292c).toString(36));
    expect(hashOf('foobar')).toBe((0xbf9cf968).toString(36));
  });

  it('is stable and changes with the text', () => {
    expect(hashOf('card|1|2')).toBe(hashOf('card|1|2'));
    expect(hashOf('card|1|2')).not.toBe(hashOf('card|1|3'));
  });

  it('is short: at most seven base-36 digits', () => {
    for (const text of ['', 'x', 'a much longer text, with every field of a picture in it'.repeat(20)]) {
      expect(hashOf(text)).toMatch(/^[0-9a-z]{1,7}$/);
    }
  });
});
