import { describe, expect, it } from 'vitest';

import { SHARED_PAGES, sharedSearchOf } from './shared-pages';

const searchOf = (address: string) => sharedSearchOf(new URL(address, 'https://gitranks.com'));

describe('the query a page drawn for several visitors is asked for with', () => {
  it('is none for a page that reads none, however its address is spelled', () => {
    for (const path of [
      '/',
      '/by/stars/7',
      '/by/stars/7/',
      '/%62y/stars/7',
      '/profile/torvalds',
      '/profile/torvalds/ranks/country',
      '/org/vercel',
      '/repo/acme/rocket.js',
      '/package/npm/react',
      '/package/npm/@acme/rocket',
      '/repos/languages',
      '/contribute/pr/acme/rocket/7',
      '/build/some-project/first-step',
      '/interviews/acme',
      '/findings',
      '/findings/rust-stars-2026-11-k3f7q2ma',
      '/findings/monthly/2026-11',
    ]) {
      expect(searchOf(`${path}?email=someone&utm_source=x&t=9`), path).toBe('');
      expect(searchOf(path), path).toBeNull();
    }
  });

  it('is what the page itself reads, and nothing is asked again when that is all there is', () => {
    expect(searchOf('/build/some-project?email=someone&by=octocat')).toBe('?by=octocat');
    expect(searchOf('/build/some-project?by=octocat')).toBeNull();
    expect(searchOf('/learn/courses?q=a%20b&email=someone')).toBe('?q=a+b');
    expect(searchOf('/contribute/maintainers?from=1&utm_source=x')).toBe('?from=1');
  });

  it("is a choice of a profile's picture, but no other value under its names", () => {
    expect(searchOf('/profile/torvalds?card=tier&theme=dark&email=someone')).toBe('?card=tier&theme=dark');
    expect(searchOf('/profile/torvalds?card=someone@example.com&theme=dark')).toBe('?theme=dark');
    expect(searchOf('/profile/torvalds?card=tier&theme=dark')).toBeNull();
  });

  it('is left whole at every other address, one that a pattern of the list would take too', () => {
    for (const path of [
      '/my/settings',
      '/contribute',
      '/contribute/authorize',
      '/learn/lessons/sets',
      '/learn/fixes/by-attempt/1/answers',
      '/build/start',
      '/build/card.png',
      '/build/some-project/test',
      '/build/some-project/card.png',
      '/interviews/index.json',
      '/interviews/acme/copy.md',
      '/findings/feed.xml',
      '/findings/draft/0123456789abcdef0123456789abcdef',
      '/profile/torvalds/card.png',
      '/profile/torvalds/skills/card.png',
      '/api/me/rank-card',
      '/no/such/page',
    ]) {
      expect(searchOf(`${path}?a=1`), path).toBeNull();
    }
  });

  it('has each route once', () => {
    const routes = SHARED_PAGES.map(([route]) => route);
    expect(new Set(routes).size).toBe(routes.length);
  });
});
