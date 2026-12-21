import { NextRequest } from 'next/server';
import { describe, expect, it, vi } from 'vitest';

import { ALL, markdownCopy, READ, type RouteState, routeStateOf, rule, type Section } from './rules';

const request = (path: string, method = 'GET') => new NextRequest(`https://gitranks.com${path}`, { method });
const under = (prefix: string) => (url: URL) => url.pathname.startsWith(prefix);
const PAGE: RouteState = { kind: 'page' };
const MISSING: RouteState = { kind: 'missing' };

describe('routeStateOf', () => {
  it('is the page for an address no section claims, whatever their rules would say', async () => {
    const rules = [rule({ name: 'all', methods: ALL, match: () => true, after: () => MISSING })];
    const section: Section = { name: 'a', claims: under('/a'), rules };
    expect(await routeStateOf(request('/b'), [], [section])).toEqual({ kind: 'page', headers: {} });
    expect(await routeStateOf(request('/a'), [], [section])).toEqual(MISSING);
  });

  it('asks the global rules first, and nothing after an answer', async () => {
    const ask = vi.fn(async () => PAGE);
    const section: Section = {
      name: 'a',
      claims: () => true,
      rules: [rule({ name: 'gate', methods: ALL, match: () => true, ask })],
    };
    const global = markdownCopy('copy', ({ pathname }) => (pathname === '/a.md' ? '/a/copy.md' : null));
    expect(await routeStateOf(request('/a.md'), [global], [section])).toEqual({
      kind: 'show',
      path: '/a/copy.md',
      cache: 'route',
    });
    expect(ask).not.toHaveBeenCalled();
    await routeStateOf(request('/a'), [global], [section]);
    expect(ask).toHaveBeenCalledOnce();
  });

  it("runs a section's rules in order, gathering the headers of the ones that let the request go on", async () => {
    const page = (Link: string, more = {}) => ({ kind: 'page', headers: { Link, ...more } }) as const;
    const rules = [
      rule({ name: 'one', methods: ALL, match: () => true, after: () => page('one', { Vary: 'Accept' }) }),
      rule({ name: 'two', methods: ALL, match: () => true, ask: async () => page('two') }),
      rule({ name: 'none', methods: ALL, match: () => null, after: () => MISSING }),
    ];
    const section: Section = { name: 'a', claims: () => true, rules };
    expect(await routeStateOf(request('/a'), [], [section])).toEqual(page('two', { Vary: 'Accept' }));
  });
});

describe('a rule', () => {
  const answerOf = (path: string, method: string, asked: RouteState = PAGE) => {
    const ask = vi.fn(async (_target: string) => asked);
    const gate = rule<string>({
      name: 'gate',
      methods: READ,
      match: ({ pathname }) => (pathname === '/bad' ? { invalid: { kind: 'missing', path: '/own-404' } } : pathname),
      ask,
      after: () => ({ kind: 'show', path: '/shown', cache: 'route' }),
    });
    return { answer: gate.answer(request(path, method)), ask };
  };

  it('says nothing for a method it does not name, and asks nothing', async () => {
    const { answer, ask } = answerOf('/a', 'POST');
    expect(await answer).toBeNull();
    expect(ask).not.toHaveBeenCalled();
  });

  it("gives an impossible address its own answer, and doesn't ask", async () => {
    const { answer, ask } = answerOf('/bad', 'GET');
    expect(await answer).toEqual({ kind: 'missing', path: '/own-404' });
    expect(ask).not.toHaveBeenCalled();
  });

  it('answers `after` only once `ask` let the request go on', async () => {
    expect(await answerOf('/a', 'HEAD').answer).toEqual({ kind: 'show', path: '/shown', cache: 'route' });
    expect(await answerOf('/a', 'GET', MISSING).answer).toEqual(MISSING);
  });
});
