import { describe, expect, it } from 'vitest';

import { hasStarsNotCounted } from './stars-check';

describe('hasStarsNotCounted', () => {
  it('holds only with stars not counted and a GitHub count', () => {
    expect(hasStarsNotCounted({ notCounted: 206, githubStars: 219 })).toBe(true);
    expect(hasStarsNotCounted({ notCounted: 0, githubStars: 219 })).toBe(false);
    expect(hasStarsNotCounted({ notCounted: 206, githubStars: null })).toBe(false);
    expect(hasStarsNotCounted(null)).toBe(false);
    expect(hasStarsNotCounted(undefined)).toBe(false);
  });
});
