import { NextRequest } from 'next/server';
import type { Session } from 'next-auth';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { signedFetch, revalidateTag, current } = vi.hoisted(() => ({
  signedFetch: vi.fn(),
  revalidateTag: vi.fn(),
  current: { session: null as Session | null },
}));

type Handler = (req: NextRequest & { auth: Session | null }) => unknown;

// `auth(handler)` hands the handler the request with its session.
vi.mock('@/auth', () => ({
  auth: (handler: Handler) => (req: NextRequest & { auth: Session | null }) => {
    req.auth = current.session;
    return handler(req);
  },
}));
vi.mock('@/lib/signed-fetch', () => ({ signedFetch }));
vi.mock('next/cache', () => ({ revalidateTag }));

const { GET, POST } = (await import('./route')) as unknown as {
  GET: (req: NextRequest) => Promise<Response>;
  POST: (req: NextRequest) => Promise<Response>;
};

const URL = 'https://gitranks.com/api/daily-refresh';
const get = () => GET(new NextRequest(URL));
const start = (body: unknown) => POST(new NextRequest(URL, { method: 'POST', body: JSON.stringify(body) }));
const SESSION: Session = { user: { githubLogin: 'octocat' }, expires: '2099-01-01T00:00:00.000Z' };

describe('/api/daily-refresh', () => {
  beforeEach(() => {
    signedFetch.mockReset();
    revalidateTag.mockReset();
    current.session = null;
  });

  it.each([
    ['signed out', null],
    ['with a session that carries an error', { ...SESSION, error: 'RefreshTokenError' }],
  ])('answers 401 and calls nothing %s', async (_, session) => {
    current.session = session;
    for (const response of [await get(), await start({ login: 'octocat' })]) {
      expect(response.status).toBe(401);
      expect(response.headers.get('Cache-Control')).toBe('private, no-store');
    }
    expect(signedFetch).not.toHaveBeenCalled();
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it('reads the day and starts the refresh as the signed-in visitor', async () => {
    current.session = SESSION;
    signedFetch.mockImplementation(async () => new Response('{}'));

    expect((await get()).status).toBe(200);
    expect(signedFetch).toHaveBeenLastCalledWith('/daily-refresh/status', {}, 'client', 'octocat');
    expect((await start({ login: 'octocat' })).status).toBe(200);
    expect(signedFetch).toHaveBeenLastCalledWith(
      '/daily-refresh',
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"login":"octocat"}' },
      'client',
      'octocat',
    );
  });
});
