import { createPublicKey } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import jwt from 'jsonwebtoken';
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
vi.mock('./signing-keys', () => ({ PINNED_PUBLIC_KEYS: { 'gitranks-ui-1': pinned.publicPem } }));

const SECRET = 'test-secret';
const KEY = pinned.privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64');
const PUBLIC = createPublicKey(pinned.privateKey);

/** A fresh module and no key kept on the process, so the key is read again from the environment the test set. */
const load = async () => {
  vi.resetModules();
  delete (globalThis as Record<symbol, unknown>)[Symbol.for('gitranks-ui.signingKey')];
  return (await import('./signed-fetch')).signedFetch;
};

describe('signedFetch', () => {
  let fetchMock: ReturnType<typeof vi.fn>;
  const sentToken = () => {
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    return new Headers(init.headers).get('Authorization')!.slice('Bearer '.length);
  };

  beforeEach(() => {
    vi.stubEnv('INTERNAL_JWT_SECRET', SECRET);
    vi.stubEnv('URI_GITRANKS', 'https://api.test');
    fetchMock = vi.fn().mockResolvedValue(Response.json({}));
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(console, 'info').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe('with the signing key', () => {
    beforeEach(() => {
      vi.stubEnv('JWT_SIGNING_KEY', KEY);
      vi.stubEnv('JWT_SIGNING_KID', 'gitranks-ui-1');
    });

    it('signs ES256 for the API, the request source as surface, with the viewer', async () => {
      const signedFetch = await load();
      await signedFetch('/graphql', {}, 'client', 'octocat', 'octo@example.com', true);

      const token = sentToken();
      expect(jwt.decode(token, { complete: true })?.header).toMatchObject({ alg: 'ES256', kid: 'gitranks-ui-1' });
      expect(jwt.verify(token, PUBLIC, { algorithms: ['ES256'], audience: 'gitranks' })).toMatchObject({
        iss: 'gitranks-ui',
        surface: 'client',
        source: 'client',
        githubLogin: 'octocat',
        accountEmail: 'octo@example.com',
        accountEmailVerified: true,
      });
      expect(fetchMock.mock.calls[0][0]).toBe('https://api.test/graphql');
    });

    it("names the account by GitHub's node id when given one, with or without an email, and never without a login", async () => {
      const signedFetch = await load();
      await signedFetch('/graphql', {}, 'ssr', 'octocat', undefined, undefined, 'U_kgDOAAjmPw');
      expect(jwt.decode(sentToken())).toMatchObject({ githubLogin: 'octocat', accountGithubNodeId: 'U_kgDOAAjmPw' });

      fetchMock.mockClear();
      await signedFetch('/graphql', {}, 'ssr', 'octocat', 'octo@example.com', true, 'U_kgDOAAjmPw');
      expect(jwt.decode(sentToken())).toMatchObject({
        accountEmailVerified: true,
        accountGithubNodeId: 'U_kgDOAAjmPw',
      });

      fetchMock.mockClear();
      await signedFetch('/graphql', {}, 'ssr', undefined, undefined, undefined, 'U_kgDOAAjmPw');
      expect(jwt.decode(sentToken())).not.toHaveProperty('accountGithubNodeId');
    });

    it('signs page renders as ssr by default', async () => {
      const signedFetch = await load();
      await signedFetch('/graphql');

      expect(jwt.decode(sentToken())).toMatchObject({ surface: 'ssr', source: 'ssr' });
    });
  });

  describe('during a build', () => {
    let dir: string;
    const named = (key: string, kid = 'gitranks-ui-1') => {
      writeFileSync(join(dir, 'key'), `${key}\n`);
      writeFileSync(join(dir, 'kid'), `${kid}\n`);
      vi.stubEnv('JWT_SIGNING_KEY_FILE', join(dir, 'key'));
      vi.stubEnv('JWT_SIGNING_KID_FILE', join(dir, 'kid'));
    };

    beforeEach(() => {
      dir = mkdtempSync(join(tmpdir(), 'build-key-'));
      vi.stubEnv('NEXT_PHASE', 'phase-production-build');
      vi.spyOn(console, 'error').mockImplementation(() => undefined);
    });
    afterEach(() => rmSync(dir, { recursive: true, force: true }));

    it('signs with the key in the files it names, as the surface `build`, for nobody', async () => {
      named(KEY);
      const signedFetch = await load();
      await signedFetch('/graphql', {}, 'ssr', 'octocat', 'octo@example.com', true, 'U_kgDOAAjmPw');

      const token = sentToken();
      expect(jwt.decode(token, { complete: true })?.header).toMatchObject({ alg: 'ES256', kid: 'gitranks-ui-1' });
      const { iat, exp, ...claims } = jwt.verify(token, PUBLIC, { algorithms: ['ES256'] }) as jwt.JwtPayload;
      expect(claims).toEqual({ iss: 'gitranks-ui', aud: 'gitranks', surface: 'build', source: 'build' });
      expect(exp! - iat!).toBe(300);
    });

    it.each([
      ['a key that is not one', () => named('no-key')],
      ['two empty files', () => named(' ', ' ')],
      ['a kid with no pinned key', () => named(KEY, 'gitranks-ui-2')],
      ['a file that is not there', () => vi.stubEnv('JWT_SIGNING_KEY_FILE', join(dir, 'none'))],
      ['one file named without the other', () => [named(KEY), vi.stubEnv('JWT_SIGNING_KID_FILE', '')]],
    ])('sends nothing, and never falls back to the shared secret: %s', async (_what, given) => {
      given();
      const signedFetch = await load();
      await expect(signedFetch('/graphql')).rejects.toThrow(/signing/);
      expect(fetchMock).not.toHaveBeenCalled();
      const logged = [console.error, console.info].flatMap((log) => vi.mocked(log).mock.calls).join();
      expect(logged).not.toContain('shared secret');
    });

    it('signs HS256 with the shared secret when it names no files', async () => {
      const signedFetch = await load();
      await signedFetch('/graphql', {}, 'ssr', 'octocat');
      expect(jwt.verify(sentToken(), SECRET, { algorithms: ['HS256'] })).toMatchObject({ source: 'build' });
      expect(jwt.decode(sentToken())).not.toHaveProperty('githubLogin');
    });
  });

  it('signs HS256 with the shared secret when there is no key, as before', async () => {
    const signedFetch = await load();
    await signedFetch('/graphql', {}, 'badge');

    const token = sentToken();
    expect(jwt.decode(token, { complete: true })?.header.alg).toBe('HS256');
    expect(jwt.verify(token, SECRET)).toMatchObject({ source: 'badge' });
    expect(jwt.decode(token)).not.toHaveProperty('surface');
  });
});
