import { describe, expect, it } from 'vitest';

import { isProfileOwner } from './profile-owner';

describe('who a profile belongs to', () => {
  it('is the signed-in owner alone, whatever the case of the login', () => {
    expect(isProfileOwner('octocat', 'octocat')).toBe(true);
    expect(isProfileOwner('OctoCat', 'octocat ')).toBe(true);
    expect(isProfileOwner('someone', 'octocat')).toBe(false);
    expect(isProfileOwner(undefined, 'octocat')).toBe(false);
    expect(isProfileOwner('octocat', null)).toBe(false);
    expect(isProfileOwner('', '')).toBe(false);
  });
});
