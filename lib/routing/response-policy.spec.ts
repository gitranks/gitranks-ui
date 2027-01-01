import { describe, expect, it, vi } from 'vitest';

import { responsePolicyOf } from './response-policy';

vi.mock('server-only', () => ({}));

const visitorOf = (pathname: string) => responsePolicyOf({ pathname, session: 'none' });
const signedInOf = (pathname: string) => responsePolicyOf({ pathname, session: 'cookie' });

const ENTITY = 'private, no-cache, no-store, max-age=0, must-revalidate';
const SIGNED_IN = 'private, no-cache';
const NO_STORE = 'private, no-store';
const HINT_SET = 'has-session=1; Path=/; Max-Age=2592000; SameSite=Lax';
const HINT_CLEAR = 'has-session=; Path=/; Max-Age=0; SameSite=Lax';

describe("a passing page's headers", () => {
  it.each([
    '/',
    '/by/stars/1',
    '/insights',
    '/orgs/1',
    '/repos/1',
    '/profile',
    '/repository/x',
    '/packages',
    '/packages/npm/downloads/1',
    '/methodology/packages',
    '/contribute',
    '/contribute/',
    '/contribute/about',
    '/contribute/settings',
    '/contribute/start',
    '/contribute/ledger',
    '/contribute/maintainers/report',
    '/contribute/maintainers/report/',
    '/Contribute/Maintainers/Report',
    '/contribute/authorize',
    '/contribute/authorize/',
    '/learn/maintainers',
    '/learn/maintainers/',
    '/learn/profile',
    '/learn/attempts/A_1',
    '/Learn/Attempts/A_1',
    '/learn/start/driftwood-js/driftwood/934',
    '/learn/lessons/route-cache-miss-8f3k',
    '/learn/lessons/route-cache-miss-8f3k/passes/octocat',
    '/learn/fixes/acme/widgets/57/walkthrough',
    '/learn/fixes/acme/widgets/57/walkthrough/by/octocat',
    '/interviews/northwind/logo-64.png',
    '/administrators',
    '/followers',
    '/following-x',
    '/lx',
  ])('%s keeps its own for a visitor, no cookie set, and is out of shared caches signed in', (pathname) => {
    expect(visitorOf(pathname)).toEqual({});
    expect(signedInOf(pathname)).toEqual({ cacheControl: SIGNED_IN, setCookie: HINT_SET });
  });

  it.each([
    '/profile/torvalds',
    '/profile/torvalds/ranks',
    '/profile/octocat/skills',
    '/org/vercel',
    '/repo/react/react',
    '/repo/facebook/react',
    '/repo/facebook/react/used-by',
    '/package/npm/react',
    '/insights/6650f0c2a1b2c3d4e5f60718',
  ])('%s, one entity, is out of shared caches for a visitor too, no cookie set', (pathname) => {
    expect(visitorOf(pathname)).toEqual({ cacheControl: ENTITY });
    expect(signedInOf(pathname)).toEqual({ cacheControl: SIGNED_IN, setCookie: HINT_SET });
  });

  it.each(['/profile/octocat/card.png', '/profile/octocat/skills/card.png', '/profile/octocat/skills.md'])(
    '%s is no page: a visitor gets the headers its route gives it',
    (pathname) => {
      expect(visitorOf(pathname)).toEqual({});
    },
  );

  it.each([
    '/my/settings',
    '/MY//Settings',
    '/my/settings/work',
    '/my/agent',
    '/my/agent/connect',
    '/my/pull-requests',
    '/my/pull-requests/by-attempt/A_1',
    '/contribute/answer/583231-outsidePr-1-1',
    '/Contribute//answer/a%2Fb%3D-viewing-2-7',
  ])('%s shows a visitor the sign-in, kept by nobody', (pathname) => {
    expect(visitorOf(pathname)).toEqual({ cacheControl: NO_STORE });
    expect(signedInOf(pathname)).toEqual({ cacheControl: SIGNED_IN, setCookie: HINT_SET });
  });

  it.each([
    '/l/unfollow',
    '/follow/unfollow',
    '/following',
    '/following/',
    '/l/hero-preview',
    '/l/hero-opt-out',
    '/hero-link/preview',
    '/hero-link/opt-out',
  ])('%s, which a link in our email opens, is not stored signed in, and has its own headers signed out', (pathname) => {
    expect(visitorOf(pathname)).toEqual({});
    expect(signedInOf(pathname)).toEqual({ cacheControl: NO_STORE, setCookie: HINT_SET });
  });

  it.each([
    '/findings/rust-stars-2026-11-k3f7q2ma',
    '/findings/rust-stars-2026-11-k3f7q2ma-7k2x',
    '/findings/monthly/2026-11',
    '/findings',
  ])('%s, a page the proxy let through, is kept an hour by a shared cache and by no browser', (pathname) => {
    expect(visitorOf(pathname)).toEqual({ cacheControl: 'public, max-age=0, s-maxage=3600' });
    expect(signedInOf(pathname)).toEqual({ cacheControl: SIGNED_IN, setCookie: HINT_SET });
  });

  it.each(['/findings.md', '/findings/feed.xml', '/findings/monthly/2026-11.md'])(
    '%s says itself who may keep it: its route can fail',
    (pathname) => {
      expect(visitorOf(pathname)).toEqual({});
      expect(signedInOf(pathname)).toEqual({ cacheControl: SIGNED_IN, setCookie: HINT_SET });
    },
  );

  it.each([`/findings/draft/${'0a'.repeat(16)}`, '/findings/draft/x'])(
    '%s, a draft, is stored by nobody',
    (pathname) => {
      expect(visitorOf(pathname)).toEqual({ cacheControl: NO_STORE });
      expect(signedInOf(pathname)).toEqual({ cacheControl: NO_STORE, setCookie: HINT_SET });
    },
  );

  it.each(['/admin/unsung-hero', '/admin/unsung-hero/', '/admin'])(
    '%s is not stored signed in, so the browser keeps no copy',
    (pathname) => {
      expect(signedInOf(pathname)).toEqual({ cacheControl: NO_STORE, setCookie: HINT_SET });
    },
  );

  it("leaves the landing's rank card its own Cache-Control, signed in too", () => {
    expect(visitorOf('/api/me/rank-card')).toEqual({});
    expect(signedInOf('/api/me/rank-card')).toEqual({ setCookie: HINT_SET });
  });

  it('clears a leftover hint once the session is gone, on any page, kept by nobody', () => {
    for (const pathname of ['/', '/profile/torvalds', '/my/settings', '/api/me/rank-card']) {
      expect(responsePolicyOf({ pathname, session: 'hint-only' }), pathname).toEqual({
        cacheControl: NO_STORE,
        setCookie: HINT_CLEAR,
      });
    }
  });

  it('passes on the headers a rule asked for', () => {
    const pageHeaders = { Link: '<x>' };
    for (const session of ['none', 'hint-only', 'cookie'] as const) {
      expect(responsePolicyOf({ pathname: '/contribute', session, pageHeaders }).pageHeaders).toBe(pageHeaders);
    }
  });
});
