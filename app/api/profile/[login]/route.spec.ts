import { NextRequest } from 'next/server';
import type { Session } from 'next-auth';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { signedFetch, revalidateTag, tokenSignInEnded, current } = vi.hoisted(() => ({
  tokenSignInEnded: vi.fn(),
  signedFetch: vi.fn(),
  revalidateTag: vi.fn(),
  current: { session: null as Session | null },
}));

type Handler = (req: NextRequest & { auth: Session | null }, ctx: unknown) => unknown;

vi.mock('@/auth', () => ({
  auth: (handler: Handler) => (req: NextRequest & { auth: Session | null }, ctx: unknown) => {
    req.auth = current.session;
    return handler(req, ctx);
  },
}));
vi.mock('@/lib/signed-fetch', () => ({ signedFetch }));
vi.mock('@/lib/auth/http-adapter', () => ({ tokenSignInEnded }));
vi.mock('next/cache', () => ({ revalidateTag }));

const { POST } = (await import('./route')) as unknown as {
  POST: (req: NextRequest, ctx: { params: Promise<{ login: string }> }) => Promise<Response>;
};

const post = () =>
  POST(new NextRequest('https://gitranks.com/api/profile/octo-dev', { method: 'POST' }), {
    params: Promise.resolve({ login: 'octo-dev' }),
  });

const tokenUser = (error?: string) =>
  ({ user: { githubLogin: 'mona-dev', authMode: 'token' }, expires: '2099-01-01T00:00:00.000Z', error }) as Session;

describe('the profile fetch route', () => {
  beforeEach(() => {
    signedFetch.mockReset();
    revalidateTag.mockReset();
    tokenSignInEnded.mockReset().mockResolvedValue(false);
    current.session = null;
  });

  it.each([
    ['the token no longer refreshes', () => tokenUser('RefreshTokenError')],
    ['the session is gone', () => null],
  ])('asks for a new sign-in when %s, and starts no fetch', async (_, session) => {
    current.session = session();

    const res = await post();

    expect(res.status).toBe(401);
    expect(await res.json()).toMatchObject({ signInAgain: true });
    expect(signedFetch).not.toHaveBeenCalled();
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it('keeps the 403 for a light sign-in, whatever its error', async () => {
    current.session = { ...tokenUser('RefreshTokenError'), user: { githubLogin: 'mona-dev', authMode: 'identity' } };

    expect((await post()).status).toBe(403);
    expect(tokenSignInEnded).not.toHaveBeenCalled();
    expect(signedFetch).not.toHaveBeenCalled();
  });

  it('refuses with its own mark once the token sign-in ended, and starts no fetch', async () => {
    current.session = tokenUser();
    tokenSignInEnded.mockResolvedValueOnce(true);

    const res = await post();

    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ message: 'Your GitHub sign-in expired', signInExpired: true });
    expect(tokenSignInEnded).toHaveBeenCalledExactlyOnceWith('mona-dev');
    expect(signedFetch).not.toHaveBeenCalled();
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("starts the fetch on the visitor's token while the sign-in holds", async () => {
    current.session = tokenUser();
    signedFetch.mockResolvedValueOnce(Response.json({ ok: true }));

    const res = await post();

    expect(res.status).toBe(200);
    expect(signedFetch).toHaveBeenCalledOnce();
    expect(JSON.parse(signedFetch.mock.calls[0][1].body)).toEqual({ userLogin: 'mona-dev', loginToFetch: 'octo-dev' });
  });
});
