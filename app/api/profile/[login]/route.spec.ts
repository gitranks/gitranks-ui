import { NextRequest } from 'next/server';
import type { Session } from 'next-auth';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { signedFetch, revalidateTag, current } = vi.hoisted(() => ({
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
    current.session = null;
  });

  it('asks for a new sign-in when the token no longer refreshes, and starts no fetch', async () => {
    current.session = tokenUser('RefreshTokenError');

    const res = await post();

    expect(res.status).toBe(401);
    expect(await res.json()).toMatchObject({ signInAgain: true });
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
