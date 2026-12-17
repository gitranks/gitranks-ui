/*
 * The environment a browser may see: `NEXT_PUBLIC_*` names, inlined by Next at build time wherever this module is
 * bundled, so each is read here as a literal `process.env.<NAME>`. Safe on the client and the server alike; the
 * server's own names are in `env.ts`.
 */

/** The site's own origin as configured (`https://gitranks.com`), unchanged; undefined when not set. */
export const publicSiteUri = (): string | undefined => process.env.NEXT_PUBLIC_URI;
