import { NextRequest } from 'next/server';
import type { JWT } from 'next-auth/jwt';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { signedFetch, request, session } = vi.hoisted(() => ({
  signedFetch: vi.fn(),
  request: { cookies: {} as Record<string, string>, headers: {} as Record<string, string> },
  session: { token: null as JWT | null },
}));
vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => (name in request.cookies ? { value: request.cookies[name] } : undefined),
  }),
  headers: async () => new Headers(request.headers),
}));
vi.mock('@/lib/signed-fetch', () => ({ signedFetch }));
vi.mock('@/lib/auth/session-token', () => ({ sessionTokenOf: async () => session.token }));

const { dropExpiredSignUp, reportSignUp, SIGN_UP_MARK_TTL_MS } = await import('./sign-up-report');
const { POST } = await import('@/app/api/insight/sign-up/route');

const NOW = new Date('2026-12-30T10:00:00.000Z');
const LANDED = '2026-12-30T09:55:00.000Z';
const TAB = { tag: 'aB3_x-9Z', landedAt: LANDED };
const COOKIE = JSON.stringify({ tag: 'first_01', path: '/', landedAt: LANDED, strength: 3 });
const REMOVED = '/user-removal/status';
const reports = () => signedFetch.mock.calls.filter(([path]) => path !== REMOVED);
const sent = () => reports().map(([, init]) => JSON.parse(init.body));
/** How the API takes a report, and whether it says the person had their data removed. */
const api = (report: () => unknown = () => new Response(null, { status: 204 }), removed: unknown = false) =>
  signedFetch.mockImplementation(async (path: string) => (path === REMOVED ? Response.json({ removed }) : report()));
/** The report is sent a moment after the sign-in went on. */
const signUp = async () => {
  const mark = await reportSignUp(NOW, 'octocat');
  await new Promise((done) => setTimeout(done, 5));
  return mark;
};

