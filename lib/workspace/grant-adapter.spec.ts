import { randomBytes } from 'node:crypto';

import type { Adapter, AdapterAccount } from 'next-auth/adapters';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { GRANT_REFUSED_PATH, GRANT_UNAVAILABLE_PATH, grantSignInAllowed, withContributeGrant } from './grant-adapter';
import * as api from '@/lib/contribute/__fixtures__/api-grant-seal';

const RING = `k1:${randomBytes(32).toString('base64')}`;
const TOKEN = 'gho_16C7e42F292c6912E7710c838347Ae178B4a';
const REFRESH = 'ghr_1B4a2e77838347a7E420ce178F2E7c6912E169b6Bd1D7';
const SESSION = { sub: 'user-1', githubLogin: 'OctoCat', authMode: 'identity' as const };
const STORED = { _id: 'row-new', userId: 'stored-user-1' };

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

const calls: string[] = [];
const base = {
  getUserByAccount: vi.fn(async () => ({ id: 'user-2', email: 'x', emailVerified: null })),
  linkAccount: vi.fn(async (account: AdapterAccount) => {
    calls.push('insert');
    return { ...account, ...STORED } as AdapterAccount;
  }),
  unlinkAccount: vi.fn(),
  createUser: vi.fn(async (user: { id: string }) => ({ ...user, id: 'user-new', email: 'x', emailVerified: null })),
  deleteUser: vi.fn(async () => undefined),
} satisfies Partial<Adapter>;

