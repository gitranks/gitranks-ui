import 'server-only';

import { createPrivateKey, createPublicKey, type KeyObject } from 'node:crypto';
import { readFileSync } from 'node:fs';

import jwt from 'jsonwebtoken';

import { signingKeyEnv, signingKeyFilesEnv } from '@/lib/env';
import { PINNED_PUBLIC_KEYS } from '@/lib/signing-keys';

/** Who this server signs as: its key ids are `gitranks-ui-<n>`, n from 1. */
const SIGNER = 'gitranks-ui';
const KID_SHAPE = /^gitranks-ui-[1-9]\d{0,5}$/;
/** A key token lives this long; the API refuses one that lives longer. */
const KEY_TOKEN_LIFE_S = 300;

export type SigningKey = { kid: string; privateKey: KeyObject };

type KeyRead = { state: 'key'; key: SigningKey } | { state: 'none' } | { state: 'refused'; reason: string };

/**
 * The key the environment holds. Both values unset: none. Refused, with the reason, when one is set without the other,
 * the kid is not shaped `gitranks-ui-<n>`, the value does not decode as base64 PKCS#8 DER, the key is not P-256, the
 * kid has no line in `PINNED_PUBLIC_KEYS`, or the key's public half is not that line's. A kid that fails its shape is
 * never repeated in the reason: it may be the key itself, the two values swapped.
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
  const pinned = Object.hasOwn(PINNED_PUBLIC_KEYS, kid) ? PINNED_PUBLIC_KEYS[kid] : undefined;
  if (!pinned) return { state: 'refused', reason: `JWT_SIGNING_KID '${kid}' has no pinned public key` };
  if (!samePublicKey(pinned, privateKey)) {
    return { state: 'refused', reason: `JWT_SIGNING_KEY is not the key pinned for '${kid}'` };
  }
  return { state: 'key', key: { kid, privateKey } };
}

/** Whether `publicKeyPem` is the public half of `key`, compared decoded (line breaks and wrapping do not matter). */
function samePublicKey(publicKeyPem: string, key: KeyObject): boolean {
  const der = (k: KeyObject) => k.export({ type: 'spki', format: 'der' });
  const pem = publicKeyPem
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n');
  try {
    return der(createPublicKey(pem)).equals(der(createPublicKey(key)));
  } catch {
    // A pinned line that does not parse matches no key: the key is refused, and the reason says so.
    return false;
  }
}

/**
 * Where the key is kept once read: on the process, not the module, so the server reads and logs it once even when the
 * bundler gives several routes their own copy of this module.
 */
const LOADED = Symbol.for('gitranks-ui.signingKey');
type KeyHolder = { [LOADED]?: SigningKey | null };

/** Whether this is a deploy build: it names the files its key and kid are in. */
const keyInFiles = (): boolean => {
  const { key, kid } = signingKeyFilesEnv();
  return Boolean(key || kid);
};

/** What the two files hold. One that is not named or cannot be read throws, naming the variable and no path. */
function signingKeyFromFiles(): { key: string; kid: string } {
  const files = signingKeyFilesEnv();
  const read = (name: string, path: string | undefined): string => {
    if (!path) throw new Error(`[signing] ${name} is not set`);
    try {
      return readFileSync(/* turbopackIgnore: true */ path, 'utf8');
    } catch {
      throw new Error(`[signing] the file ${name} names cannot be read`);
    }
  };
  return { key: read('JWT_SIGNING_KEY_FILE', files.key), kid: read('JWT_SIGNING_KID_FILE', files.kid) };
}

/** The server's key, read once a process; that first read logs how calls are signed (the kid, never the key). */
function signingKey(): SigningKey | null {
  const holder = globalThis as KeyHolder;
  const kept = holder[LOADED];
  if (kept !== undefined) return kept;
  const read = readSigningKey(keyInFiles() ? signingKeyFromFiles() : signingKeyEnv());
  if (read.state === 'key') {
    console.info(`[signing] signing with key ${read.key.kid} (ES256)`);
  } else if (read.state === 'none') {
    console.info('[signing] no signing key: calls are signed with the shared secret (HS256)');
  } else {
    const instead = keyInFiles() ? 'no call is sent' : 'calls are signed with the shared secret (HS256)';
    console.error(`[signing] ${read.reason}: the key is not used; ${instead}`);
  }
  holder[LOADED] = read.state === 'key' ? read.key : null;
  return holder[LOADED];
}

export type ServiceClaims = {
  source: string;
  githubLogin?: string;
  accountEmail?: string;
  accountEmailVerified?: true;
  accountGithubNodeId?: string;
};

/** An HS256 token with the shared secret, 5 minutes, the claims alone. Neither key nor secret: the call fails. */
function signWithSharedSecret(claims: ServiceClaims, secret: string | undefined): string {
  if (!secret) throw new Error('no signing key and no shared secret to sign the call with');
  return jwt.sign(claims, secret, { expiresIn: '5m' });
}

/**
 * The bearer token of a call to the API named `audience`. With the server's key: ES256, its `kid` in the header, `iss`
 * the signer, `aud` the audience, 300 seconds, and `surface` when given (the API reads the request's surface from it;
 * `source` is kept beside it). Without a key: `signWithSharedSecret`.
 */
export function signServiceToken(
  claims: ServiceClaims,
  target: { audience: string; surface?: string },
  secret: string | undefined,
): string {
  const key = signingKey();
  return key ? keyToken(key, claims, target) : signWithSharedSecret(claims, secret);
}

/**
 * As `signServiceToken` with the server's key, for an API that takes the key alone: without a key it throws, and never
 * falls back to the shared secret.
 */
export function signWithKeyOnly(claims: ServiceClaims, target: { audience: string; surface?: string }): string {
  const key = signingKey();
  if (!key) throw new Error(`no signing key: calls to ${target.audience} are signed with the key alone`);
  return keyToken(key, claims, target);
}

/**
 * The token of a call `next build` makes. A deploy build, which names its key's files, signs with that key alone and
 * fails without it; any other build signs as the server does.
 */
export function signBuildToken(
  claims: ServiceClaims,
  target: { audience: string; surface?: string },
  secret: string | undefined,
): string {
  return keyInFiles() ? signWithKeyOnly(claims, target) : signServiceToken(claims, target, secret);
}

function keyToken(key: SigningKey, claims: ServiceClaims, target: { audience: string; surface?: string }): string {
  const payload = {
    ...claims,
    ...(target.surface ? { surface: target.surface } : {}),
    iss: SIGNER,
    aud: target.audience,
  };
  return jwt.sign(payload, key.privateKey, { algorithm: 'ES256', keyid: key.kid, expiresIn: KEY_TOKEN_LIFE_S });
}
