import 'server-only';

import { authStoreUrl } from '@/lib/env';
import { signWithKeyOnly } from '@/lib/service-token';

/** The sign-in store's name, the audience of its tokens. */
const AUTH_AUDIENCE = 'auth';

/** A sign-in waits on the store this long at most, and never asks twice. */
const AUTH_TIMEOUT_MS = 5_000;

/** Who on this server calls the store: the adapter and the grant (`ssr`), or the data removal (`client`). */
export type SignInSurface = 'ssr' | 'client';

/**
 * A call to the sign-in store at `URI_AUTH`: signed with this server's key alone (the store refuses the shared
 * secret), for the given surface, given up after `AUTH_TIMEOUT_MS`, never retried. Throws without the address or the
 * key, and when the store does not answer in time.
 */
export async function authFetch(path: string, init: RequestInit = {}, surface: SignInSurface = 'ssr') {
  const base = authStoreUrl();
  if (!base) throw new Error('URI_AUTH is not set: the sign-in store cannot be reached');
  const token = signWithKeyOnly({ source: surface }, { audience: AUTH_AUDIENCE, surface });

  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  return fetch(`${base}${path}`, { ...init, headers, signal: AbortSignal.timeout(AUTH_TIMEOUT_MS) });
}
