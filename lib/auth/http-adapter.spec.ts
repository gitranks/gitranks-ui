import { createPublicKey } from 'node:crypto';

import jwt from 'jsonwebtoken';
import type { Adapter, AdapterAccount } from 'next-auth/adapters';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

/** The pinned key of these specs: `gitranks-ui-1` is pinned to its public half, as the real line pins the real key. */
const pinned = await vi.hoisted(async () => {
  const crypto = await import('node:crypto');
  const pair = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  return {
    privateKey: pair.privateKey,
    publicPem: pair.publicKey.export({ type: 'spki', format: 'pem' }).toString(),
  };
});
vi.mock('@/lib/signing-keys', () => ({ PINNED_PUBLIC_KEYS: { 'gitranks-ui-1': pinned.publicPem } }));

const KEY = pinned.privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64');
const PUBLIC = createPublicKey(pinned.privateKey);
const BASE = 'https://signin.test';
const USER_ID = '65f1a2b3c4d5e6f708192a3b';
const TOKEN = 'gho_16C7e42F292c6912E7710c838347Ae178B4a';
const REFRESH = 'ghr_1B4a2e77838347a7E420ce178F2E7c6912E169b6Bd1D7';

/** A fresh module and no key kept on the process, so the key is read again from the environment the test set. */
const load = async () => {
  vi.resetModules();
  delete (globalThis as Record<symbol, unknown>)[Symbol.for('gitranks-ui.signingKey')];
  return import('./http-adapter');
};

type Sent = { url: string; method: string; body: unknown; token: string; signal: AbortSignal | null };

