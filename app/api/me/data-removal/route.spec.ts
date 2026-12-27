import { NextRequest } from 'next/server';
import type { Session } from 'next-auth';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { signedFetch, deleteSignInUser, revalidateTag, sessionTokenOf, current } = vi.hoisted(() => ({
  sessionTokenOf: vi.fn(async (): Promise<unknown> => ({ githubLogin: 'OctoCat', githubNodeId: 'U_kgDOAAjmPw' })),
  signedFetch: vi.fn(),
  deleteSignInUser: vi.fn(),
  revalidateTag: vi.fn(),
  current: { session: null as Session | null },
}));

type Handler = (req: NextRequest & { auth: Session | null }) => unknown;

vi.mock('@/auth', () => ({
  auth: (handler: Handler) => (req: NextRequest & { auth: Session | null }) => {
    req.auth = current.session;
    return handler(req);
  },
}));
vi.mock('server-only', () => ({}));
vi.mock('@/lib/signed-fetch', () => ({ signedFetch }));
vi.mock('@/lib/auth/session-token', () => ({ sessionTokenOf }));
vi.mock('@/lib/auth/http-adapter', () => ({ deleteSignInUser }));
vi.mock('next/cache', () => ({ revalidateTag }));

const { GET, POST } = (await import('./route')) as unknown as {
  GET: (req: NextRequest) => Promise<Response>;
  POST: (req: NextRequest) => Promise<Response>;
};

const USER_ID = '65f1a2b3c4d5e6f708192a3b';

const signIn = (githubLogin: string) => {
  current.session = { user: { githubLogin, id: USER_ID }, expires: '2099-01-01T00:00:00.000Z' };
};

const post = (body: unknown, contentType = 'application/json') =>
  POST(
    new NextRequest('https://gitranks.com/api/me/data-removal', {
      method: 'POST',
      body: JSON.stringify(body),
      headers: { 'Content-Type': contentType },
    }),
  );

const upstream = (status: number, body: unknown) =>
  signedFetch.mockResolvedValueOnce(
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }),
  );

describe('data removal route', () => {
  beforeEach(() => {
    signedFetch.mockReset();
    deleteSignInUser.mockReset();
    revalidateTag.mockReset();
    current.session = null;
  });

  it('refuses a signed-out caller, without asking the API or touching sign-ins', async () => {
    const read = await GET(new NextRequest('https://gitranks.com/api/me/data-removal'));
    const removal = await post({ confirm: 'octocat' });
    for (const response of [read, removal]) {
      expect(response.status).toBe(401);
      expect(response.headers.get('Cache-Control')).toBe('private, no-store');
    }
    expect(signedFetch).not.toHaveBeenCalled();
    expect(deleteSignInUser).not.toHaveBeenCalled();
  });

  it('refuses a session that carries an error the same way: nothing is removed', async () => {
    signIn('octocat');
    current.session = { ...(current.session as unknown as Session), error: 'RefreshTokenError' };
    expect((await GET(new NextRequest('https://gitranks.com/api/me/data-removal'))).status).toBe(401);
    expect((await post({ confirm: 'octocat' })).status).toBe(401);
    expect(signedFetch).not.toHaveBeenCalled();
    expect(deleteSignInUser).not.toHaveBeenCalled();
  });

  it('reads the status as the signed-in user', async () => {
    signIn('OctoCat');
    upstream(200, { removed: false });

    const response = await GET(new NextRequest('https://gitranks.com/api/me/data-removal'));

    expect(await response.json()).toEqual({ removed: false });
    expect(signedFetch).toHaveBeenCalledWith('/user-removal/status', {}, 'client', 'OctoCat');
  });

  it.each([[{}], [{ confirm: 'someone-else' }], [{ confirm: 7 }]])(
    'removes nothing without the signed-in login typed in: %j',
    async (body) => {
      signIn('OctoCat');
      expect((await post(body)).status).toBe(400);
      expect(signedFetch).not.toHaveBeenCalled();
    },
  );

  it("removes the signed-in user's data, then this sign-in's own rows, and expires the profile", async () => {
    signIn('OctoCat');
    upstream(200, { status: 'removed', login: 'octocat', profile: true });

    const response = await post({ confirm: ' octocat ' });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: 'removed', profile: true });
    expect(signedFetch).toHaveBeenCalledWith(
      '/user-removal',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ confirm: 'octocat' }) }),
      'client',
      'OctoCat',
      undefined,
      undefined,
      'U_kgDOAAjmPw',
    );
    expect(deleteSignInUser).toHaveBeenCalledWith(USER_ID, 'client');
    expect(revalidateTag.mock.calls).toEqual([['profile:octocat', { expire: 0 }]]);
  });

  it('refuses a body that is not JSON, as a cross-site form would send', async () => {
    signIn('OctoCat');
    expect((await post({ confirm: 'OctoCat' }, 'application/x-www-form-urlencoded')).status).toBe(415);
    expect(signedFetch).not.toHaveBeenCalled();
  });

  it('still reports the removal when deleting the sign-in here fails', async () => {
    signIn('OctoCat');
    upstream(200, { status: 'removed', login: 'OctoCat', profile: true });
    deleteSignInUser.mockRejectedValueOnce(new Error('sign-in store: DELETE /signin/users/:id answered 503'));
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    try {
      const response = await post({ confirm: 'OctoCat' });
      expect(response.status).toBe(200);
      expect(revalidateTag).toHaveBeenCalledWith('profile:octocat', { expire: 0 });
    } finally {
      error.mockRestore();
    }
  });

  it('keeps the sign-in when the API refused the removal', async () => {
    signIn('OctoCat');
    upstream(502, { message: 'down' });

    expect((await post({ confirm: 'OctoCat' })).status).toBe(502);
    expect(deleteSignInUser).not.toHaveBeenCalled();
  });

  it('answers 502, never 401, to a signed-in user when the API refuses the site’s own call', async () => {
    signIn('OctoCat');
    upstream(401, { message: 'Unauthorized' });
    expect((await GET(new NextRequest('https://gitranks.com/api/me/data-removal'))).status).toBe(502);

    upstream(401, { message: 'Unauthorized' });
    expect((await post({ confirm: 'OctoCat' })).status).toBe(502);
    expect(deleteSignInUser).not.toHaveBeenCalled();
  });

  it('asks nothing for a session whose user id the store never made', async () => {
    current.session = { user: { githubLogin: 'OctoCat', id: 'not-an-id' }, expires: '2099-01-01T00:00:00.000Z' };
    upstream(200, { status: 'removed', login: 'OctoCat', profile: false });

    expect((await post({ confirm: 'OctoCat' })).status).toBe(200);
    expect(deleteSignInUser).not.toHaveBeenCalled();
  });
});
