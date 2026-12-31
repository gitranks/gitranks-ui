import { type NextFetchEvent, NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { HINT, requestOf, SESSION } from './__fixtures__/proxy-answers';

/*
 * The proxy end to end: that an answer goes out before Auth.js runs, that a page goes through Auth.js only for a
 * visitor with a session cookie, and what the matcher lets through. What each address answers is in the
 * `proxy-rules.spec.ts` of the domain that owns it, the headers of a passing page in `lib/routing/response-policy.spec.ts`,
 * and the whole answer of a broad corpus in `proxy.golden.spec.ts`.
 */

vi.mock('server-only', () => ({}));
const withSession = vi.fn(() => new Response(null, { headers: { 'set-cookie': 'authjs.csrf-token=x' } }));
vi.mock('next-auth', () => ({ default: () => ({ auth: () => withSession }) }));

const { interviews, contributeOpen, lesson, finding } = vi.hoisted(() => ({
  finding: vi.fn(),
  interviews: vi.fn(async () => 'closed'),
  contributeOpen: vi.fn(async () => true),
  lesson: vi.fn(async (): Promise<unknown> => ({ kind: 'page' })),
}));
vi.mock('./lib/interviews/interviews-gate', () => ({ interviewsGateOf: interviews }));
vi.mock('./lib/workspace/preview-gate', () => ({
  contributeOpen,
  requestContributeAccess: async () => 'hidden',
  requestWorkspaceAccess: async () => 'hidden',
}));
vi.mock('./lib/learn/lesson-gate', () => ({
  LESSON_MISSING_PATH: '/learn/lessons/_missing',
  lessonGateOf: lesson,
}));

vi.mock('./lib/findings/address-gate', () => ({ findingsStateOf: finding, findingsDraftOf: async () => 'there' }));

const { default: proxy, config } = await import('./proxy');

const HINT_SET = 'has-session=1; Path=/; Max-Age=2592000; SameSite=Lax';

/** The proxy's answer, as the parts these cases are about. */
async function answerTo(path: string, asked?: Parameters<typeof requestOf>[1]) {
  const response = await proxy(requestOf(path, asked), {} as NextFetchEvent);
  if (!response) throw new Error(`no answer for ${path}`);
  const { status, headers } = response;
  return {
    status,
    rewrite: headers.get('x-middleware-rewrite'),
    location: headers.get('location'),
    cache: headers.get('cache-control'),
    cookies: headers.getSetCookie(),
    headers,
  };
}

beforeEach(() => {
  withSession.mockClear();
  interviews.mockReset();
  interviews.mockResolvedValue('closed');
  lesson.mockReset();
  lesson.mockResolvedValue({ kind: 'page' });
});

describe('a page drawn once for several visitors', () => {
  afterEach(() => vi.unstubAllEnvs());

  /** A request as a running server sees it: at the host name and port it was started with. */
  const askedOf = async (path: string, init?: ConstructorParameters<typeof NextRequest>[1]) => {
    const response = await proxy(new NextRequest(`https://0.0.0.0:3000${path}`, init), {} as NextFetchEvent);
    return response?.headers.get('x-middleware-rewrite') ?? null;
  };

  it("is asked for again without one visitor's query, before Auth.js runs", async () => {
    expect(await askedOf('/by/stars/7?email=someone&t=9')).toBe('http://127.0.0.1:3000/by/stars/7');
    expect(await askedOf('/repo/acme/rocket?email=someone')).toBe('http://127.0.0.1:3000/repo/acme/rocket');
    expect(await askedOf('/by/stars/7?a=1', { headers: { cookie: SESSION } })).toBe('http://127.0.0.1:3000/by/stars/7');
    expect(withSession).not.toHaveBeenCalled();
  });

  it('is asked for again so where the answer is a notice in its place', async () => {
    vi.stubEnv('FINDINGS_PAGES', 'pages,lists');
    const path = '/findings/rust-stars-2026-11-k3f7q2ma';
    for (const state of [{ kind: 'withdrawn', at: null }, { kind: 'public', selfCanonical: [] }, { kind: 'unread' }]) {
      finding.mockResolvedValue(state);
      expect(await askedOf(`${path}?email=someone`), state.kind).toBe(`http://127.0.0.1:3000${path}`);
    }
    finding.mockResolvedValue({ kind: 'withdrawn', at: null });
    expect(await askedOf(path)).toContain('/findings/gone/undated/');
  });

  it('keeps what the page reads itself, and is then asked for once', async () => {
    const again = await askedOf('/build/x?by=octocat&email=someone');
    expect(again).toBe('http://127.0.0.1:3000/build/x?by=octocat');
    expect(await askedOf('/build/x?by=octocat')).toBeNull();
    expect(await askedOf('/by/stars/7')).toBeNull();
    expect(await askedOf('/profile/octocat?theme=dark&email=someone')).toBe(
      'http://127.0.0.1:3000/profile/octocat?theme=dark',
    );
  });

  it('keeps its query on a site started as localhost, where the rewrite would skip the rules of the page', async () => {
    const page = await proxy(new NextRequest('http://localhost:3000/repo/acme/rocket?a=1'), {} as NextFetchEvent);
    expect(page?.headers.get('x-middleware-rewrite')).toBe('http://localhost:3000/repo/acme/rocket/overview?a=1');
  });

  it('leaves every other answer its query', async () => {
    expect(await askedOf('/my/settings?from=learn')).toBeNull();
    expect(await askedOf('/api/me/rank-card?login=octocat')).toBeNull();
    expect(await askedOf('/by/stars/7?a=1', { method: 'POST' })).toBeNull();
    const moved = await proxy(
      new NextRequest('https://0.0.0.0:3000/package/npm/%40acme/rocket?a=1'),
      {} as NextFetchEvent,
    );
    expect(moved?.headers.get('location')).toBe('https://0.0.0.0:3000/package/npm/@acme/rocket?a=1');
  });
});

describe('a page', () => {
  it('goes to a visitor without a session untouched, so it stays cacheable', async () => {
    const page = await answerTo('/by/stars/1');
    expect(page).toMatchObject({ status: 200, rewrite: null, location: null, cache: null, cookies: [] });
    expect(withSession).not.toHaveBeenCalled();
  });

  it('clears a leftover session hint once the session is gone, without running Auth.js', async () => {
    const page = await answerTo('/profile/torvalds', { cookie: HINT });
    expect(page).toMatchObject({
      cache: 'private, no-store',
      cookies: ['has-session=; Path=/; Max-Age=0; SameSite=Lax'],
    });
    expect(withSession).not.toHaveBeenCalled();
  });

  it('takes the CSRF and callback-url cookies every anonymous browser carries as no session', async () => {
    await answerTo('/profile/torvalds', {
      cookie: '__Host-authjs.csrf-token=x; __Secure-authjs.callback-url=https%3A%2F%2Fgitranks.com',
    });
    expect(withSession).not.toHaveBeenCalled();
  });

  it.each([
    'authjs.session-token=t',
    '__Secure-authjs.session-token=t',
    '__Secure-authjs.session-token.0=a; __Secure-authjs.session-token.1=b',
  ])('runs Auth.js for a signed-in visitor and is kept out of shared caches (%s)', async (cookie) => {
    const page = await answerTo('/profile/torvalds', { cookie });
    expect(withSession).toHaveBeenCalledTimes(1);
    expect(page).toMatchObject({ cache: 'private, no-cache', cookies: ['authjs.csrf-token=x', HINT_SET] });
  });

  it("leaves the landing's rank card its own Cache-Control for a signed-in visitor", async () => {
    const card = await answerTo('/api/me/rank-card?login=octocat', { cookie: SESSION });
    expect(withSession).toHaveBeenCalledTimes(1);
    expect(card).toMatchObject({ cache: null, cookies: ['authjs.csrf-token=x', HINT_SET] });
  });

  it('carries the headers its rules ask for, whoever asks', async () => {
    for (const cookie of [undefined, HINT, SESSION]) {
      const { rewrite, headers } = await answerTo('/contribute', { cookie, accept: 'text/html,*/*;q=0.8' });
      expect(rewrite, cookie).toBeNull();
      expect(headers.get('link'), cookie).toBe('</contribute/agents.md>; rel="alternate"; type="text/markdown"');
      expect(headers.get('vary'), cookie).toContain('Accept');
    }
    interviews.mockResolvedValue('person');
    const page = await answerTo('/interviews/northwind', { cookie: SESSION });
    expect(page.headers.get('x-robots-tag')).toBe('noindex, nofollow');
    expect(page.cache).toBe('private, no-cache');
  });
});

describe('any other answer goes out before Auth.js, signed in or not, and sets no cookie', () => {
  it.each([
    ['a global 404', '/by/stars/99999', { status: 200, rewrite: 'https://gitranks.com/_404', cache: null }],
    [
      'a global redirect',
      '/badge/builder/torvalds',
      {
        status: 308,
        location: 'https://gitranks.com/badge/builder?user=torvalds&badge=rank&extra=none&scheme=classic&logo=0',
        cache: null,
      },
    ],
    ['a closed gate', '/interviews', { status: 200, rewrite: 'https://gitranks.com/_404', cache: 'private, no-store' }],
    [
      'a Markdown copy',
      '/learn/courses.md',
      { status: 200, rewrite: 'https://gitranks.com/api/learn/courses/all.md', cache: null },
    ],
  ])('%s', async (_name, path, expected) => {
    for (const cookie of [undefined, SESSION]) {
      expect(await answerTo(path, { cookie })).toMatchObject({ ...expected, cookies: [] });
    }
    expect(withSession).not.toHaveBeenCalled();
  });

  it('a paused page', async () => {
    lesson.mockResolvedValue({ kind: 'gone', status: 503, path: '/learn/lessons/_gone/sets' });
    for (const cookie of [undefined, SESSION]) {
      const paused = await answerTo('/learn/lessons/sets', { cookie });
      expect(paused).toMatchObject({
        status: 503,
        rewrite: 'https://gitranks.com/learn/lessons/_gone/sets',
        cache: 'private, no-store',
        cookies: [],
      });
      expect(paused.headers.get('retry-after')).toBe('3600');
    }
    expect(withSession).not.toHaveBeenCalled();
  });
});

it('a route shown as a page has the headers a page has, without Auth.js', async () => {
  const rewrite = 'https://gitranks.com/repo/facebook/react/overview';
  expect(await answerTo('/repo/facebook/react')).toMatchObject({
    rewrite,
    cache: 'private, no-cache, no-store, max-age=0, must-revalidate',
    cookies: [],
  });
  expect(await answerTo('/repo/facebook/react', { cookie: HINT })).toMatchObject({
    rewrite,
    cache: 'private, no-store',
    cookies: ['has-session=; Path=/; Max-Age=0; SameSite=Lax'],
  });
  expect(await answerTo('/repo/facebook/react', { cookie: SESSION })).toMatchObject({
    rewrite,
    cache: 'private, no-cache',
    cookies: [HINT_SET],
  });
  expect(withSession).not.toHaveBeenCalled();
});

describe("a finding's address, while the pages are on", () => {
  const PAGE = '/findings/rust-stars-2026-11-k3f7q2ma';
  const SHARED = 'public, max-age=0, s-maxage=3600';
  beforeEach(() => vi.stubEnv('FINDINGS_PAGES', 'pages'));
  afterEach(() => vi.unstubAllEnvs());

  it.each([
    [{ kind: 'withdrawn', at: null }, 410, '/findings/gone/undated/rust-stars-2026-11-k3f7q2ma', null],
    [{ kind: 'none' }, 200, '/_404', null],
    [{ kind: 'unread' }, 503, '/findings/wait', '60'],
  ])('is kept by nobody when the page is not to be shown: %j', async (state, status, view, retryAfter) => {
    finding.mockResolvedValue(state);
    for (const cookie of [undefined, SESSION]) {
      const answer = await answerTo(PAGE, { cookie });
      expect(answer).toMatchObject({ status, rewrite: expect.stringMatching(`${view}$`), cache: 'private, no-store' });
      expect(answer.headers.get('retry-after')).toBe(retryAfter);
    }
    expect(withSession).not.toHaveBeenCalled();
  });

  it('is kept by a shared cache for an hour when it is public, with an ending or without, and by none for a session', async () => {
    finding.mockResolvedValue({ kind: 'public', selfCanonical: ['9zzz'] });
    expect(await answerTo(PAGE)).toMatchObject({ rewrite: null, cache: SHARED });
    expect(await answerTo(`${PAGE}-7k2x`)).toMatchObject({ rewrite: expect.stringMatching(`${PAGE}$`), cache: SHARED });
    const self = await answerTo(`${PAGE}-9zzz`);
    expect(self.headers.get('x-robots-tag')).toBe('noindex');
    for (const path of [PAGE, `${PAGE}-7k2x`]) {
      expect((await answerTo(path, { cookie: SESSION })).cache, path).toMatch(/^private/);
    }
  });

  it('is kept nowhere when it is a draft', async () => {
    const draft = await answerTo(`/findings/draft/${'0a'.repeat(16)}`);
    expect(draft).toMatchObject({ rewrite: null, cache: 'private, no-store' });
  });
});

describe('matcher', () => {
  const matches = (path: string) => new RegExp(`^${config.matcher[0]}$`).test(path);

  it.each([
    '/badges/torvalds/stars-rank.svg',
    '/repo-badges/vercel/next.js/star-history.svg',
    '/repo-badges/vercel/next.js/star-history.png',
    '/badge/user/torvalds/rank.svg',
    '/badge/org/vercel/org-card.png',
    '/badge/repo/vercel/next.js/star-history.svg',
  ])('leaves the always-anonymous badge %s alone', (path) => {
    expect(matches(path)).toBe(false);
  });

  it.each(['/badge/package/npm/react/used-by.svg', '/badge/package/npm/@types/node/downloads.png'])(
    'leaves the package badge %s to its route, which decides who sees it',
    (path) => {
      expect(matches(path)).toBe(false);
    },
  );

  it('runs for every address of the findings, their data files and their sitemap too, and for no other sitemap', () => {
    expect(matches('/sitemaps/interviews/sitemap.xml')).toBe(false);
    const files = [`/findings/files/${'ab'.repeat(32)}.csv`, '/sitemaps/findings/sitemap.xml'];
    for (const path of ['/findings', ...files, '/findings/rust-stars-2026-11-k3f7q2ma']) {
      expect(matches(path), path).toBe(true);
    }
  });

  it('leaves a stored picture alone, and no other address that starts like it', () => {
    expect(matches(`/pictures/${'ab'.repeat(32)}.png`)).toBe(false);
    expect(matches('/pictures')).toBe(true);
    expect(matches('/pictures-of-us')).toBe(true);
  });

  it('leaves the AI Catalog alone', () => {
    expect(matches('/.well-known/ai-catalog.json')).toBe(false);
  });

  it.each([
    '/logo-light.svg',
    '/logo-dark.svg',
    '/mark.svg',
    '/mark-mono.svg',
    '/favicon.ico',
    '/icon.svg',
    '/apple-icon.png',
  ])('leaves the brand asset %s alone', (path) => {
    expect(matches(path)).toBe(false);
  });

  it('leaves the media files alone', () => {
    expect(matches('/media/contribute-one-command-v1.mp4')).toBe(false);
    expect(matches('/media/contribute-one-command-v1.jpg')).toBe(false);
  });

  it('still runs for the repository page', () => {
    expect(matches('/repo/vercel/next.js')).toBe(true);
  });

  it.each(['/badge', '/badge/builder', '/badge/builder/torvalds', '/badge/gallery'])(
    'still runs for the badge page %s',
    (path) => {
      expect(matches(path)).toBe(true);
    },
  );
});
