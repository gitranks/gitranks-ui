import { createPublicKey, generateKeyPairSync } from 'node:crypto';

import jwt from 'jsonwebtoken';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const SECRET = 'test-secret';
const pair = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
const KEY = pair.privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64');
const PUBLIC = createPublicKey(pair.privateKey);

/** A fresh module, so the key is read again from the environment the test set. */
const load = async () => {
  vi.resetModules();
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

    it('signs page renders as ssr by default', async () => {
      const signedFetch = await load();
      await signedFetch('/graphql');

      expect(jwt.decode(sentToken())).toMatchObject({ surface: 'ssr', source: 'ssr' });
    });

    it('sends the build no surface, only its source', async () => {
      vi.stubEnv('NEXT_PHASE', 'phase-production-build');
      const signedFetch = await load();
      await signedFetch('/graphql', {}, 'ssr', 'octocat');

      const payload = jwt.decode(sentToken()) as jwt.JwtPayload;
      expect(payload).not.toHaveProperty('surface');
      expect(payload).not.toHaveProperty('githubLogin');
      expect(payload.source).toBe('build');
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
