import 'server-only';

import { unlessHeld } from './env.public';

/*
 * The server's environment: every variable code on the server reads, here and nowhere else but the files still on
 * `scripts/process-env-ratchet.json` (`scripts/check-process-env.mjs` in `pnpm lint`). Each read keeps the default and the failure its caller had. Names a browser may see are in
 * `env.public.ts`; `NODE_ENV` and `NEXT_PHASE` are read in place, where Next needs the literal.
 */

/** The client id of the GitHub app a person signs in with to identify themselves. */
export const githubIdentityClientId = (): string | undefined => process.env.AUTH_GITHUB_BASIC_ID;

/**
 * This server's signing key for its calls to the API: `JWT_SIGNING_KEY` (one line, the base64 of a P-256 private key's
 * PKCS#8 DER) and `JWT_SIGNING_KID` (its key id). Both unset: no key, and calls are signed with the shared secret,
 * unless a deploy build names the files below.
 */
export const signingKeyEnv = (): { key: string | undefined; kid: string | undefined } => ({
  key: process.env.JWT_SIGNING_KEY,
  kid: process.env.JWT_SIGNING_KID,
});

/**
 * The files a deploy build names in place of the two values above, `JWT_SIGNING_KEY_FILE` and `JWT_SIGNING_KID_FILE`, so
 * that neither value is in the build's environment. Both unset in the running server and in any other build.
 */
export const signingKeyFilesEnv = (): { key: string | undefined; kid: string | undefined } => ({
  key: process.env.JWT_SIGNING_KEY_FILE?.trim() || undefined,
  kid: process.env.JWT_SIGNING_KID_FILE?.trim() || undefined,
});

/** The value of `?own=` that marks a browser as one of ours (`lib/tracking/visit-route.ts`); unset, none can be. */
export const ownBrowserKey = (): string | undefined => process.env.OWN_BROWSER_KEY?.trim() || undefined;

/** `FINDINGS_PAGES`: what of the findings' pages is on, a comma-separated list (`lib/findings/switch.ts`); unset, nothing. */
export const findingsPagesEnv = (): string | undefined => unlessHeld('FINDINGS_PAGES', process.env.FINDINGS_PAGES);

/**
 * The base address of the sign-in store's routes (`lib/auth/http-adapter.ts`), without a trailing slash; unset, no
 * sign-in can be kept. Read per call, so a spec can set it.
 */
export const authStoreUrl = (): string | undefined => process.env.URI_AUTH?.trim().replace(/\/+$/, '') || undefined;

/**
 * `FOLLOW_PROMPTS`: the pages that draw the follow prompt, a comma-separated list (`lib/shell/follow-prompt.ts` reads
 * it); unset, none does.
 */
export const followPromptsEnv = (): string | undefined => unlessHeld('FOLLOW_PROMPTS', process.env.FOLLOW_PROMPTS);
