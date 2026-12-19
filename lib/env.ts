import 'server-only';

/*
 * The server's environment: every variable code on the server reads, here and nowhere else but the files still on
 * `scripts/process-env-ratchet.json` (`scripts/check-process-env.mjs` in `pnpm lint`). Each read keeps the default and the failure its caller had. Names a browser may see are in
 * `env.public.ts`; `NODE_ENV` and `NEXT_PHASE` are read in place, where Next needs the literal.
 */

/** The client id of the GitHub app a person signs in with to identify themselves. */
export const githubIdentityClientId = (): string | undefined => process.env.AUTH_GITHUB_BASIC_ID;

/**
 * This server's signing key for its calls to the API: `JWT_SIGNING_KEY` (one line, the base64 of a P-256 private key's
 * PKCS#8 DER) and `JWT_SIGNING_KID` (its key id). Both unset: no key, and calls are signed with the shared secret.
 */
export const signingKeyEnv = (): { key: string | undefined; kid: string | undefined } => ({
  key: process.env.JWT_SIGNING_KEY,
  kid: process.env.JWT_SIGNING_KID,
});

/**
 * Where sign-ins are kept: `http`, the sign-in store's routes at `URI_AUTH` (`lib/auth/http-adapter.ts`); anything
 * else, unset included, `mongo`, the database the site reaches itself. Read per call, from `env` when given.
 */
export type AuthStore = 'http' | 'mongo';
export const authStore = (env: Record<string, string | undefined> = process.env): AuthStore =>
  env.AUTH_STORE?.trim() === 'http' ? 'http' : 'mongo';

/** The base address of the sign-in store's routes, without a trailing slash; unset, the `http` store cannot be used. */
export const authStoreUrl = (): string | undefined => process.env.URI_AUTH?.trim().replace(/\/+$/, '') || undefined;
