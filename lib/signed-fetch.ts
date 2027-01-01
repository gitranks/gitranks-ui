import 'server-only';

import { signServiceToken, signWithSharedSecret } from '@/lib/service-token';

/**
 * Which surface issued the call, so the API can bucket traffic. Defaults to page renders. `browser` is the GraphQL
 * passthrough alone (`app/api/graphql/route.ts`): a query sent from the browser, which the site's server code never
 * signs as.
 */
export type RequestSource = 'ssr' | 'client' | 'badge' | 'browser';

type InternalClaims = {
  source: RequestSource | 'build';
  githubLogin?: string;
  /** The signed-in person's email, sent beside `githubLogin` when the session holds a valid one. */
  accountEmail?: string;
  /** Set, and only ever `true`, when GitHub marked `accountEmail` verified at the session's sign-in. */
  accountEmailVerified?: true;
  /** The signed-in GitHub account's node id, as GitHub gave it at the session's sign-in. */
  accountGithubNodeId?: string;
};

const isBuildPhase = () => process.env.NEXT_PHASE === 'phase-production-build';

/** The API's name, the audience of a key-signed token. */
const API_AUDIENCE = 'gitranks';

/** Sent during `next build` only. */
const CF_BUILD_BYPASS_HEADER = 'x-gitranks-build';

/**
 * `githubLogin` is always supplied by the caller, never read from the session here.
 * Resolving it internally would mean calling `auth()` — and therefore `headers()` —
 * on paths that run inside a "use cache" scope, which `cacheComponents` rejects.
 * Callers that have a request scope read the session there and pass it down.
 */
const resolveClaims = (
  source: RequestSource,
  githubLogin?: string,
  accountEmail?: string,
  accountEmailVerified?: boolean,
  accountGithubNodeId?: string,
): InternalClaims => {
  if (isBuildPhase()) {
    return { source: 'build' };
  }
  if (!githubLogin) return { source };
  const person = { source, githubLogin, ...(accountGithubNodeId ? { accountGithubNodeId } : {}) };
  if (!accountEmail) return person;
  // The claim is left out, never sent false: the API takes the email as proof of the address only when it is there.
  return accountEmailVerified === true
    ? { ...person, accountEmail, accountEmailVerified: true }
    : { ...person, accountEmail };
};

export async function signedFetch(
  path: string,
  init: RequestInit = {},
  source: RequestSource = 'ssr',
  githubLogin?: string,
  accountEmail?: string,
  /** Whether GitHub marked `accountEmail` verified at the sign-in; only the routes that need it pass it. */
  accountEmailVerified?: boolean,
  /** The account's node id from the sign-in; only the agent sign-in's page, its Allow and the data removal pass it. */
  accountGithubNodeId?: string,
) {
  const claims = resolveClaims(source, githubLogin, accountEmail, accountEmailVerified, accountGithubNodeId);
  // `next build` signs with the shared secret: its `build` source is no request surface, and the build holds no key.
  const token = isBuildPhase()
    ? signWithSharedSecret(claims, process.env.INTERNAL_JWT_SECRET)
    : signServiceToken(claims, { audience: API_AUDIENCE, surface: claims.source }, process.env.INTERNAL_JWT_SECRET);

  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);

  if (isBuildPhase() && process.env.CF_BUILD_BYPASS_TOKEN) {
    headers.set(CF_BUILD_BYPASS_HEADER, process.env.CF_BUILD_BYPASS_TOKEN);
  }

  return fetch(`${process.env.URI_GITRANKS!}${path}`, { ...init, headers });
}
