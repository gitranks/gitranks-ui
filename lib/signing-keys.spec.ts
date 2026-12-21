import { createPublicKey } from 'node:crypto';

import { describe, expect, it } from 'vitest';

import { API_PUBLIC_KEYS, PINNED_PUBLIC_KEYS } from './signing-keys';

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

describe('API_PUBLIC_KEYS', () => {
  it.each(Object.entries(API_PUBLIC_KEYS))('%s is a P-256 public key under a gitranks-<n> kid', (kid, pem) => {
    expect(kid).toMatch(/^gitranks-[1-9]\d{0,5}$/);
    const key = createPublicKey(pem);
    expect(key.type).toBe('public');
    expect(key.asymmetricKeyType).toBe('ec');
    expect(key.asymmetricKeyDetails?.namedCurve).toBe('prime256v1');
  });

  it("holds none of this server's own keys", () => {
    expect(Object.keys(API_PUBLIC_KEYS)).toContain('gitranks-1');
    const own = new Set(Object.values(PINNED_PUBLIC_KEYS));
    expect(Object.values(API_PUBLIC_KEYS).filter((pem) => own.has(pem))).toEqual([]);
  });
});
