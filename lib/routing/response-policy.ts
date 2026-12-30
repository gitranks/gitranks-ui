import { isAdminPath } from './proxy-rules';
import { SESSION_HINT_CLEAR, SESSION_HINT_SET } from '@/lib/auth/session-hint';
import { isFindingsDraftPath, isFindingsPath, isFindingsTextPath } from '@/lib/findings/paths';
import { isLinkPagePath, LINK_PAGE_HEADERS } from '@/lib/link-token/link-token';
import { isProfileCardPath } from '@/lib/profile-share/paths';
import type { ResponsePolicy } from '@/lib/proxy/respond';
import type { PageHeaders } from '@/lib/proxy/rules';
import type { SessionState } from '@/lib/proxy/session';
import { isSkillsCardPath, isSkillsMarkdownPath } from '@/lib/skills/paths';
import { isSignInHerePath } from '@/lib/workspace/proxy-rules';

/** The signed-in visitor's rank card on the landing page. */
const RANK_CARD_PATH = '/api/me/rank-card';

/**
 * A developer's, an organization's, a repository's or a package's page, or one post. They render as whole pages and
 * are kept in memory, which a refresh a visitor starts clears before the page reloads; a shared cache would show the
 * old page again. So for visitors without a session they carry the header they had while they rendered per request.
 */
const ENTITY_PAGE = /^\/(?:profile|org|repo|insights|package)\/[^/]/;
const ENTITY_PAGE_CACHE_CONTROL = 'private, no-cache, no-store, max-age=0, must-revalidate';

/**
 * A signed-in response carries the rotated session cookie: never let a shared cache keep it, whatever that cache decides
 * about the request on its own.
 */
const SIGNED_IN = 'private, no-cache';
const NO_STORE = 'private, no-store';
/** An hour in a shared cache and none in a browser: a page that is withdrawn must be gone soon. */
const SHARED_HOUR = 'public, max-age=0, s-maxage=3600';

/** A page's `Cache-Control` for a visitor without a session, and for a signed-in one; null leaves the page its own. */
type CacheLine = { visitor: string | null; signedIn: string | null };

/** The pages with a line of their own: the first that holds the path counts. */
const CACHE_LINES: readonly (CacheLine & { holds: (pathname: string) => boolean })[] = [
  // A draft's address is its only lock: nobody keeps a copy.
  { holds: isFindingsDraftPath, visitor: NO_STORE, signedIn: NO_STORE },
  // The findings' text copies and their feed: their routes know whether the answer is a good one.
  { holds: isFindingsTextPath, visitor: null, signedIn: SIGNED_IN },
  // Only a page that is there gets this far: the proxy itself answers the others, and nobody keeps those.
  { holds: isFindingsPath, visitor: SHARED_HOUR, signedIn: SIGNED_IN },
  // Its route sets its own, always private: 5 minutes at the viewer's own `?login=`, never stored otherwise. The proxy
  // cannot tell which login the session holds, nor the route's status.
  { holds: (pathname) => pathname === RANK_CARD_PATH, visitor: null, signedIn: null },
  // A page a link in our email opens shows an address's follows: it keeps its own `no-store`.
  { holds: isLinkPagePath, visitor: null, signedIn: LINK_PAGE_HEADERS['Cache-Control'] },
  // Never stored, so Back after a sign-out cannot show an admin page again.
  { holds: isAdminPath, visitor: null, signedIn: NO_STORE },
  // The same address shows the sign-in to a visitor, and the user's own page once signed in.
  { holds: isSignInHerePath, visitor: NO_STORE, signedIn: SIGNED_IN },
  // A profile's or a Skills page's picture, and a Skills page's Markdown copy, are no pages: they keep the headers their
  // routes give them, so shared caches may keep them.
  {
    holds: (pathname) => isSkillsCardPath(pathname) || isSkillsMarkdownPath(pathname) || isProfileCardPath(pathname),
    visitor: null,
    signedIn: SIGNED_IN,
  },
  { holds: (pathname) => ENTITY_PAGE.test(pathname), visitor: ENTITY_PAGE_CACHE_CONTROL, signedIn: SIGNED_IN },
];
/** Every other page: a visitor's may be kept by shared caches as the page says. */
const ANY_PAGE: CacheLine = { visitor: null, signedIn: SIGNED_IN };

/** The headers of a request that goes on to its page, by its address and what its cookies say of a session. */
export function responsePolicyOf({
  pathname,
  session,
  pageHeaders,
}: {
  pathname: string;
  session: SessionState;
  pageHeaders?: PageHeaders;
}): ResponsePolicy {
  // Signed out or expired: drop the hint, so the page stops asking for a session. A shared cache must not keep this
  // response, or it would clear the hint for visitors who are signed in.
  if (session === 'hint-only') return { cacheControl: NO_STORE, setCookie: SESSION_HINT_CLEAR, pageHeaders };

  const { visitor, signedIn } = CACHE_LINES.find(({ holds }) => holds(pathname)) ?? ANY_PAGE;
  if (session === 'none') return { cacheControl: visitor ?? undefined, pageHeaders };
  // The hint tells the page to fetch the session; setting it on every signed-in response keeps its expiry in step with
  // the session.
  return { cacheControl: signedIn ?? undefined, setCookie: SESSION_HINT_SET, pageHeaders };
}