beforeEach(() => {
  vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
  vi.stubEnv('NEXT_PUBLIC_VISIT_REPORTS', 'visits,actions');
  vi.stubEnv('NEXT_PUBLIC_URI', 'https://gitranks.com');
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  signedFetch.mockReset();
  api();
  request.cookies = {};
  request.headers = { 'cf-ipcountry': 'US' };
  session.token = { githubLogin: 'octocat', signUp: { id: 'event-1', at: NOW.getTime() - 60_000 } };
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('a new user', () => {
  it("is reported with the cookie's touch and our own mark, signed as the server", async () => {
    request.cookies = { gr_ft: COOKIE, gr_own: '1' };
    request.headers = { 'cf-ipcountry': 'US', dnt: '1' };
    expect(await signUp()).toBeUndefined();
    expect(sent()).toEqual([
      {
        action: 'gitranks_signup',
        eventId: expect.stringMatching(/^[A-Za-z0-9_-]{1,64}$/),
        touch: { tag: 'first_01', path: '/', landedAt: LANDED },
        own: true,
      },
    ]);
    expect([reports()[0][0], reports()[0][2], reports()[0].length]).toEqual(['/insight/cta/acted', 'ssr', 3]);
  });

  it.each<[string, Record<string, string>, Record<string, string>]>([
    ['without a cookie', { 'cf-ipcountry': 'US' }, {}],
    ['with a privacy signal', { 'cf-ipcountry': 'US', 'sec-gpc': '1' }, {}],
    ['from Europe', { 'cf-ipcountry': 'DE' }, {}],
    ['from Europe with a cookie set elsewhere', { 'cf-ipcountry': 'DE' }, { gr_ft: COOKIE }],
    ['from a country nobody named', {}, {}],
  ])('%s is reported with none, and the session is marked for the tab', async (_case, headers, kept) => {
    request.headers = headers;
    request.cookies = kept;
    const mark = await signUp();
    expect(sent()).toMatchObject([{ touch: null }]);
    expect(mark).toEqual({ id: sent()[0].eventId, at: NOW.getTime() });
  });

  it('is not held up by a report that fails or never ends', async () => {
    api(() => new Promise(() => {}));
    await signUp();
    api(() => Promise.reject(new Error('down')));
    await signUp();
    api(() => new Response(null, { status: 500 }));
    await signUp();
    await vi.waitFor(() => expect(console.warn).toHaveBeenCalledTimes(2));
  });

  it('is not reported when the person had their data removed, and is when that is not known', async () => {
    api(undefined, true);
    await signUp();
    expect(sent()).toEqual([]);
    expect(signedFetch.mock.lastCall?.slice(2)).toEqual(['ssr', 'octocat']);
    signedFetch.mockImplementation(async (path: string) => {
      if (path === REMOVED) throw new Error('down');
      return new Response(null, { status: 204 });
    });
    await signUp();
    expect(sent()).toHaveLength(1);
    expect(JSON.stringify(sent())).not.toContain('octocat');
  });

  it('is not reported with the switch off', async () => {
    vi.stubEnv('NEXT_PUBLIC_VISIT_REPORTS', 'visits');
    request.headers = { dnt: '1' };
    expect(await signUp()).toBeUndefined();
    expect(signedFetch).not.toHaveBeenCalled();
  });
});

describe("the tab's tag, added afterwards", () => {
  const post = async (body: unknown = TAB, headers: Record<string, string> = { 'sec-gpc': '1' }) => {
    const response = await POST(
      new NextRequest('https://gitranks.com/api/insight/sign-up', {
        method: 'POST',
        headers: { origin: 'https://gitranks.com', 'cf-ipcountry': 'US', ...headers },
        body: typeof body === 'string' ? body : JSON.stringify(body),
      }),
    );
    expect([response.status, response.headers.getSetCookie()]).toEqual([204, []]);
    return sent();
  };

  it("goes to the session's own report, whatever id the browser sends", async () => {
    expect(await post({ ...TAB, eventId: 'another' })).toEqual([
      { action: 'gitranks_signup', eventId: 'event-1', touchOnly: true, touch: TAB },
    ]);
  });

  it('is never ahead of the clock', async () => {
    expect((await post({ ...TAB, landedAt: '2030-01-01T00:00:00.000Z' }))[0].touch.landedAt).toBe(NOW.toISOString());
  });

  it.each([
    [
      '10 minutes after the sign-up',
      () => (session.token = { signUp: { id: 'e', at: NOW.getTime() - SIGN_UP_MARK_TTL_MS } }),
    ],
    ['for a returning user', () => (session.token = { githubLogin: 'octocat' })],
    ['without a session', () => (session.token = null)],
    ['with the switch off', () => vi.stubEnv('NEXT_PUBLIC_VISIT_REPORTS', 'visits')],
  ])('is not taken %s', async (_case, given) => {
    given();
    expect(await post()).toEqual([]);
  });

  it("is not taken from another site's page, nor for a person who had their data removed", async () => {
    expect(await post(TAB, { dnt: '1', 'sec-fetch-site': 'cross-site' })).toEqual([]);
    expect(await post(TAB, { dnt: '1', origin: 'https://example.com' })).toEqual([]);
    api(undefined, true);
    expect(await post()).toEqual([]);
  });

  it('is not taken beside a cookie that says it, unless that was set outside Europe and the visitor is there', async () => {
    const cookie = `gr_ft=${encodeURIComponent(COOKIE)}`;
    expect(await post(TAB, { cookie })).toEqual([]);
    expect(await post(TAB, { dnt: '1', cookie })).toEqual([]);
    expect(await post(TAB, { 'cf-ipcountry': 'DE', cookie })).toMatchObject([{ eventId: 'event-1', touch: TAB }]);
  });

  it.each<Record<string, string>>([{}, { dnt: '1' }, { 'cf-ipcountry': 'DE' }, { 'cf-ipcountry': '' }])(
    'is taken without one: %j',
    async (headers) => {
      expect(await post(TAB, headers)).toMatchObject([{ eventId: 'event-1', touchOnly: true, touch: TAB }]);
    },
  );

  it.each([
    '',
    '{',
    'null',
    {},
    { tag: 'nope!', landedAt: LANDED },
    { tag: TAB.tag },
    { ...TAB, more: 'x'.repeat(500) },
  ])('is not read from %j', async (body) => expect(await post(body)).toEqual([]));
});

it("the mark leaves the session's token after 10 minutes", () => {
  const token: JWT = { signUp: { id: 'e', at: NOW.getTime() } };
  dropExpiredSignUp(token, NOW.getTime() + SIGN_UP_MARK_TTL_MS - 1);
  expect(token.signUp).toBeDefined();
  dropExpiredSignUp(token, NOW.getTime() + SIGN_UP_MARK_TTL_MS);
  expect(token).toEqual({});
});
