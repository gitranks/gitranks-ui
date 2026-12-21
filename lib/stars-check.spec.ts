import { describe, expect, it } from 'vitest';

import { hasStarsNotCounted, repoStarsNotCountedText, totalStarsNotCountedText } from './stars-check';

describe('hasStarsNotCounted', () => {
  it('holds only with stars not counted and a GitHub count', () => {
    expect(hasStarsNotCounted({ notCounted: 206, githubStars: 219 })).toBe(true);
    expect(hasStarsNotCounted({ notCounted: 0, githubStars: 219 })).toBe(false);
    expect(hasStarsNotCounted({ notCounted: 206, githubStars: null })).toBe(false);
    expect(hasStarsNotCounted(null)).toBe(false);
    expect(hasStarsNotCounted(undefined)).toBe(false);
  });
});

describe('the hover copy', () => {
  it('says repository or repositories, star or stars', () => {
    expect(totalStarsNotCountedText({ stars: 6_500, repositories: 1 })).toBe(
      '6,500 stars from suspected fake accounts on 1 repository aren’t counted.',
    );
    expect(totalStarsNotCountedText({ stars: 12_000, repositories: 3 })).toBe(
      '12,000 stars from suspected fake accounts on 3 repositories aren’t counted.',
    );
    expect(totalStarsNotCountedText({ stars: 1, repositories: 1 })).toBe(
      '1 star from suspected fake accounts on 1 repository isn’t counted.',
    );
    expect(repoStarsNotCountedText(1, 14)).toBe('1 star from suspected fake accounts isn’t counted. GitHub shows 14.');
  });
});
