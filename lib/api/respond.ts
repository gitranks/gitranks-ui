import { NextResponse } from 'next/server';

/*
 * The answers route handlers share. A person's own data, a refusal and a failure ask not to be kept, by the
 * browser or by a shared cache.
 */

/** The `Cache-Control` of an answer nothing should keep. */
export const PRIVATE_NO_STORE = 'private, no-store';

/** The headers of an answer nothing should keep. */
export const NO_STORE = { 'Cache-Control': PRIVATE_NO_STORE } as const;

/** A JSON answer nothing should keep. */
export const noStoreJson = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: NO_STORE });

/** The refusal of a request that needs a signed-in person (`viewerOf` gave none). */
export const signedOut = () => noStoreJson({ message: 'Not authenticated' }, 401);
