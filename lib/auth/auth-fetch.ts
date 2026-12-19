import 'server-only';

import { authStoreUrl } from '@/lib/env';
import { signWithKeyOnly } from '@/lib/service-token';

/** The audience of the sign-in store's tokens. */
const AUTH_AUDIENCE = 'auth';

/** A call inside a sign-in waits this long at most, and is never retried. */
export const SIGN_IN_TIMEOUT_MS = 5_000;

/** The caller's surface, as the token names it. */
export type SignInSurface = 'ssr' | 'client';

/**
 * A call to the sign-in store at `URI_AUTH`, signed with this server's key (never the shared secret), given up after
 * `timeoutMs`, never retried. Throws without the address or the key, and when the store does not answer in time.
 */
export async function authFetch(
  path: string,
  init: RequestInit = {},
  surface: SignInSurface = 'ssr',
  timeoutMs: number = SIGN_IN_TIMEOUT_MS,
) {
  const base = authStoreUrl();
  if (!base) throw new Error('URI_AUTH is not set: the sign-in store cannot be reached');
  const token = signWithKeyOnly({ source: surface }, { audience: AUTH_AUDIENCE, surface });

  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  return fetch(`${base}${path}`, { ...init, headers, signal: AbortSignal.timeout(timeoutMs) });
}
