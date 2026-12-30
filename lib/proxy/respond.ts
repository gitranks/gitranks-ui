import { type NextRequest, NextResponse } from 'next/server';

import type { PageHeaders, RouteState } from './rules';

/** Matches no route, so a rewrite here renders `app/not-found.tsx` with a 404 status. */
const NOT_FOUND_PATH = '/_404';

/** When search engines may ask again for a paused page, so it keeps its place: an hour, in seconds. */
const PAUSED_RETRY_AFTER_SECONDS = 3600;

const NO_STORE = 'private, no-store';

/**
 * The response of every answer but `page`: the one place that builds a rewrite or a redirect. It runs before Auth.js,
 * whose wrapper rebuilds the request on the configured auth URL's origin and would turn a rewrite into an external one.
 */
export function respond(state: Exclude<RouteState, { kind: 'page' }>, request: NextRequest): NextResponse {
  const to = (path: string) => new URL(path, request.url);

  switch (state.kind) {
    case 'missing': {
      const response = NextResponse.rewrite(to(state.path ?? NOT_FOUND_PATH));
      if (!state.store) response.headers.set('Cache-Control', NO_STORE);
      return response;
    }
    case 'gone': {
      const response = NextResponse.rewrite(to(state.path), { status: state.status });
      response.headers.set('Cache-Control', NO_STORE);
      if (state.status === 503) {
        response.headers.set('Retry-After', String(state.retryAfter ?? PAUSED_RETRY_AFTER_SECONDS));
      }
      return response;
    }
    case 'moved': {
      const path = state.keepSearch ? `${state.path}${request.nextUrl.search}` : state.path;
      const response = NextResponse.redirect(to(path), state.status);
      if (!state.store) response.headers.set('Cache-Control', NO_STORE);
      return response;
    }
    case 'show': {
      const response = NextResponse.rewrite(to(state.path));
      if (state.cache === 'no-store') response.headers.set('Cache-Control', NO_STORE);
      if (state.cache === 'no-cache-vary-accept') {
        response.headers.set('Cache-Control', 'private, no-cache');
        response.headers.set('Vary', 'Accept');
      }
      return response;
    }
  }
}

/**
 * The page at the request's path, asked for again with `search` in place of its query: the server sends itself one more
 * request and passes the answer on. A rewrite within the site would not do, since Next writes the address the browser
 * asked for into the page whatever the rewrite says. This machine's address is what makes it a request: Next knows the
 * site by the host name it was started with, `0.0.0.0` in the image.
 *
 * `null`, which leaves the query with the page, for a site started as `localhost`, as `next dev` is: Next takes this
 * address for the site's own there, and the rewrite would skip the rules of the page. Also for one on its protocol's
 * own port, whose requests name none.
 */
export function askedWithout({ nextUrl }: NextRequest, search: string): NextResponse | null {
  if (!nextUrl.port || nextUrl.hostname === 'localhost') return null;
  const again = new URL(`http://127.0.0.1:${nextUrl.port}`);
  again.pathname = nextUrl.pathname;
  again.search = search;
  return NextResponse.rewrite(again);
}

/** The headers a passing response gets. What a policy leaves out stays as the page, or Auth.js, set it. */
export type ResponsePolicy = { cacheControl?: string; setCookie?: string; pageHeaders?: PageHeaders };

/** Sets a policy's headers on a passing response; Auth.js's answer may be none. */
export function withPolicy<T>(response: T, { cacheControl, setCookie, pageHeaders = {} }: ResponsePolicy): T {
  if (!(response instanceof Response)) return response;
  const { headers } = response;
  if (cacheControl) headers.set('Cache-Control', cacheControl);
  if (setCookie) headers.append('Set-Cookie', setCookie);
  const { Vary: vary, ...others } = pageHeaders;
  for (const [name, value] of Object.entries(others)) headers.set(name, value);
  if (vary) headers.append('Vary', vary);
  return response;
}
