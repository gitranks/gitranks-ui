import { NextRequest } from 'next/server';
import type { Session } from 'next-auth';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';

const { current } = vi.hoisted(() => ({ current: { session: null as Session | null } }));

type Handler = (req: NextRequest & { auth: Session | null }) => unknown;

// `auth(handler)` hands the handler the request with its session.
vi.mock('@/auth', () => ({
  auth: (handler: Handler) => (req: NextRequest & { auth: Session | null }) => {
    req.auth = current.session;
    return handler(req);
  },
}));

const { POST } = (await import('./route')) as unknown as { POST: (req: NextRequest) => Promise<Response> };

const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
afterAll(() => warn.mockRestore());

const report = (body: unknown, type = 'application/json') =>
  POST(
    new NextRequest('https://gitranks.com/api/page-error', {
      method: 'POST',
      headers: { 'Content-Type': type },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  );

beforeEach(() => {
  warn.mockClear();
  current.session = { user: { githubLogin: 'octocat' }, expires: '2099-01-01T00:00:00.000Z' } as Session;
});

describe('a "try again" page\'s report', () => {
  it("logs one line with the login, the path, the digest and the error's name: a server error's message is Next's own", async () => {
    const response = await report({
      path: '/my/pull-requests/acme/widgets/42/approve',
      digest: '1234',
      name: 'Error',
      message: 'An error occurred\nin the render',
    });
    expect(response.status).toBe(204);
    expect(warn).toHaveBeenCalledWith(
      'Page did not load for octocat: /my/pull-requests/acme/widgets/42/approve [digest 1234] Error',
    );
  });

  it('cuts each field short and keeps a browser error without a digest', async () => {
    await report({ path: `/my/${'p'.repeat(500)}`, name: 'TypeError', message: 'm'.repeat(500) });
    const line = String(warn.mock.calls[0][0]);
    expect(line).not.toContain('digest');
    expect(line).toContain(` TypeError: ${'m'.repeat(120)}`);
    expect(line).not.toContain('m'.repeat(121));
    expect(line).not.toContain('p'.repeat(200));
  });

  it('turns control characters and line separators into spaces, so a report cannot forge a line', async () => {
    await report({ path: '/my\n[fake] line', name: 'Type\u001b[2KError', message: 'a\u2028b\u0085c\vd' });
    expect(warn).toHaveBeenCalledWith('Page did not load for octocat: /my [fake] line Type [2KError: a b c d');
  });

  it('reads no report larger than 4 KB', async () => {
    await report({ path: '/my', message: 'm'.repeat(5000) });
    expect(warn).not.toHaveBeenCalled();
  });

  it('logs nothing signed out, for a body that is not JSON, or without a page path', async () => {
    current.session = null;
    expect((await report({ path: '/my' })).status).toBe(204);
    current.session = { user: { githubLogin: 'octocat' }, expires: '2099-01-01T00:00:00.000Z' } as Session;
    expect((await report('path=/my', 'application/x-www-form-urlencoded')).status).toBe(204);
    expect((await report('{not json')).status).toBe(204);
    expect((await report({ path: 'https://elsewhere.example' })).status).toBe(204);
    expect(warn).not.toHaveBeenCalled();
  });

  it('logs nothing for a session that carries an error', async () => {
    current.session = { ...(current.session as unknown as Session), error: 'RefreshTokenError' };
    expect((await report({ path: '/my' })).status).toBe(204);
    expect(warn).not.toHaveBeenCalled();
  });
});
