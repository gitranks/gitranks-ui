import { createPublicKey } from 'node:crypto';

import { describe, expect, it } from 'vitest';

import { PINNED_PUBLIC_KEYS } from './signing-keys';

describe('PINNED_PUBLIC_KEYS', () => {
  it.each(Object.entries(PINNED_PUBLIC_KEYS))('%s is a P-256 public key under a gitranks-ui-<n> kid', (kid, pem) => {
    expect(kid).toMatch(/^gitranks-ui-[1-9]\d{0,5}$/);
    const key = createPublicKey(pem);
    expect(key.type).toBe('public');
    expect(key.asymmetricKeyType).toBe('ec');
    expect(key.asymmetricKeyDetails?.namedCurve).toBe('prime256v1');
  });

  it('pins the key the server signs with today', () => {
    expect(Object.keys(PINNED_PUBLIC_KEYS)).toContain('gitranks-ui-1');
  });
});
