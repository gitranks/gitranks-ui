import 'server-only';

/*
 * The server's environment: every variable code on the server reads, here and nowhere else but the files still on
 * `scripts/process-env-ratchet.json` (`scripts/check-process-env.mjs` in `pnpm lint`). Each read keeps the default and the failure its caller had. Names a browser may see are in
 * `env.public.ts`; `NODE_ENV` and `NEXT_PHASE` are read in place, where Next needs the literal.
 */

/** The client id of the GitHub app a person signs in with to identify themselves. */
export const githubIdentityClientId = (): string | undefined => process.env.AUTH_GITHUB_BASIC_ID;
