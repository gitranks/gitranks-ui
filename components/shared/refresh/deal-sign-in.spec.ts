import { describe, expect, it } from 'vitest';

import {
  DEAL_SIGN_IN_TTL,
  dealPageOf,
  dealReturnOf,
  dealReturnPathOf,
  keepDealSignIn,
  takeDealSignIn,
} from './deal-sign-in';

const NOW = Date.parse('2026-11-15T12:00:00Z');
/** What the address of a finished sign-in started at NOW carries. */
const BACK = String(NOW);

const memoryStorage = () => {
  const items = new Map<string, string>();
  const storage = {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  } as Storage;
  return { items, of: () => storage };
};

const refusing = () => {
  throw new Error('SecurityError');
};

describe('the deal sign-in mark', () => {
  it('names a page in any letter case', () => {
    expect(dealPageOf('profile', 'Octo-Dev')).toBe('profile:octo-dev');
    expect(dealPageOf('repo', 'Acme/FastQueue')).toBe('repo:acme/fastqueue');
  });

  it('is taken once, on the page it was kept for', () => {
    const storage = memoryStorage();
    keepDealSignIn('profile:octo-dev', NOW, storage.of);

    expect(takeDealSignIn('profile:octo-dev', NOW + 60_000, BACK, storage.of)).toBe(true);
    expect(takeDealSignIn('profile:octo-dev', NOW + 60_000, BACK, storage.of)).toBe(false);
  });

  it.each([
    ['no return', null],
    ['the return of an earlier sign-in', String(NOW - 60_000)],
  ])('is dropped and does not count on %s: the sign-in was given up', (_, returned) => {
    const storage = memoryStorage();
    keepDealSignIn('repo:acme/fastqueue', NOW, storage.of);

    expect(takeDealSignIn('repo:acme/fastqueue', NOW, returned, storage.of)).toBe(false);
    expect(storage.items.size).toBe(0);
  });

  it('returns to the same page with its time in the address, which comes off again', () => {
    const path = dealReturnPathOf('https://gitranks.com/repo/acme/fastqueue?tab=stars#chart', NOW);
    expect(path).toBe(`/repo/acme/fastqueue?tab=stars&signed-in=${NOW}#chart`);
    expect(dealReturnOf(`https://gitranks.com${path}`)).toEqual({
      returned: BACK,
      cleaned: '/repo/acme/fastqueue?tab=stars#chart',
    });
    expect(dealReturnOf('https://gitranks.com/repo/acme/fastqueue').returned).toBeNull();
  });

  it('stays for its own page when another page reads it', () => {
    const storage = memoryStorage();
    keepDealSignIn('repo:acme/fastqueue', NOW, storage.of);

    expect(takeDealSignIn('profile:octo-dev', NOW, BACK, storage.of)).toBe(false);
    expect(takeDealSignIn('repo:acme/fastqueue', NOW, BACK, storage.of)).toBe(true);
  });

  it('drops an old or broken mark, whichever page reads it', () => {
    const storage = memoryStorage();
    keepDealSignIn('repo:acme/fastqueue', NOW, storage.of);
    expect(takeDealSignIn('profile:octo-dev', NOW + DEAL_SIGN_IN_TTL + 1, BACK, storage.of)).toBe(false);
    expect(storage.items.size).toBe(0);

    storage.items.set('daily-updates-deal', '{not json');
    expect(takeDealSignIn('profile:octo-dev', NOW, BACK, storage.of)).toBe(false);
    expect(storage.items.size).toBe(0);

    storage.items.set('daily-updates-deal', JSON.stringify({ page: 'profile:octo-dev', at: NOW + 60_000 }));
    expect(takeDealSignIn('profile:octo-dev', NOW, String(NOW + 60_000), storage.of)).toBe(false);
  });

  it('keeps and takes nothing, with no error, when storage refuses', () => {
    expect(() => keepDealSignIn('profile:octo-dev', NOW, refusing)).not.toThrow();
    expect(takeDealSignIn('profile:octo-dev', NOW, BACK, refusing)).toBe(false);
  });
});
