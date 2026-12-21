import { generateKeyPairSync, type KeyObject } from 'node:crypto';

import jwt from 'jsonwebtoken';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const api = await vi.hoisted(async () => {
  const { generateKeyPairSync } = await import('node:crypto');
  const pair = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  return { privateKey: pair.privateKey, publicPem: pair.publicKey.export({ type: 'spki', format: 'pem' }).toString() };
});
vi.mock('@/lib/signing-keys', () => ({ API_PUBLIC_KEYS: { 'gitranks-1': api.publicPem } }));

const { isApiToken } = await import('./api-token');

const NOW = Date.UTC(2026, 11, 21, 12);
const now = NOW / 1000;

/** The claims of the API's token; a claim set to `undefined` is left out. */
const tokenOf = (claims: object = {}, options: jwt.SignOptions = {}, key: KeyObject = api.privateKey) => {
  const payload = { iss: 'gitranks', aud: 'gitranks-ui', iat: now, exp: now + 300, ...claims };
  const kept = Object.fromEntries(Object.entries(payload).filter(([, value]) => value !== undefined));
  return jwt.sign(kept, key, {
    algorithm: 'ES256',
    keyid: 'gitranks-1',
    noTimestamp: !('iat' in kept),
    ...options,
  });
};

/** A token of any header, for those the library refuses to make: its third part is `signature`. */
const rawToken = (header: object, claims: object, signature: (body: string) => string) => {
  const part = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const body = `${part(header)}.${part(claims)}`;
  return `${body}.${signature(body)}`;
};

describe('isApiToken', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: NOW });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("takes the API's token, until it ends", () => {
    const token = tokenOf();
    expect(isApiToken(token)).toBe(true);
    vi.setSystemTime(NOW + 299_000);
    expect(isApiToken(token)).toBe(true);
    // 30 seconds of clock difference are allowed, no more.
    vi.setSystemTime(NOW + 331_000);
    expect(isApiToken(token)).toBe(false);
  });

  it('takes a token of a clock up to 30 seconds ahead', () => {
    expect(isApiToken(tokenOf({ iat: now + 30, exp: now + 330 }))).toBe(true);
    expect(isApiToken(tokenOf({ iat: now + 31, exp: now + 331 }))).toBe(false);
  });

  it.each([
    ['another issuer', { iss: 'gitranks-ui' }],
    ['no issuer', { iss: undefined }],
    ['another audience', { aud: 'gitranks' }],
    ['no audience', { aud: undefined }],
    ['this site among other audiences', { aud: ['gitranks-ui', 'gitranks'] }],
    ['no start', { iat: undefined }],
    ['no end', { exp: undefined }],
    ['a life over 300 seconds', { exp: now + 301 }],
    ['an old start and a late end', { iat: now - 3_600, exp: now + 60 }],
  ])('refuses a token with %s', (_name, claims) => {
    expect(isApiToken(tokenOf(claims))).toBe(false);
  });

  it.each([
    ['a kid that is not pinned', { keyid: 'gitranks-2' }],
    ["this site's own kid", { keyid: 'gitranks-ui-1' }],
    ['a kid every object has', { keyid: 'toString' }],
  ])('refuses a token with %s', (_name, options) => {
    expect(isApiToken(tokenOf({}, options))).toBe(false);
  });

  it("refuses another key under the API's kid", () => {
    const other = generateKeyPairSync('ec', { namedCurve: 'prime256v1' }).privateKey;
    expect(isApiToken(tokenOf({}, {}, other))).toBe(false);
  });

  it('refuses every other algorithm, the public key used as a secret included', async () => {
    const { createHmac } = await import('node:crypto');
    const claims = { iss: 'gitranks', aud: 'gitranks-ui', iat: now, exp: now + 300 };
    const hmac = (body: string) => createHmac('sha256', api.publicPem).update(body).digest('base64url');
    expect(isApiToken(rawToken({ alg: 'HS256', kid: 'gitranks-1' }, claims, hmac))).toBe(false);
    expect(isApiToken(rawToken({ alg: 'ES256', kid: 'gitranks-1' }, claims, hmac))).toBe(false);
    expect(isApiToken(rawToken({ alg: 'none', kid: 'gitranks-1' }, claims, () => ''))).toBe(false);
    const rsa = generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey;
    expect(isApiToken(tokenOf({}, { algorithm: 'RS256' }, rsa))).toBe(false);
  });

  it('refuses what is no token', () => {
    for (const text of ['', 'not-a-token', 'a.b.c', 'e30.e30.e30', `${tokenOf()}x`]) {
      expect(isApiToken(text)).toBe(false);
    }
  });
});
