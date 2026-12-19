import type { Adapter, AdapterAccount } from 'next-auth/adapters';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { GRANT_REFUSED_PATH, GRANT_UNAVAILABLE_PATH, grantSignInAllowed, withContributeGrant } from './grant-adapter';

const TOKEN = 'gho_16C7e42F292c6912E7710c838347Ae178B4a';
const REFRESH = 'ghr_1B4a2e77838347a7E420ce178F2E7c6912E169b6Bd1D7';
const SESSION = { sub: 'user-1', githubLogin: 'OctoCat', authMode: 'identity' as const };

const grantAccount = (patch: Partial<AdapterAccount> = {}): AdapterAccount => ({
  provider: 'github-contribute',
  type: 'oauth',
  providerAccountId: '583231',
  userId: 'user-1',
  access_token: TOKEN,
  token_type: 'bearer',
  scope: 'public_repo',
  ...patch,
});

const base = {
  getUserByAccount: vi.fn(async () => ({ id: 'user-2', email: 'x', emailVerified: null })),
  linkAccount: vi.fn(async (account: AdapterAccount) => account),
  unlinkAccount: vi.fn(),
} satisfies Partial<Adapter>;

const readSession = vi.fn();
const adapter = withContributeGrant(base as Adapter, readSession);

const providerScopeOf = async (env: Record<string, string>) => {
  vi.resetModules();
  for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
  const { default: config } = await import('@/auth.config');
  vi.unstubAllEnvs();
  const provider = (config.providers as unknown as { options?: Record<string, any> }[]).find(
    (entry) => entry.options?.id === 'github-contribute',
  );
  return provider ? (provider.options?.authorization?.params?.scope as string) : null;
};

describe('the GitHub grant in Auth.js (pull request access)', () => {
  beforeEach(() => {
    base.linkAccount.mockClear();
    base.unlinkAccount.mockClear();
    base.getUserByAccount.mockClear();
    readSession.mockReset();
    readSession.mockResolvedValue(SESSION);
  });

  it('is a third GitHub provider asking for public_repo only, registered only with its app id and secret', async () => {
    const scope = await providerScopeOf({ AUTH_GITHUB_CONTRIBUTE_ID: 'id', AUTH_GITHUB_CONTRIBUTE_SECRET: 'secret' });
    expect(scope).toBe('public_repo');
    expect(scope).not.toMatch(/workflow/);

    expect(await providerScopeOf({ AUTH_GITHUB_CONTRIBUTE_ID: 'id', AUTH_GITHUB_CONTRIBUTE_SECRET: '' })).toBeNull();
    expect(
      await providerScopeOf({ AUTH_GITHUB_CONTRIBUTE_ID: '', AUTH_GITHUB_CONTRIBUTE_SECRET: 'secret' }),
    ).toBeNull();
  });

  it('is linked only from a signed-in session, for the same GitHub account', async () => {
    const available = async () => true;
    readSession.mockResolvedValue(null);
    expect(await grantSignInAllowed({ login: 'octocat' }, readSession, available)).toBe(GRANT_REFUSED_PATH);

    readSession.mockResolvedValue(SESSION);
    expect(await grantSignInAllowed({ login: 'someone-else' }, readSession, available)).toBe(GRANT_REFUSED_PATH);
    expect(await grantSignInAllowed(undefined, readSession, available)).toBe(GRANT_REFUSED_PATH);
    expect(await grantSignInAllowed({ login: 'octocat' }, readSession, available)).toBe(true);
  });

  it('is refused while it cannot be stored', async () => {
    expect(await grantSignInAllowed({ login: 'octocat' }, readSession, async () => false)).toBe(GRANT_UNAVAILABLE_PATH);
  });

  it('never finds a user, so each grant is linked to the signed-in one', async () => {
    expect(await adapter.getUserByAccount?.({ provider: 'github-contribute', providerAccountId: '583231' })).toBeNull();
    expect(base.getUserByAccount).not.toHaveBeenCalled();
    expect(await adapter.getUserByAccount?.({ provider: 'github-basic', providerAccountId: '583231' })).toMatchObject({
      id: 'user-2',
    });
  });

  it('sends the row as Auth.js gave it, with the signed-in login, and nothing else', async () => {
    const account = grantAccount({ refresh_token: REFRESH, expires_at: 1_793_000_000 });
    await adapter.linkAccount?.(account);

    expect(base.linkAccount).toHaveBeenCalledOnce();
    expect(base.linkAccount).toHaveBeenCalledWith({ ...account, githubLogin: 'OctoCat' });
    expect(base.unlinkAccount).not.toHaveBeenCalled();
  });

  it('fails the link the store refuses', async () => {
    base.linkAccount.mockRejectedValueOnce(new Error('sign-in store: POST /signin/accounts answered 400'));
    await expect(adapter.linkAccount?.(grantAccount())).rejects.toThrow('answered 400');
  });

  it.each([
    ['another user', { ...SESSION, sub: 'user-9' }],
    ['no session', null],
    ['a session without its user', { githubLogin: 'OctoCat' }],
  ])("refuses to link the grant to a user that is not the session's own: %s", async (_, session) => {
    readSession.mockResolvedValue(session);

    await expect(adapter.linkAccount?.(grantAccount())).rejects.toThrow(/signed-in user only/);
    expect(base.linkAccount).not.toHaveBeenCalled();
  });

  it('leaves the other sign-ins to the adapter as they were', async () => {
    const identity = grantAccount({ provider: 'github-basic' });
    await adapter.linkAccount?.(identity);

    expect(base.linkAccount).toHaveBeenCalledWith(identity);
    expect(readSession).not.toHaveBeenCalled();
  });
});
