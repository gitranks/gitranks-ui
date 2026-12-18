import { createPublicKey, generateKeyPairSync, type KeyObject } from 'node:crypto';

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

const derOf = (privateKey: KeyObject) => privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64');
const P256_KEY = derOf(pinned.privateKey);
const P256_PUBLIC = createPublicKey(pinned.privateKey);
/** A valid P-256 key whose public half is not the pinned one. */
const OTHER_P256_KEY = derOf(generateKeyPairSync('ec', { namedCurve: 'prime256v1' }).privateKey);

/** A fresh module and no key kept on the process, so the key is read again from the environment the test set. */
const load = async () => {
  vi.resetModules();
  delete (globalThis as Record<symbol, unknown>)[Symbol.for('gitranks-ui.signingKey')];
  return import('./service-token');
};

describe('readSigningKey', () => {
  it('reads no key when both values are unset or blank', async () => {
    const { readSigningKey } = await load();
    expect(readSigningKey({})).toEqual({ state: 'none' });
    expect(readSigningKey({ key: ' ', kid: '' })).toEqual({ state: 'none' });
  });

  it('reads the key and its kid', async () => {
    const { readSigningKey } = await load();
    const read = readSigningKey({ key: ` ${P256_KEY}\n`, kid: 'gitranks-ui-1' });
    expect(read.state).toBe('key');
    if (read.state !== 'key') return;
    expect(read.key.kid).toBe('gitranks-ui-1');
    expect(createPublicKey(read.key.privateKey).export({ type: 'spki', format: 'pem' })).toBe(
      P256_PUBLIC.export({ type: 'spki', format: 'pem' }),
    );
  });

  it.each([
    ['the key alone', { key: P256_KEY }, 'set together'],
    ['the kid alone', { kid: 'gitranks-ui-1' }, 'set together'],
    ["another signer's kid", { key: P256_KEY, kid: 'gitranks-1' }, 'not shaped gitranks-ui-<n>'],
    ['a kid numbered 0', { key: P256_KEY, kid: 'gitranks-ui-0' }, 'not shaped'],
    ['a kid with no pinned key', { key: P256_KEY, kid: 'gitranks-ui-2' }, "'gitranks-ui-2' has no pinned public key"],
    ['a P-256 key that is not the pinned one', { key: OTHER_P256_KEY, kid: 'gitranks-ui-1' }, 'not the key pinned'],
    ['a value that is not DER', { key: 'bm90IGEga2V5', kid: 'gitranks-ui-1' }, 'does not decode'],
    [
      'a P-384 key',
      { key: derOf(generateKeyPairSync('ec', { namedCurve: 'secp384r1' }).privateKey), kid: 'gitranks-ui-1' },
      'not a P-256 key',
    ],
    [
      'an RSA key',
      { key: derOf(generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey), kid: 'gitranks-ui-1' },
      'not a P-256 key',
    ],
  ])('refuses %s', async (_name, env, reason) => {
    const { readSigningKey } = await load();
    const read = readSigningKey(env);
    expect(read.state).toBe('refused');
    if (read.state === 'refused') expect(read.reason).toContain(reason);
  });

  it('never repeats a kid that fails its shape: it may be the key, the two values swapped', async () => {
    const { readSigningKey } = await load();
    const read = readSigningKey({ key: 'gitranks-ui-1', kid: P256_KEY });
    expect(read.state).toBe('refused');
    expect(JSON.stringify(read)).not.toContain(P256_KEY);
  });
});

