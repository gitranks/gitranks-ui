import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
const signedFetch = vi.hoisted(() => vi.fn());
vi.mock('@/lib/signed-fetch', () => ({ signedFetch }));

const { POST } = await import('./route');

const TAG = 'aB3_x-9Z';
const PAGE = 'https://gitranks.com/profile/octocat';
let visitor = 0;

const post = (body: unknown, headers: Record<string, string> = {}) =>
  POST(
    new NextRequest('https://gitranks.com/api/insight/cta/log', {
      method: 'POST',
      headers: {
        'cf-connecting-ip': `203.0.113.${visitor}`,
        'cf-ipcountry': 'US',
        'user-agent': 'Firefox/145.0',
        referer: PAGE,
        ...headers,
      },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  );
const answers = (strength: number, touch: object) =>
  signedFetch.mockImplementation(async () => Response.json({ strength, touch }, { status: 201 }));
const sent = () => signedFetch.mock.calls.map(([, init]) => JSON.parse(init.body));
const cookie = (response: Response, name: string) =>
  response.headers.getSetCookie().find((line) => line.startsWith(`${name}=`));
const touchOf = (response: Response) => {
  const line = cookie(response, 'gr_ft');
  return line ? JSON.parse(decodeURIComponent(line.slice('gr_ft='.length).split(';')[0])) : null;
};
const stored = (strength: number) =>
  `gr_ft=${encodeURIComponent(JSON.stringify({ tag: 'first_01', landedAt: '2026-12-29T00:00:00.000Z', strength }))}`;

beforeEach(() => {
  visitor += 1;
  signedFetch.mockReset();
  answers(3, { tag: TAG, path: '/profile/octocat' });
});
afterEach(() => vi.unstubAllEnvs());

describe('with visit reports off', () => {
  it('passes the tag alone, as before, and sets nothing', async () => {
    signedFetch.mockResolvedValue(Response.json({ logged: true }));
    const response = await post(
      { shortId: TAG, t: TAG, own: 'k1' },
      { 'x-forwarded-for': '198.51.100.1, 10.0.0.1', 'cf-ipcountry': 'PL' },
    );
    expect(await response.json()).toEqual({ logged: true });
    expect(response.headers.getSetCookie()).toEqual([]);
    expect(sent()).toEqual([{ shortId: TAG, ip: '198.51.100.1', userAgent: 'Firefox/145.0', referer: PAGE }]);
  });

  it('counts the tag of a page kept from when they were on', async () => {
    signedFetch.mockResolvedValue(Response.json({ logged: true }));
    expect((await post({ t: TAG, referrerHost: 't.co', path: '/' })).status).toBe(200);
    expect(sent()[0].shortId).toBe(TAG);
  });

  it('refuses a report with no tag', async () => {
    expect((await post({ referrerHost: 't.co', path: '/' })).status).toBe(400);
    expect(signedFetch).not.toHaveBeenCalled();
  });
});

describe('with visit reports on', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_VISIT_REPORTS', 'visits');
    vi.stubEnv('NEXT_PUBLIC_URI', 'https://gitranks.com');
    vi.stubEnv('OWN_BROWSER_KEY', 'k1');
  });

  it("passes every field, with the visitor's address and its country, and keeps the answered touch", async () => {
    const report = {
      t: TAG,
      referrerHost: 't.co',
      source: 'x',
      badge: true,
      path: '/profile/octocat',
      webdriver: true,
    };
    const response = await post(report, { 'x-forwarded-for': '198.51.100.1' });

    expect(response.status).toBe(204);
    expect(response.headers.get('cache-control')).toBe('private, no-store');
    const { t, ...rest } = report;
    expect(sent()).toEqual([
      {
        shortId: t,
        ...rest,
        ip: `203.0.113.${visitor}`,
        country: 'US',
        userAgent: 'Firefox/145.0',
        referer: PAGE,
      },
    ]);
    expect(signedFetch.mock.calls[0][0]).toBe('/insight/cta/log');
    expect(signedFetch.mock.calls[0][2]).toBe('client');
    expect(touchOf(response)).toEqual({
      tag: TAG,
      path: '/profile/octocat',
      strength: 3,
      landedAt: expect.any(String),
    });
    expect(cookie(response, 'gr_ft')).toMatch(/Max-Age=2592000;.*HttpOnly; SameSite=lax/i);
  });

  it('names no country when no header does, and falls back to the forwarded address', async () => {
    await post(
      { t: TAG, path: '/' },
      {
        'cf-connecting-ip': '',
        'cf-ipcountry': '',
        'x-forwarded-for': '198.51.100.9, 10.0.0.1',
      },
    );
    expect(sent()[0]).not.toHaveProperty('country');
    expect(sent()[0].ip).toBe('198.51.100.9');
  });

  it('takes the older form of a page kept in a cache', async () => {
    const response = await post({ shortId: TAG });
    expect(sent()[0].shortId).toBe(TAG);
    expect(touchOf(response).tag).toBe(TAG);
  });

  it('keeps a stored touch against an equal one, and replaces a weaker one', async () => {
    expect(touchOf(await post({ t: TAG, path: '/' }, { cookie: stored(3) }))).toBeNull();
    expect(touchOf(await post({ t: TAG, path: '/' }, { cookie: stored(1) })).tag).toBe(TAG);
  });

  it('stores nothing when the answer names no origin', async () => {
    answers(1, { path: '/profile/octocat' });
    const response = await post({ badge: true, path: '/profile/octocat' });
    expect(signedFetch).toHaveBeenCalledOnce();
    expect(response.headers.getSetCookie()).toEqual([]);
  });

  it.each([
    ['fails', async () => Promise.reject(new Error('down'))],
    ['refuses', async () => new Response(null, { status: 500 })],
    ['answers in an older form', async () => Response.json({ logged: true })],
  ])('when the API %s, keeps a tag alone and nothing else', async (_case, answer) => {
    signedFetch.mockImplementation(answer);
    expect(touchOf(await post({ t: TAG, referrerHost: 't.co', path: '/' }))).toEqual({
      tag: TAG,
      strength: 3,
      landedAt: expect.any(String),
    });
    expect(touchOf(await post({ referrerHost: 't.co', path: '/' }))).toBeNull();
    expect(touchOf(await post({ t: 'nope!', path: '/' }))).toBeNull();
  });

  it.each(['sec-gpc', 'dnt'])(
    'with %s: 1 the visit counts, its address is sent as one not to store, and no cookie is set',
    async (signal) => {
      await post({ t: TAG, path: '/' });
      const response = await post({ t: TAG, path: '/' }, { [signal]: '1' });
      expect(response.headers.getSetCookie()).toEqual([]);
      const [{ ip, ...ordinary }, { addressOnce, ...signalled }] = sent();
      expect(signalled).toEqual(ordinary);
      expect([ip, addressOnce]).toEqual([`203.0.113.${visitor}`, `203.0.113.${visitor}`]);
    },
  );

  it.each<Record<string, string>>([{ 'sec-gpc': '0', dnt: '0' }, {}])(
    'without a signal (%j) it sends no `addressOnce`',
    async (headers) => {
      await post({ t: TAG, path: '/' }, headers);
      expect(sent()[0]).not.toHaveProperty('addressOnce');
    },
  );

  it.each(['DE', 'GB', 'XX', ''])(
    'from %j the visit counts, no cookie is set, and one set elsewhere goes',
    async (country) => {
      const fresh = await post({ t: TAG, path: '/' }, { 'cf-ipcountry': country });
      expect(signedFetch).toHaveBeenCalledOnce();
      expect(fresh.headers.getSetCookie()).toEqual([]);
      const back = await post({ t: TAG, path: '/' }, { 'cf-ipcountry': country, cookie: stored(3) });
      expect(cookie(back, 'gr_ft')).toMatch(/^gr_ft=;.*Max-Age=0/i);
    },
  );

  it('a return from the GitHub sign-in is no visit; its tag still counts', async () => {
    const fromGithub = { referrerHost: 'github.com', path: '/profile/octocat' };
    for (const session of ['has-session=1', '__Secure-authjs.session-token.0=x']) {
      await post(fromGithub, { cookie: session });
    }
    expect(signedFetch).not.toHaveBeenCalled();
    await post({ ...fromGithub, t: TAG }, { cookie: 'has-session=1' });
    expect(sent()[0]).not.toHaveProperty('referrerHost');
    await post(fromGithub);
    expect(sent()[1].referrerHost).toBe('github.com');
  });

  it.each([
    ['an address', {}],
    ['no address', { 'cf-connecting-ip': '' }],
  ])('stops the 11th report in a minute from %s', async (_case, headers) => {
    for (let i = 0; i < 12; i += 1) expect((await post({ t: TAG, path: '/' }, headers)).status).toBe(204);
    expect(signedFetch).toHaveBeenCalledTimes(10);
  });

  it.each([
    [{ 'sec-fetch-site': 'cross-site' }],
    [{ 'sec-fetch-site': 'same-site' }],
    [{ 'sec-fetch-site': 'none' }],
    [{ origin: 'https://example.com' }],
    [{ origin: 'null' }],
    [{ referer: 'https://example.com/' }],
  ])("takes nothing from another site's page: %j", async (headers) => {
    const response = await post({ t: TAG, own: 'k1', path: '/' }, headers);
    expect([response.status, response.headers.getSetCookie()]).toEqual([204, []]);
    expect(signedFetch).not.toHaveBeenCalled();
  });

  it('takes a report of our own page', async () => {
    await post({ t: TAG, path: '/' }, { 'sec-fetch-site': 'same-origin', origin: 'https://gitranks.com' });
    expect(signedFetch).toHaveBeenCalledOnce();
  });

  it('never passes on a query, nor an id in the path', async () => {
    const pages = ['/repo/a/b?utm_source=x&gclid=abc#top', '/my/issues/0123abcd?k=1', '/0123abcd?token=secret'];
    for (const page of pages) {
      await post({ t: TAG, path: page.split('?')[0] }, { referer: `https://gitranks.com${page}` });
      await post({ shortId: TAG }, { referer: `https://gitranks.com${page}` });
    }
    const named = (path?: string) => ({ path, referer: `https://gitranks.com${path ?? ''}` });
    expect(sent().map(({ path, referer }) => ({ path, referer }))).toEqual(
      ['/repo/a/b', '/my/issues', undefined].flatMap((path) => [named(path), named(path)]),
    );
  });

  it("an agent that opens its sign-in is no visit of an assistant's", async () => {
    const referer = 'https://gitranks.com/contribute/authorize?request=0123abcd';
    const page = { path: '/contribute/authorize', referrerHost: 'claude.ai', source: 'claude.ai' };
    expect((await post(page, { referer })).headers.getSetCookie()).toEqual([]);
    expect(signedFetch).not.toHaveBeenCalled();
    await post({ ...page, path: '/contribute' }, { referer: 'https://gitranks.com/contribute' });
    expect(sent()[0]).toMatchObject({ referrerHost: 'claude.ai', path: '/contribute' });
  });

  it.each(['', '{', 'null', '[]', '{}', JSON.stringify({ t: TAG, path: 'x'.repeat(2_000) })])(
    'drops the body %j',
    async (body) => {
      expect((await post(body)).status).toBe(204);
      expect(signedFetch).not.toHaveBeenCalled();
    },
  );

  describe('our own browser', () => {
    it('is marked by the key for a year, with nothing passed on', async () => {
      const response = await post({ own: 'k1', path: '/' });
      expect(cookie(response, 'gr_own')).toMatch(/^gr_own=1;.*Max-Age=31536000;.*HttpOnly/i);
      expect(signedFetch).not.toHaveBeenCalled();
    });

    it('says so in its reports, and the key is not passed on', async () => {
      await post({ t: TAG, path: '/' }, { cookie: 'gr_own=1' });
      await post({ t: TAG, own: 'k1', path: '/' }, { referer: `https://gitranks.com/?own=k1&t=${TAG}` });
      expect(sent().map(({ own }) => own)).toEqual([true, true]);
      expect(JSON.stringify(sent())).not.toContain('k1');
    });

    it('is not marked by another value, and 0 ends the mark', async () => {
      expect((await post({ own: 'k2', path: '/' })).headers.getSetCookie()).toEqual([]);
      const ended = await post({ own: '0', t: TAG, path: '/' }, { cookie: 'gr_own=1' });
      expect(cookie(ended, 'gr_own')).toMatch(/^gr_own=;.*Max-Age=0/i);
      expect(sent()[0]).not.toHaveProperty('own');
    });

    it('cannot be marked while no key is set', async () => {
      vi.stubEnv('OWN_BROWSER_KEY', '');
      for (const own of ['', 'k1', 'undefined']) {
        expect((await post({ own, path: '/' })).headers.getSetCookie()).toEqual([]);
      }
    });
  });
});
