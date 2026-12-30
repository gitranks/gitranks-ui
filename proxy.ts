import { type NextFetchEvent, type NextRequest, NextResponse } from 'next/server';
import NextAuth from 'next-auth';

import authConfig from './auth.config';
import { askedWithout, respond, withPolicy } from './lib/proxy/respond';
import { READ, routeStateOf } from './lib/proxy/rules';
import { sessionStateOf } from './lib/proxy/session';
import { GLOBAL_RULES } from './lib/routing/proxy-rules';
import { SECTIONS } from './lib/routing/proxy-sections';
import { responsePolicyOf } from './lib/routing/response-policy';
import { sharedSearchOf } from './lib/routing/shared-pages';

const { auth } = NextAuth(authConfig);

// Auth.js as middleware; the callback adds nothing, so a signed-in visitor's session is refreshed as before.
const withAuth = auth((_request: NextRequest, _event: NextFetchEvent) => {});

/**
 * Answers every request the matcher lets through. What an address answers is declared as rules by the domain that owns
 * it, in `lib/<domain>/proxy-rules.ts`: a new gate is one entry there. An answer that is not the page itself is given
 * before Auth.js runs; a page, or a route shown as one, gets the response policy's headers.
 */
export default async function proxy(request: NextRequest, event: NextFetchEvent) {
  const { pathname } = request.nextUrl;
  const session = sessionStateOf(request);
  const state = await routeStateOf(request, GLOBAL_RULES, SECTIONS);

  // A page drawn once for several visitors, a notice at its address too, never sees one visitor's query. The same request comes back without it, and
  // goes through everything below then.
  if (
    READ.includes(request.method) &&
    (state.kind === 'page' || state.kind === 'gone' || (state.kind === 'show' && state.cache === 'session'))
  ) {
    const search = sharedSearchOf(request.nextUrl);
    const response = search === null ? null : askedWithout(request, search);
    if (response) return response;
  }

  if (state.kind !== 'page') {
    const response = respond(state, request);
    if (state.kind !== 'show' || state.cache !== 'session') return response;
    // The session cookie is renewed by the next request that passes Auth.js.
    return withPolicy(response, responsePolicyOf({ pathname, session, pageHeaders: state.headers }));
  }

  // Auth.js sets its CSRF and callback-url cookies on every response it touches, and a shared
  // cache will not store a response that sets a cookie. Visitors without a session skip it, so
  // their pages can be cached: sign-in gets its CSRF token from `/api/auth/csrf`, and the
  // session-aware API routes wrap their handlers in `auth()` themselves.
  const response = session === 'cookie' ? await withAuth(request, event) : NextResponse.next();
  return withPolicy(response, responsePolicyOf({ pathname, session, pageHeaders: state.headers }));
}

/** Static assets and the always-anonymous routes never need the proxy. */
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|api/avatar|api/badge|badges|badge/(?:user|org|repo|package)/|repo-badges|sitemap\\.xml|sitemaps|robots\\.txt|\\.well-known/ai-catalog\\.json|favicon\\.ico|icon\\.svg|apple-icon\\.png|icons|fonts|media/|findings/files/|pictures/|logo-|mark\\.svg|mark-mono\\.svg).*)',
  ],
};