const readSession = vi.fn();
const removeOtherGrants = vi.fn(async () => {
  calls.push('remove others');
});
const adapter = withContributeGrant(base as Adapter, readSession, { kind: 'mongo', removeOtherGrants });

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
    process.env.CONTRIBUTE_GRANT_SEAL_KEYS = RING;
    calls.length = 0;
    base.linkAccount.mockClear();
    base.unlinkAccount.mockClear();
    base.getUserByAccount.mockClear();
    base.createUser.mockClear();
    base.deleteUser.mockReset();
    removeOtherGrants.mockClear();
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
    const available = () => true;
    readSession.mockResolvedValue(null);
    expect(await grantSignInAllowed({ login: 'octocat' }, readSession, available)).toBe(GRANT_REFUSED_PATH);

    readSession.mockResolvedValue(SESSION);
    expect(await grantSignInAllowed({ login: 'someone-else' }, readSession, available)).toBe(GRANT_REFUSED_PATH);
    expect(await grantSignInAllowed(undefined, readSession, available)).toBe(GRANT_REFUSED_PATH);
    expect(await grantSignInAllowed({ login: 'octocat' }, readSession, available)).toBe(true);
  });

  it('is refused while it cannot be stored here', async () => {
    expect(await grantSignInAllowed({ login: 'octocat' }, readSession, () => false)).toBe(GRANT_UNAVAILABLE_PATH);
  });

  it('never finds a user, so each grant is linked to the signed-in one', async () => {
    expect(await adapter.getUserByAccount?.({ provider: 'github-contribute', providerAccountId: '583231' })).toBeNull();
    expect(base.getUserByAccount).not.toHaveBeenCalled();
    expect(await adapter.getUserByAccount?.({ provider: 'github-basic', providerAccountId: '583231' })).toMatchObject({
      id: 'user-2',
    });
  });

  it('writes the row sealed, with the login, the account id as a string and the provider', async () => {
    await adapter.linkAccount?.(grantAccount({ providerAccountId: 583231 as unknown as string }));

    const row = base.linkAccount.mock.calls[0][0] as AdapterAccount & { githubLogin?: string };
    expect(row).toMatchObject({
      provider: 'github-contribute',
      providerAccountId: '583231',
      githubLogin: 'OctoCat',
      scope: 'public_repo',
      userId: 'user-1',
      type: 'oauth',
    });
    expect(JSON.stringify(row)).not.toContain(TOKEN);
    expect(api.openGrant(row.access_token, api.grantAadOf('583231'), api.sealKeyRingOf(RING)!)?.token).toBe(TOKEN);
  });

  it('writes the refresh token sealed and the expiry when GitHub gives them, never in the clear', async () => {
    await adapter.linkAccount?.(grantAccount({ refresh_token: REFRESH, expires_at: 1_793_000_000 }));

    const row = base.linkAccount.mock.calls[0][0] as AdapterAccount;
    expect(row.expires_at).toBe(1_793_000_000);
    expect(JSON.stringify(row)).not.toContain(REFRESH);
    expect(api.openGrant(row.refresh_token, api.grantRefreshAadOf('583231'), api.sealKeyRingOf(RING)!)?.token).toBe(
      REFRESH,
    );
  });

  it("inserts the new row first, then removes every other grant row of the user, by the new row's id", async () => {
    await adapter.linkAccount?.(grantAccount());

    expect(calls).toEqual(['insert', 'remove others']);
    expect(removeOtherGrants).toHaveBeenCalledWith({
      provider: 'github-contribute',
      userId: 'stored-user-1',
      keep: 'row-new',
    });
    expect(base.unlinkAccount).not.toHaveBeenCalled();
  });

  it('keeps the old row when the insert fails', async () => {
    base.linkAccount.mockRejectedValueOnce(new Error('write failed'));

    await expect(adapter.linkAccount?.(grantAccount())).rejects.toThrow('write failed');
    expect(removeOtherGrants).not.toHaveBeenCalled();
  });

  it('writes nothing without the key ring, rather than the token in the clear', async () => {
    delete process.env.CONTRIBUTE_GRANT_SEAL_KEYS;

    await expect(adapter.linkAccount?.(grantAccount({ refresh_token: REFRESH }))).rejects.toThrow(
      /CONTRIBUTE_GRANT_SEAL_KEYS/,
    );
    expect(calls).toEqual([]);
  });

  it('leaves the other sign-ins to the adapter as they were', async () => {
    const identity = grantAccount({ provider: 'github-basic' });
    await adapter.linkAccount?.(identity);

    expect(base.linkAccount).toHaveBeenCalledWith(identity);
    expect(removeOtherGrants).not.toHaveBeenCalled();
  });

  it.each([
    ['another user', { ...SESSION, sub: 'user-9' }],
    ['no session', null],
    ['a session without its user', { githubLogin: 'OctoCat' }],
  ])("refuses to link the grant to a user that is not the session's own: %s", async (_, session) => {
    readSession.mockResolvedValue(session);

    await expect(adapter.linkAccount?.(grantAccount())).rejects.toThrow(/signed-in user only/);
    expect(base.linkAccount).not.toHaveBeenCalled();
    expect(removeOtherGrants).not.toHaveBeenCalled();
  });

  describe("a refused grant's user", () => {
    const newUser = { id: 'auth-js-made-this', email: 'octo@example.com', emailVerified: null };

    it('is deleted when Auth.js made it for this sign-in, so no user is left without an account', async () => {
      const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
      const made = await adapter.createUser?.(newUser);

      await expect(adapter.linkAccount?.(grantAccount({ userId: made!.id }))).rejects.toThrow(/signed-in user only/);
      expect(base.deleteUser).toHaveBeenCalledExactlyOnceWith('user-new');
      expect(base.linkAccount).not.toHaveBeenCalled();
      expect(error).not.toHaveBeenCalled();
      error.mockRestore();
    });

    it('is kept, its id logged, when this sign-in did not make it', async () => {
      const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);

      await expect(adapter.linkAccount?.(grantAccount({ userId: 'user-9' }))).rejects.toThrow(/signed-in user only/);
      expect(base.deleteUser).not.toHaveBeenCalled();
      expect(error).toHaveBeenCalledWith(expect.stringContaining('user-9'));
      error.mockRestore();
    });

    it('is kept once another sign-in row was linked to it', async () => {
      const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
      await adapter.createUser?.(newUser);
      await adapter.linkAccount?.(grantAccount({ provider: 'github', userId: 'user-new' }));

      await expect(adapter.linkAccount?.(grantAccount({ userId: 'user-new' }))).rejects.toThrow(/signed-in user only/);
      expect(base.deleteUser).not.toHaveBeenCalled();
      error.mockRestore();
    });

    it('still refuses the grant when the delete fails', async () => {
      const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
      base.deleteUser.mockRejectedValueOnce(new Error('down'));
      await adapter.createUser?.(newUser);

      await expect(adapter.linkAccount?.(grantAccount({ userId: 'user-new' }))).rejects.toThrow(/signed-in user only/);
      expect(error).toHaveBeenCalledWith(expect.stringContaining('was not deleted'));
      error.mockRestore();
    });
  });

  describe('with the sign-in store (AUTH_STORE=http)', () => {
    const httpAdapter = withContributeGrant(base as Adapter, readSession, { kind: 'http' });

    it('sends the row as Auth.js gave it, with the signed-in login, and nothing else', async () => {
      const account = grantAccount({ refresh_token: REFRESH, expires_at: 1_793_000_000 });
      await httpAdapter.linkAccount?.(account);

      expect(base.linkAccount).toHaveBeenCalledWith({ ...account, githubLogin: 'OctoCat' });
      expect(removeOtherGrants).not.toHaveBeenCalled();
    });

    it('needs no key ring here', async () => {
      delete process.env.CONTRIBUTE_GRANT_SEAL_KEYS;
      await httpAdapter.linkAccount?.(grantAccount());
      expect(base.linkAccount).toHaveBeenCalledOnce();
    });

    it('still never finds a user for the grant', async () => {
      expect(
        await httpAdapter.getUserByAccount?.({ provider: 'github-contribute', providerAccountId: '583231' }),
      ).toBeNull();
      expect(base.getUserByAccount).not.toHaveBeenCalled();
    });

    it("refuses a user that is not the session's own, as a lookup that failed would make", async () => {
      readSession.mockResolvedValue({ ...SESSION, sub: 'user-9' });
      await expect(httpAdapter.linkAccount?.(grantAccount())).rejects.toThrow(/signed-in user only/);
      expect(base.linkAccount).not.toHaveBeenCalled();
    });

    it('waits for an availability read that is asynchronous', async () => {
      expect(await grantSignInAllowed({ login: 'octocat' }, readSession, async () => false)).toBe(
        GRANT_UNAVAILABLE_PATH,
      );
      expect(await grantSignInAllowed({ login: 'octocat' }, readSession, async () => true)).toBe(true);
    });
  });
});
