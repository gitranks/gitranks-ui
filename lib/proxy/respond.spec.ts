import { describe, expect, it } from 'vitest';

import { respond, withPolicy } from './respond';
import type { RouteState } from './rules';
import { requestOf } from '@/__fixtures__/proxy-answers';

const NONE = { rewrite: null, location: null, cache: null, vary: null, retryAfter: null, cookie: null };
const NO_STORE = 'private, no-store';

const responseTo = (state: Exclude<RouteState, { kind: 'page' }>) => {
  const { status, headers } = respond(state, requestOf('/asked?from=pr'));
  return {
    status,
    rewrite: headers.get('x-middleware-rewrite'),
    location: headers.get('location'),
    cache: headers.get('cache-control'),
    vary: headers.get('vary'),
    retryAfter: headers.get('retry-after'),
    cookie: headers.get('set-cookie'),
  };
};

describe('respond', () => {
  it("answers `missing` with the site's 404 or the section's own, kept by nobody unless it is the same for everyone", () => {
    const rewrite = 'https://gitranks.com/_404';
    expect(responseTo({ kind: 'missing' })).toEqual({ ...NONE, status: 200, rewrite, cache: NO_STORE });
    expect(responseTo({ kind: 'missing', path: '/learn/courses/_missing' })).toEqual({
      ...NONE,
      status: 200,
      rewrite: 'https://gitranks.com/learn/courses/_missing',
      cache: NO_STORE,
    });
    expect(responseTo({ kind: 'missing', store: true })).toEqual({ ...NONE, status: 200, rewrite });
  });

  it('answers `gone` with its page and status; only a paused one says when to ask again', () => {
    const rewrite = 'https://gitranks.com/learn/lessons/_gone/sets';
    const gone = (status: 410 | 503) => responseTo({ kind: 'gone', path: '/learn/lessons/_gone/sets', status });
    expect(gone(503)).toEqual({ ...NONE, status: 503, rewrite, cache: NO_STORE, retryAfter: '3600' });
    expect(gone(410)).toEqual({ ...NONE, status: 410, rewrite, cache: NO_STORE });
    const soon = responseTo({ kind: 'gone', path: '/learn/lessons/_gone/sets', status: 503, retryAfter: 60 });
    expect(soon).toEqual({ ...NONE, status: 503, rewrite, cache: NO_STORE, retryAfter: '60' });
  });

  it("answers `moved` with a redirect, with the request's query only when asked to keep it", () => {
    const location = 'https://gitranks.com/new';
    expect(responseTo({ kind: 'moved', path: '/new', status: 307, keepSearch: false })).toEqual({
      ...NONE,
      status: 307,
      location,
      cache: NO_STORE,
    });
    expect(responseTo({ kind: 'moved', path: '/new', status: 308, keepSearch: true, store: true })).toEqual({
      ...NONE,
      status: 308,
      location: `${location}?from=pr`,
    });
  });

  it("answers `show` with another route on the request's own origin, told to caches as it says", () => {
    const show = (cache: Extract<RouteState, { kind: 'show' }>['cache']) =>
      responseTo({ kind: 'show', path: '/shown?at=lesson', cache });
    const shown = { ...NONE, status: 200, rewrite: 'https://gitranks.com/shown?at=lesson' };
    expect(show('route')).toEqual(shown);
    expect(show('session')).toEqual(shown);
    expect(show('no-store')).toEqual({ ...shown, cache: NO_STORE });
    expect(show('no-cache-vary-accept')).toEqual({ ...shown, cache: 'private, no-cache', vary: 'Accept' });
  });
});

describe('withPolicy', () => {
  it('sets what the policy says, and adds to the cookies and to what the response varies by', () => {
    const response = new Response(null, { headers: { 'set-cookie': 'a=1', vary: 'RSC', 'cache-control': 'public' } });
    withPolicy(response, {
      cacheControl: 'private, no-cache',
      setCookie: 'b=2',
      pageHeaders: { Link: '<x>', Vary: 'Accept', 'X-Robots-Tag': 'noindex' },
    });
    expect(response.headers.getSetCookie()).toEqual(['a=1', 'b=2']);
    expect(response.headers.get('vary')).toBe('RSC, Accept');
    expect(response.headers.get('cache-control')).toBe('private, no-cache');
    expect(response.headers.get('link')).toBe('<x>');
    expect(response.headers.get('x-robots-tag')).toBe('noindex');
  });

  it('leaves what the policy leaves out, and an answer that is none', () => {
    const response = new Response(null, { headers: { 'cache-control': 'public' } });
    withPolicy(response, {});
    expect([...response.headers]).toEqual([['cache-control', 'public']]);
    expect(withPolicy(undefined, { cacheControl: 'private' })).toBeUndefined();
  });
});
