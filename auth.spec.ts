import type { NextAuthConfig } from 'next-auth';
import type { Adapter } from 'next-auth/adapters';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { seen, mongoAdapter, httpStore, updateOne } = vi.hoisted(() => {
  const updateOne = vi.fn(async () => ({}));
  return {
    seen: { config: null as NextAuthConfig | null, mongoClientLoaded: false },
    mongoAdapter: vi.fn(),
    httpStore: {
      adapter: {
        getUserByAccount: vi.fn(async () => null),
        linkAccount: vi.fn(async () => undefined),
      },
      githubSignedIn: vi.fn(async () => undefined),
    },
    updateOne,
  };
});

vi.mock('server-only', () => ({}));
vi.mock('next-auth', () => ({
  default: (config: NextAuthConfig) => {
    seen.config = config;
    return { handlers: {}, signIn: vi.fn(), signOut: vi.fn(), auth: vi.fn() };
  },
}));
vi.mock('@auth/mongodb-adapter', () => ({
  MongoDBAdapter: mongoAdapter.mockImplementation(() => ({ getUserByAccount: vi.fn(async () => null) })),
}));
vi.mock('@/lib/mongo-client', () => {
  seen.mongoClientLoaded = true;
  return { default: Promise.resolve({ db: () => ({ collection: () => ({ updateOne, deleteMany: vi.fn() }) }) }) };
});
vi.mock('@/lib/auth/http-adapter', () => ({
  httpAdapter: () => httpStore.adapter,
  githubSignedIn: httpStore.githubSignedIn,
}));
vi.mock('@/lib/workspace/first-fetch', () => ({ askFirstFetch: vi.fn(async () => undefined) }));
vi.mock('@/lib/workspace/session-token', () => ({ currentSessionToken: vi.fn(async () => null) }));

/** `auth.ts` as a server starts with `AUTH_STORE` set to `store` (unset when undefined). */
const start = async (store?: string) => {
  vi.resetModules();
  seen.config = null;
  seen.mongoClientLoaded = false;
  mongoAdapter.mockClear();
  if (store !== undefined) vi.stubEnv('AUTH_STORE', store);
  await import('./auth');
  return seen.config as unknown as NextAuthConfig & { adapter: Adapter };
};

const tokenSignIn = {
  account: {
    provider: 'github',
    type: 'oauth' as const,
    providerAccountId: '583231',
    access_token: 'gho_token',
    expires_in: 28_800,
  },
  profile: { login: 'octocat', node_id: 'MDQ6VXNlcjU4MzIzMQ==' },
};

describe('the sign-in store switch (AUTH_STORE)', () => {
  beforeEach(() => {
    httpStore.githubSignedIn.mockClear();
    httpStore.adapter.getUserByAccount.mockClear();
    updateOne.mockClear();
  });

  afterEach(() => vi.unstubAllEnvs());

  it('keeps the database by default, and for any value but http', async () => {
    for (const store of [undefined, '', 'mongo', 'HTTP', 'https']) {
      await start(store);
      expect(mongoAdapter, String(store)).toHaveBeenCalledOnce();
    }
  });

  it('keeps the token sign-in event writing the database on the default path', async () => {
    const config = await start();
    await config.events?.signIn?.(tokenSignIn as never);

    expect(updateOne).toHaveBeenCalledWith(
      { provider: 'github', providerAccountId: '583231' },
      {
        $set: expect.objectContaining({
          access_token: 'gho_token',
          githubId: 'MDQ6VXNlcjU4MzIzMQ==',
          githubLogin: 'octocat',
        }),
      },
    );
    expect(httpStore.githubSignedIn).not.toHaveBeenCalled();
  });

  describe('with http', () => {
    it('uses the sign-in store and never loads the database client', async () => {
      const config = await start('http');

      expect(mongoAdapter).not.toHaveBeenCalled();
      await config.adapter.getUserByAccount?.({ provider: 'github-basic', providerAccountId: '583231' });
      // The store applies the light sign-in's fallback itself: one ask, not two.
      expect(httpStore.adapter.getUserByAccount).toHaveBeenCalledOnce();
      expect(seen.mongoClientLoaded).toBe(false);
    });

    it("hands the token sign-in's event to the store", async () => {
      const config = await start('http');
      await config.events?.signIn?.(tokenSignIn as never);

      expect(httpStore.githubSignedIn).toHaveBeenCalledWith(tokenSignIn.account, tokenSignIn.profile);
      expect(updateOne).not.toHaveBeenCalled();
      expect(seen.mongoClientLoaded).toBe(false);
    });

    it('takes the value with spaces around it', async () => {
      await start(' http ');
      expect(mongoAdapter).not.toHaveBeenCalled();
    });
  });
});
