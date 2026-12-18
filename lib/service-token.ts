import 'server-only';

import { createPrivateKey, type KeyObject } from 'node:crypto';

import jwt from 'jsonwebtoken';

import { signingKeyEnv } from '@/lib/env';

/** Who this server signs as: its key ids are `gitranks-ui-<n>`, n from 1. */
const SIGNER = 'gitranks-ui';
const KID_SHAPE = /^gitranks-ui-[1-9]\d{0,5}$/;
/** A key token lives this long; the API refuses one that lives longer. */
const KEY_TOKEN_LIFE_S = 300;

export type SigningKey = { kid: string; privateKey: KeyObject };

type KeyRead = { state: 'key'; key: SigningKey } | { state: 'none' } | { state: 'refused'; reason: string };

/**
 * The key the environment holds. Both values unset: none. Refused, with the reason, when one is set without the other,
 * the kid is not shaped `gitranks-ui-<n>`, the value does not decode as base64 PKCS#8 DER, or the key is not P-256. A
 * kid that fails its shape is never repeated in the reason: it may be the key itself, the two values swapped.
 */
export function readSigningKey(env: { key?: string; kid?: string }): KeyRead {
  const value = env.key?.trim();
  const kid = env.kid?.trim();
  if (!value && !kid) return { state: 'none' };
  if (!value || !kid)
    return { state: 'refused', reason: 'JWT_SIGNING_KEY and JWT_SIGNING_KID are set together or not at all' };
  if (!KID_SHAPE.test(kid)) return { state: 'refused', reason: `JWT_SIGNING_KID is not shaped ${SIGNER}-<n>` };
  let privateKey: KeyObject;
  try {
    privateKey = createPrivateKey({ key: Buffer.from(value, 'base64'), format: 'der', type: 'pkcs8' });
  } catch {
    // The decoder's message is not passed on: it could quote the value.
    return { state: 'refused', reason: 'JWT_SIGNING_KEY does not decode as base64 PKCS#8 DER' };
  }
  if (privateKey.asymmetricKeyType !== 'ec' || privateKey.asymmetricKeyDetails?.namedCurve !== 'prime256v1') {
    return { state: 'refused', reason: 'JWT_SIGNING_KEY is not a P-256 key' };
  }
  return { state: 'key', key: { kid, privateKey } };
}

let loaded: SigningKey | null | undefined;

/** The server's key, read once a process; that first read logs how calls are signed (the kid, never the key). */
function signingKey(): SigningKey | null {
  if (loaded !== undefined) return loaded;
  const read = readSigningKey(signingKeyEnv());
  if (read.state === 'key') {
    console.info(`[signing] signing with key ${read.key.kid} (ES256)`);
  } else if (read.state === 'none') {
    console.info('[signing] no signing key: calls are signed with the shared secret (HS256)');
  } else {
    console.error(`[signing] ${read.reason}: the key is not used; calls are signed with the shared secret (HS256)`);
  }
  loaded = read.state === 'key' ? read.key : null;
  return loaded;
}

export type ServiceClaims = {
  source: string;
  githubLogin?: string;
  accountEmail?: string;
  accountEmailVerified?: true;
};

/**
 * The bearer token of a call to the API named `audience`. With the server's key: ES256, its `kid` in the header, `iss`
 * the signer, `aud` the audience, 300 seconds, and `surface` when given (the API reads the request's surface from it;
 * `source` is kept beside it). Without a key: HS256 with `secret`, 5 minutes, the claims alone.
 */
export function signServiceToken(
  claims: ServiceClaims,
  target: { audience: string; surface?: string },
  secret: string | undefined,
): string {
  const key = signingKey();
  if (key) {
    const payload = {
      ...claims,
      ...(target.surface ? { surface: target.surface } : {}),
      iss: SIGNER,
      aud: target.audience,
    };
    return jwt.sign(payload, key.privateKey, { algorithm: 'ES256', keyid: key.kid, expiresIn: KEY_TOKEN_LIFE_S });
  }
  if (!secret) throw new Error('no signing key and no shared secret to sign the call with');
  return jwt.sign(claims, secret, { expiresIn: '5m' });
}