describe('the sign-in store adapter', () => {
  let fetchMock: ReturnType<typeof vi.fn>;
  let adapter: Adapter;
  let module: Awaited<ReturnType<typeof load>>;

  const answer = (body: unknown, status = 200) =>
    fetchMock.mockResolvedValueOnce(status === 204 ? new Response(null, { status }) : Response.json(body, { status }));
  const sent = (index = 0): Sent => {
    const [url, init] = fetchMock.mock.calls[index] as [string, RequestInit];
    return {
      url,
      method: init.method ?? 'GET',
      body: typeof init.body === 'string' ? JSON.parse(init.body) : undefined,
      token: new Headers(init.headers).get('Authorization')!.slice('Bearer '.length),
      signal: init.signal ?? null,
    };
  };
  const claimsOf = (token: string) =>
    jwt.verify(token, PUBLIC, { algorithms: ['ES256'], audience: 'auth' }) as Record<string, unknown>;

  beforeEach(async () => {
    vi.stubEnv('JWT_SIGNING_KEY', KEY);
    vi.stubEnv('JWT_SIGNING_KID', 'gitranks-ui-1');
    vi.stubEnv('URI_AUTH', `${BASE}/`);
    vi.stubEnv('INTERNAL_JWT_SECRET', 'shared-secret');
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(console, 'info').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    module = await load();
    adapter = module.httpAdapter();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe('every call', () => {
    it('is signed with the key alone, for the store, from the ssr surface, and gives up after 5 seconds', async () => {
      answer({ user: null });
      await adapter.getUser?.(USER_ID);

      const call = sent();
      expect(call.url).toBe(`${BASE}/signin/users/${USER_ID}`);
      expect(jwt.decode(call.token, { complete: true })?.header).toMatchObject({ alg: 'ES256', kid: 'gitranks-ui-1' });
      expect(claimsOf(call.token)).toMatchObject({ iss: 'gitranks-ui', aud: 'auth', surface: 'ssr', source: 'ssr' });
      expect(call.signal).toBeInstanceOf(AbortSignal);
      expect(fetchMock).toHaveBeenCalledOnce();
    });

    it('is never signed with the shared secret: without the key nothing is sent', async () => {
      vi.stubEnv('JWT_SIGNING_KEY', '');
      vi.stubEnv('JWT_SIGNING_KID', '');
      adapter = (await load()).httpAdapter();

      await expect(adapter.getUser?.(USER_ID)).rejects.toThrow(/key alone/);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('needs the store address', async () => {
      vi.stubEnv('URI_AUTH', '');
      await expect(adapter.getUser?.(USER_ID)).rejects.toThrow(/URI_AUTH/);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('releases the answer it does not read before it throws', async () => {
      const response = Response.json({ message: 'nope' }, { status: 503 });
      const cancel = vi.spyOn(response.body!, 'cancel');
      fetchMock.mockResolvedValueOnce(response);

      await expect(adapter.getUser?.(USER_ID)).rejects.toThrow('answered 503');
      expect(cancel).toHaveBeenCalledOnce();
    });

    it('throws on any other status, naming the route but never the id or the email', async () => {
      answer({ message: 'nope' }, 500);
      await expect(adapter.getUser?.(USER_ID)).rejects.toThrow('sign-in store: GET /signin/users/:id answered 500');

      answer({ message: 'nope' }, 400);
      const failure = adapter.getUserByEmail?.('octo@example.com');
      await expect(failure).rejects.toThrow('POST /signin/users/by-email answered 400');
      await expect(failure).rejects.not.toThrow(/octo@example/);
    });

    it('waits 5 seconds inside a sign-in, and 45 for a deletion, which may revoke a grant first', async () => {
      const timeout = vi.spyOn(AbortSignal, 'timeout');
      answer({ user: null });
      await adapter.getUser?.(USER_ID);
      answer({ deleted: 1 });
      await adapter.unlinkAccount?.({ provider: 'github-contribute', providerAccountId: '583231' });
      answer({ accounts: 1, users: 1 });
      await adapter.deleteUser?.(USER_ID);
      answer({ accounts: 1, users: 1 });
      await module.deleteSignInUser(USER_ID, 'client');

      expect(timeout.mock.calls).toEqual([[5_000], [45_000], [45_000], [45_000]]);
    });

    it('is tried once: a store that does not answer fails the call', async () => {
      fetchMock.mockRejectedValueOnce(new DOMException('The operation timed out.', 'TimeoutError'));
      await expect(adapter.getUser?.(USER_ID)).rejects.toThrow(/timed out/);
      expect(fetchMock).toHaveBeenCalledOnce();
    });
  });

  describe('users', () => {
    it('creates one with the fields Auth.js gives, the date as ISO, and revives it', async () => {
      answer({
        id: USER_ID,
        name: 'Octo',
        email: 'octo@example.com',
        image: null,
        emailVerified: '2026-12-01T10:00:00.000Z',
      });
      const user = await adapter.createUser?.({
        id: 'a-uuid-auth-js-made',
        name: 'Octo',
        email: 'octo@example.com',
        image: null,
        emailVerified: new Date('2026-12-01T10:00:00.000Z'),
      });

      expect(sent()).toMatchObject({
        url: `${BASE}/signin/users`,
        method: 'POST',
        body: { name: 'Octo', email: 'octo@example.com', image: null, emailVerified: '2026-12-01T10:00:00.000Z' },
      });
      expect(sent().body).not.toHaveProperty('id');
      expect(user).toMatchObject({ id: USER_ID, email: 'octo@example.com' });
      expect(user?.emailVerified).toEqual(new Date('2026-12-01T10:00:00.000Z'));
    });

    it('reads one by id, null when there is none, and asks nothing for an id the store never makes', async () => {
      answer({ user: { id: USER_ID, email: 'octo@example.com', emailVerified: null, githubLogin: 'octocat' } });
      expect(await adapter.getUser?.(USER_ID)).toEqual({
        id: USER_ID,
        email: 'octo@example.com',
        emailVerified: null,
        githubLogin: 'octocat',
      });

      answer({ user: null });
      expect(await adapter.getUser?.(USER_ID)).toBeNull();

      expect(await adapter.getUser?.('not-an-id')).toBeNull();
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it('reads one by email with the email in the body, never in the address', async () => {
      answer({ user: null });
      expect(await adapter.getUserByEmail?.('octo@example.com')).toBeNull();

      expect(sent()).toMatchObject({
        url: `${BASE}/signin/users/by-email`,
        method: 'POST',
        body: { email: 'octo@example.com' },
      });
    });

    it('reads one by account, the store applying the sign-in rules', async () => {
      answer({ user: { id: USER_ID, emailVerified: null } });
      expect(await adapter.getUserByAccount?.({ provider: 'github-basic', providerAccountId: '583231' })).toMatchObject(
        {
          id: USER_ID,
        },
      );
      expect(sent()).toMatchObject({ url: `${BASE}/signin/users/by-account/github-basic/583231`, method: 'GET' });
    });

    it('finds no user for a provider or an account id the store does not keep, without asking', async () => {
      expect(await adapter.getUserByAccount?.({ provider: 'email', providerAccountId: '583231' })).toBeNull();
      expect(await adapter.getUserByAccount?.({ provider: 'github', providerAccountId: '../users' })).toBeNull();
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('updates the fields given', async () => {
      answer({ id: USER_ID, name: 'Octo Cat', emailVerified: null });
      const user = await adapter.updateUser?.({ id: USER_ID, name: 'Octo Cat', emailVerified: null });

      expect(sent()).toMatchObject({
        url: `${BASE}/signin/users/${USER_ID}`,
        method: 'PATCH',
        body: { name: 'Octo Cat', emailVerified: null },
      });
      expect(user).toMatchObject({ id: USER_ID, name: 'Octo Cat', emailVerified: null });
    });

    it('deletes one with its rows, from the ssr surface for Auth.js and the client one for the data removal', async () => {
      answer({ accounts: 2, users: 1 });
      await adapter.deleteUser?.(USER_ID);
      answer({ accounts: 0, users: 0 });
      expect(await module.deleteSignInUser(USER_ID, 'client')).toEqual({ accounts: 0, users: 0 });

      expect(sent(0)).toMatchObject({ url: `${BASE}/signin/users/${USER_ID}`, method: 'DELETE', body: undefined });
      expect(claimsOf(sent(0).token)).toMatchObject({ surface: 'ssr' });
      expect(claimsOf(sent(1).token)).toMatchObject({ surface: 'client', source: 'client' });
    });
  });

  describe('accounts', () => {
    const account = (patch: Partial<AdapterAccount>): AdapterAccount => ({
      userId: USER_ID,
      type: 'oauth',
      provider: 'github',
      providerAccountId: '583231',
      access_token: TOKEN,
      refresh_token: REFRESH,
      expires_at: 1_793_000_000,
      token_type: 'bearer',
      scope: 'read:user,user:email',
      id_token: 'an-id-token',
      expires_in: 28_800,
      refresh_token_expires_in: 15_897_600,
      ...patch,
    });
    const linked = { id: '75f1a2b3c4d5e6f708192a3c', userId: USER_ID, provider: 'github', providerAccountId: '583231' };

    it('links the token sign-in with its tokens, for the store to seal, and nothing else Auth.js passes', async () => {
      answer(linked, 201);
      await adapter.linkAccount?.(account({ providerAccountId: 583231 as unknown as string }));

      expect(sent()).toMatchObject({ url: `${BASE}/signin/accounts`, method: 'POST' });
      expect(sent().body).toEqual({
        userId: USER_ID,
        type: 'oauth',
        provider: 'github',
        providerAccountId: '583231',
        access_token: TOKEN,
        refresh_token: REFRESH,
        expires_at: 1_793_000_000,
        token_type: 'bearer',
        scope: 'read:user,user:email',
      });
    });

    it('never sends the light sign-in its tokens', async () => {
      answer({ ...linked, provider: 'github-basic' }, 201);
      await adapter.linkAccount?.(account({ provider: 'github-basic' }));

      expect(sent().body).toEqual({
        userId: USER_ID,
        type: 'oauth',
        provider: 'github-basic',
        providerAccountId: '583231',
      });
    });

    it("links the grant with the signed-in person's login", async () => {
      answer({ ...linked, provider: 'github-contribute' }, 201);
      await adapter.linkAccount?.({
        ...account({ provider: 'github-contribute', scope: 'public_repo' }),
        githubLogin: 'OctoCat',
      });

      expect(sent().body).toMatchObject({ provider: 'github-contribute', access_token: TOKEN, githubLogin: 'OctoCat' });
    });

    it('leaves out an expiry that is not whole epoch seconds', async () => {
      answer(linked, 201);
      await adapter.linkAccount?.(account({ expires_at: 1.5 }));
      expect(sent().body).not.toHaveProperty('expires_at');
    });

    it('fails the link the store refuses (an account linked twice, a user gone)', async () => {
      answer({ message: 'this GitHub account is already linked' }, 409);
      await expect(adapter.linkAccount?.(account({}))).rejects.toThrow('POST /signin/accounts answered 409');
    });

    it('unlinks one', async () => {
      answer({ deleted: 1 });
      await adapter.unlinkAccount?.({ provider: 'github-contribute', providerAccountId: '583231' });
      expect(sent()).toMatchObject({ url: `${BASE}/signin/accounts/github-contribute/583231`, method: 'DELETE' });
    });

    it("hands the token sign-in's event its fresh tokens, node id and login", async () => {
      answer(null, 204);
      await module.githubSignedIn(account({}), { login: 'octocat', node_id: 'MDQ6VXNlcjU4MzIzMQ==' });

      expect(sent()).toMatchObject({ url: `${BASE}/signin/accounts/github/583231`, method: 'PUT' });
      expect(sent().body).toEqual({
        access_token: TOKEN,
        refresh_token: REFRESH,
        expires_at: 1_793_000_000,
        token_type: 'bearer',
        scope: 'read:user,user:email',
        githubId: 'MDQ6VXNlcjU4MzIzMQ==',
        githubLogin: 'octocat',
      });
    });
  });

  it('reads whether the store can keep a grant', async () => {
    answer({ available: true });
    expect(await module.storeGrantAvailability()).toBe(true);
    answer({ available: false });
    expect(await module.storeGrantAvailability()).toBe(false);
    expect(sent()).toMatchObject({ url: `${BASE}/signin/grant-availability`, method: 'GET' });
  });

  describe('whether a token sign-in ended', () => {
    let warn: ReturnType<typeof vi.spyOn>;
    beforeEach(() => {
      warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    });

    it('says yes only when the store says so, asked as a press and waited for 3 seconds at most', async () => {
      const timeout = vi.spyOn(AbortSignal, 'timeout');
      answer({ state: 'sign_in_again' });
      expect(await module.tokenSignInEnded('octocat')).toBe(true);
      answer({ state: 'ok' });
      expect(await module.tokenSignInEnded('octocat')).toBe(false);

      expect(sent()).toMatchObject({ url: `${BASE}/signin/token-state/octocat`, method: 'GET' });
      expect(claimsOf(sent().token)).toMatchObject({ source: 'client' });
      expect(timeout.mock.calls).toEqual([[3_000], [3_000]]);
      expect(warn).not.toHaveBeenCalled();
    });

    it.each([400, 401, 403, 404, 429, 500, 503])('a %i is no ended sign-in, and names no login', async (status) => {
      answer({ state: 'sign_in_again' }, status);
      expect(await module.tokenSignInEnded('octocat')).toBe(false);
      expect(warn).toHaveBeenCalledOnce();
      expect(String(warn.mock.calls[0])).not.toContain('octocat');
    });

    it.each([
      ['a timeout', () => fetchMock.mockRejectedValueOnce(new DOMException('timed out', 'TimeoutError'))],
      ['no connection', () => fetchMock.mockRejectedValueOnce(new TypeError('fetch failed'))],
      ['an answer that is not JSON', () => fetchMock.mockResolvedValueOnce(new Response('<html>'))],
      ['another state', () => answer({ state: 'later' })],
      ['an empty answer', () => answer(null)],
    ])('%s is no ended sign-in', async (_, given) => {
      given();
      expect(await module.tokenSignInEnded('octocat')).toBe(false);
    });
  });
});
