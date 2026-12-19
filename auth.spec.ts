import type { NextAuthConfig } from 'next-auth';
import type { Adapter } from 'next-auth/adapters';
import { describe, expect, it, vi } from 'vitest';

const { seen, store } = vi.hoisted(() => ({
  seen: { config: null as NextAuthConfig | null },
  store: {
    adapter: {
      getUserByAccount: vi.fn(async () => null),
      linkAccount: vi.fn(async () => undefined),
    },
    githubSignedIn: vi.fn(async () => undefined),
  },
}));

vi.mock('server-only', () => ({}));
vi.mock('next-auth', () => ({
  default: (config: NextAuthConfig) => {
    seen.config = config;
    return { handlers: {}, signIn: vi.fn(), signOut: vi.fn(), auth: vi.fn() };
  },
}));
vi.mock('@/lib/auth/http-adapter', () => ({
  httpAdapter: () => store.adapter,
  githubSignedIn: store.githubSignedIn,
}));
vi.mock('@/lib/workspace/first-fetch', () => ({ askFirstFetch: vi.fn(async () => undefined) }));
vi.mock('@/lib/workspace/session-token', () => ({ currentSessionToken: vi.fn(async () => null) }));

await import('./auth');
const config = seen.config as unknown as NextAuthConfig & { adapter: Adapter };

describe('Auth.js over the sign-in store', () => {
  it('keeps users and accounts in the store, which applies the account rules itself', async () => {
    await config.adapter.getUserByAccount?.({ provider: 'github-basic', providerAccountId: '583231' });
    // The light sign-in's fallback to the token sign-in's user is the store's: one ask, not two.
    expect(store.adapter.getUserByAccount).toHaveBeenCalledOnce();

    // The grant never finds a user (`withContributeGrant`).
    expect(
      await config.adapter.getUserByAccount?.({ provider: 'github-contribute', providerAccountId: '583231' }),
    ).toBeNull();
    expect(store.adapter.getUserByAccount).toHaveBeenCalledOnce();
  });

  it("hands the token sign-in's event its fresh tokens, and nothing for the light sign-in", async () => {
    const account = { provider: 'github', type: 'oauth' as const, providerAccountId: '583231', access_token: 'gho_t' };
    const profile = { login: 'octocat', node_id: 'MDQ6VXNlcjU4MzIzMQ==' };

    await config.events?.signIn?.({ account, profile } as never);
    await config.events?.signIn?.({ account: { ...account, provider: 'github-basic' }, profile } as never);

    expect(store.githubSignedIn).toHaveBeenCalledOnce();
    expect(store.githubSignedIn).toHaveBeenCalledWith(account, profile);
  });

  it('keeps JWT sessions and never turns the debug log on', () => {
    expect(config.session).toEqual({ strategy: 'jwt' });
    expect(config.debug).toBe(false);
  });
});
