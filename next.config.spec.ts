import { hasLocalMatch } from 'next/dist/shared/lib/match-local-pattern';
import { describe, expect, it } from 'vitest';

import nextConfig from './next.config';

describe('the image optimizer', () => {
  it.each([
    `/pictures/${'ab'.repeat(32)}.png`,
    `/pictures/${'ab'.repeat(32)}.jpg`,
    '/pictures/',
    '/api/avatar/octocat',
    '/mark.svg',
  ])('takes no file of ours: %s', (address) => {
    // No list at all would let every one through.
    expect(nextConfig.images?.localPatterns).toBeDefined();
    expect(hasLocalMatch(nextConfig.images?.localPatterns, address)).toBe(false);
  });
});
