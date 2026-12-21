import 'server-only';

import jwt from 'jsonwebtoken';

import { API_PUBLIC_KEYS } from '@/lib/signing-keys';

/** The API as it names itself in a token it signs, and this site as the token names it. */
const API = 'gitranks';
const SITE = 'gitranks-ui';

/** A token lives at most this long, from the time it was issued. */
const MAX_LIFE_S = 300;
/** How far the two servers' clocks may be apart. */
const CLOCK_TOLERANCE_S = 30;

/**
 * Whether a bearer token is the API's own, meant for this site: signed ES256 with a key of `API_PUBLIC_KEYS` that its
 * `kid` names, issued by the API for this site alone, not from the future, with an end date that has not passed and is
 * at most `MAX_LIFE_S` after the start. Any other token is not, one signed with a shared secret included.
 */
export function isApiToken(token: string): boolean {
  try {
    const kid = jwt.decode(token, { complete: true })?.header.kid;
    if (!kid || !Object.hasOwn(API_PUBLIC_KEYS, kid)) return false;
    const claims = jwt.verify(token, API_PUBLIC_KEYS[kid], {
      algorithms: ['ES256'],
      issuer: API,
      audience: SITE,
      clockTolerance: CLOCK_TOLERANCE_S,
    });
    // `verify` also takes a list of audiences that holds the site; a token for this site names it alone.
    if (typeof claims !== 'object' || claims.aud !== SITE) return false;
    const { iat, exp } = claims;
    if (typeof iat !== 'number' || typeof exp !== 'number') return false;
    return iat <= Date.now() / 1000 + CLOCK_TOLERANCE_S && exp - iat <= MAX_LIFE_S;
  } catch {
    return false;
  }
}
