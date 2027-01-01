import { print } from 'graphql';
import { NextRequest } from 'next/server';
import type { Session } from 'next-auth';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GlobalRankByLoginDocument } from '@/types/generated/operations';

const { graphqlDirect, fetchGlobalTiers, current } = vi.hoisted(() => ({
  graphqlDirect: vi.fn(),
  fetchGlobalTiers: vi.fn(async () => null),
  current: { session: null as Session | null },
}));

type Handler = (req: NextRequest & { auth: Session | null }) => unknown;

vi.mock('@/auth', () => ({
  auth: (handler: Handler) => (req: NextRequest & { auth: Session | null }) => {
    req.auth = current.session;
    return handler(req);
  },
}));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect }));
vi.mock('next/cache', () => ({ cacheLife: vi.fn() }));
vi.mock('@/lib/home/landing-data', () => ({ fetchGlobalTiers }));

const { GET } = (await import('./route')) as unknown as { GET: (req: NextRequest) => Promise<Response> };

const get = (login?: string) =>
  GET(new NextRequest(`https://gitranks.com/api/me/rank-card${login === undefined ? '' : `?login=${login}`}`));

const signIn = (githubLogin: string) => {
  current.session = { user: { githubLogin }, expires: '2099-01-01T00:00:00.000Z' };
};

const ranked = (login: string) => ({
  globalRankByLogin: {
    s: 1,
    sM: 2,
    c: null,
    cM: null,
    f: null,
    fM: null,
    user: { login, s: 10, c: 0, f: 0, country: 'Ukraine' },
  },
});

describe('the rank card route', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    current.session = null;
  });

  it('refuses a visitor without a session, without asking the API', async () => {
    const response = await get('octocat');

    expect(response.status).toBe(401);
    expect(response.headers.get('cache-control')).toBe('private, no-store');
    expect(graphqlDirect).not.toHaveBeenCalled();
  });

  it('refuses a session that carries an error, and the browser keeps nothing', async () => {
    signIn('octocat');
    current.session = { ...(current.session as unknown as Session), error: 'RefreshTokenError' };

    const response = await get('octocat');

    expect(response.status).toBe(401);
    expect(response.headers.get('cache-control')).toBe('private, no-store');
    expect(graphqlDirect).not.toHaveBeenCalled();
  });

  it.each([
    ['no login', undefined],
    ['another login', 'someone'],
  ])('refuses %s in the url, without asking the API', async (_, login) => {
    signIn('octocat');
    const response = await get(login);

    expect(response.status).toBe(400);
    expect(response.headers.get('cache-control')).toBe('private, no-store');
    expect(graphqlDirect).not.toHaveBeenCalled();
  });

  it("answers the session's own card at its own login, in any case", async () => {
    signIn('OctoCat');
    graphqlDirect.mockResolvedValueOnce(ranked('OctoCat'));

    const response = await get('octocat');

    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('private, max-age=300');
    const card = await response.json();
    expect(card.login).toBe('OctoCat');
    // The country rankings mark the viewer's own country with it.
    expect(card.country).toBe('Ukraine');
    expect(graphqlDirect).toHaveBeenCalledWith(expect.anything(), { login: 'OctoCat' });
  });

  it('answers the provisional place first, with the monthly change of a profile the last run ranked', async () => {
    signIn('octocat');
    const { globalRankByLogin } = ranked('octocat');
    graphqlDirect.mockResolvedValueOnce({
      globalRankByLogin: {
        ...globalRankByLogin,
        s: 40,
        sM: 50,
        sProvisional: 35,
        cM: 9,
        cProvisional: 7,
        f: 3,
        fProvisional: 0,
      },
    });

    const { rankings } = await (await get('octocat')).json();

    expect(rankings.s).toMatchObject({ position: 35, previous: 50 });
    expect(rankings.c).toMatchObject({ position: 7, previous: null });
    expect(rankings.f).toMatchObject({ position: 3 });
  });

  it('asks the API for the provisional places', () => {
    const query = print(GlobalRankByLoginDocument);

    for (const field of ['sProvisional', 'cProvisional', 'fProvisional']) {
      expect(query).toContain(field);
    }
  });

  it('never lets the browser keep a failed read', async () => {
    signIn('octocat');
    graphqlDirect.mockRejectedValueOnce(new Error('down'));

    const response = await get('octocat');

    expect(response.status).toBe(502);
    expect(response.headers.get('cache-control')).toBe('private, no-store');
  });

  it('answers 404 for a session that is not ranked', async () => {
    signIn('newcomer');
    graphqlDirect.mockResolvedValueOnce({ globalRankByLogin: null });

    const response = await get('newcomer');

    expect(response.status).toBe(404);
    expect(response.headers.get('cache-control')).toBe('private, max-age=300');
  });
});
