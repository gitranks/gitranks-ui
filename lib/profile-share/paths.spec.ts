import { describe, expect, it } from 'vitest';

import {
  isProfileCardPath,
  isSharedProfilePath,
  profileCardPath,
  profileSharePath,
  sharedChoiceOf,
  sharedProfileRewriteOf,
} from './paths';

const rewriteOf = (address: string) => {
  const { pathname, searchParams } = new URL(address, 'https://example.test');
  return sharedProfileRewriteOf(pathname, searchParams);
};

describe("the addresses of a profile's share picture", () => {
  it('leave out the automatic lead and light', () => {
    expect(profileCardPath('octocat')).toBe('/profile/octocat/card.png');
    expect(profileCardPath('octocat', { theme: 'light' }, 'abc')).toBe('/profile/octocat/card.png?v=abc');
    expect(profileCardPath('octocat', { lead: 'lang:C++', theme: 'dark' }, 'abc')).toBe(
      '/profile/octocat/card.png?lead=lang%3AC%2B%2B&theme=dark&v=abc',
    );
    expect(profileSharePath('octocat', { theme: 'light' })).toBe('/profile/octocat');
    expect(profileSharePath('octocat', { lead: 'tier', theme: 'dark' })).toBe('/profile/octocat?card=tier&theme=dark');
  });

  it('tell the picture from a page', () => {
    expect(isProfileCardPath('/profile/octocat/card.png')).toBe(true);
    expect(isProfileCardPath('/profile/octocat/skills/card.png')).toBe(false);
  });
});

describe('a link that chose its picture', () => {
  it('is drawn at a path of its own, which gives the choice back', () => {
    for (const lead of [
      'global-s',
      'country-f',
      'lang:C#',
      'lang:C++',
      'country-lang:Objective-C',
      'tier',
      'numbers',
    ] as const) {
      const path = rewriteOf(profileSharePath('octocat', { lead, theme: 'dark' }));
      const [, , login, shared, id, theme, ...rest] = (path ?? '').split('/');
      expect([login, shared, rest], lead).toEqual(['octocat', 'shared', []]);
      expect(sharedChoiceOf(id, theme)).toEqual({ lead, theme: 'dark' });
      expect(isSharedProfilePath(path ?? '')).toBe(true);
    }
    expect(rewriteOf('/profile/octocat/?card=tier')).toBe('/profile/octocat/shared/tier/light');
    expect(rewriteOf('/profile/octocat?theme=dark')).toBe('/profile/octocat/shared/auto/dark');
    expect(sharedChoiceOf('auto', 'dark')).toEqual({ lead: null, theme: 'dark' });
    expect(sharedChoiceOf('%', 'light')).toEqual({ lead: null, theme: 'light' });
  });

  it('is the plain page when it chooses nothing, and only on the profile itself', () => {
    for (const address of [
      '/profile/octocat',
      '/profile/octocat?card=',
      '/profile/octocat?card=nope',
      '/profile/octocat?card=global-x',
      `/profile/octocat?card=lang:${'x'.repeat(61)}`,
      '/profile/octocat?card=auto',
      '/profile/octocat?theme=light',
      '/profile/octocat?theme=DARK',
      '/profile/octocat?ref=x&lead=tier',
      '/profile/octocat/ranks?card=tier',
      '/profile/octocat/card.png?theme=dark',
      '/org/octocat?card=tier',
    ]) {
      expect(rewriteOf(address), address).toBeNull();
    }
    expect(isSharedProfilePath('/profile/shared')).toBe(false);
    expect(isSharedProfilePath('/profile/octocat/skills')).toBe(false);
  });
});