describe('signServiceToken', () => {
  let info: ReturnType<typeof vi.spyOn>;
  let error: ReturnType<typeof vi.spyOn>;
  const logged = () => JSON.stringify([...info.mock.calls, ...error.mock.calls]);

  beforeEach(() => {
    info = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  const claims = { source: 'ssr', githubLogin: 'octocat' };
  const target = { audience: 'gitranks', surface: 'ssr' };

  it('signs ES256 with the key: kid in the header, issuer, audience, surface and 300 seconds', async () => {
    vi.stubEnv('JWT_SIGNING_KEY', P256_KEY);
    vi.stubEnv('JWT_SIGNING_KID', 'gitranks-ui-1');
    const { signServiceToken } = await load();

    const token = signServiceToken(claims, target, SECRET);

    const decoded = jwt.decode(token, { complete: true });
    expect(decoded?.header).toEqual({ alg: 'ES256', kid: 'gitranks-ui-1', typ: 'JWT' });
    const payload = jwt.verify(token, P256_PUBLIC, { algorithms: ['ES256'], audience: 'gitranks' }) as jwt.JwtPayload;
    expect(payload).toMatchObject({
      iss: 'gitranks-ui',
      aud: 'gitranks',
      surface: 'ssr',
      source: 'ssr',
      githubLogin: 'octocat',
    });
    expect(payload.exp! - payload.iat!).toBe(300);
    expect(() => jwt.verify(token, SECRET)).toThrow();
  });

  it('sends no surface when none is given', async () => {
    vi.stubEnv('JWT_SIGNING_KEY', P256_KEY);
    vi.stubEnv('JWT_SIGNING_KID', 'gitranks-ui-1');
    const { signServiceToken } = await load();

    const payload = jwt.decode(
      signServiceToken({ source: 'build' }, { audience: 'gitranks' }, SECRET),
    ) as jwt.JwtPayload;

    expect(payload).not.toHaveProperty('surface');
    expect(payload.source).toBe('build');
  });

  it('logs the kid once a process, never the key', async () => {
    vi.stubEnv('JWT_SIGNING_KEY', P256_KEY);
    vi.stubEnv('JWT_SIGNING_KID', 'gitranks-ui-1');
    const { signServiceToken } = await load();

    signServiceToken(claims, target, SECRET);
    signServiceToken(claims, target, SECRET);

    expect(info).toHaveBeenCalledTimes(1);
    expect(info).toHaveBeenCalledWith('[signing] signing with key gitranks-ui-1 (ES256)');
    expect(logged()).not.toContain(P256_KEY);
  });

  it('reads the key once: a change to the environment later is not seen', async () => {
    const { signServiceToken } = await load();
    signServiceToken(claims, target, SECRET);

    vi.stubEnv('JWT_SIGNING_KEY', P256_KEY);
    vi.stubEnv('JWT_SIGNING_KID', 'gitranks-ui-1');

    expect(jwt.decode(signServiceToken(claims, target, SECRET), { complete: true })?.header.alg).toBe('HS256');
  });

  it('signs HS256 with the shared secret when there is no key, as before', async () => {
    const { signServiceToken } = await load();

    const token = signServiceToken(claims, target, SECRET);

    const payload = jwt.verify(token, SECRET, { algorithms: ['HS256'] }) as jwt.JwtPayload;
    expect(payload).toMatchObject(claims);
    expect(payload).not.toHaveProperty('surface');
    expect(payload).not.toHaveProperty('iss');
    expect(payload).not.toHaveProperty('aud');
    expect(payload.exp! - payload.iat!).toBe(300);
    expect(info).toHaveBeenCalledWith('[signing] no signing key: calls are signed with the shared secret (HS256)');
  });

  it('signs HS256 when the key is refused, and logs why as an error without the value', async () => {
    vi.stubEnv('JWT_SIGNING_KEY', P256_KEY);
    vi.stubEnv('JWT_SIGNING_KID', 'other-site-1');
    const { signServiceToken } = await load();

    const token = signServiceToken(claims, target, SECRET);

    expect(() => jwt.verify(token, SECRET, { algorithms: ['HS256'] })).not.toThrow();
    expect(error).toHaveBeenCalledTimes(1);
    expect(String(error.mock.calls[0][0])).toContain('JWT_SIGNING_KID is not shaped gitranks-ui-<n>');
    expect(logged()).not.toContain(P256_KEY);
    expect(logged()).not.toContain('other-site-1');
  });

  it('signs HS256 with an error line when a valid P-256 key is not the pinned one', async () => {
    vi.stubEnv('JWT_SIGNING_KEY', OTHER_P256_KEY);
    vi.stubEnv('JWT_SIGNING_KID', 'gitranks-ui-1');
    const { signServiceToken } = await load();

    const token = signServiceToken(claims, target, SECRET);

    expect(jwt.decode(token, { complete: true })?.header.alg).toBe('HS256');
    expect(() => jwt.verify(token, SECRET, { algorithms: ['HS256'] })).not.toThrow();
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[signing] JWT_SIGNING_KEY is not the key pinned for 'gitranks-ui-1': the key is not used; calls are signed with the shared secret (HS256)",
    );
    expect(info).not.toHaveBeenCalled();
    expect(logged()).not.toContain(OTHER_P256_KEY);
  });

  it('keeps the key on the process: a fresh copy of the module neither reads nor logs it again', async () => {
    vi.stubEnv('JWT_SIGNING_KEY', P256_KEY);
    vi.stubEnv('JWT_SIGNING_KID', 'gitranks-ui-1');
    (await load()).signServiceToken(claims, target, SECRET);

    vi.resetModules();
    const again = await import('./service-token');
    const token = again.signServiceToken(claims, target, SECRET);

    expect(jwt.decode(token, { complete: true })?.header.alg).toBe('ES256');
    expect(info).toHaveBeenCalledTimes(1);
  });

  it('fails the call when there is neither a key nor a secret', async () => {
    const { signServiceToken } = await load();

    expect(() => signServiceToken(claims, target, undefined)).toThrow('no signing key and no shared secret');
  });
});
