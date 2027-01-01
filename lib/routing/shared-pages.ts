import { sharedProfileRewriteOf } from '@/lib/profile-share/paths';

/*
 * The pages that are drawn once for several visitors, and what of an address's query each of them may see.
 *
 * Next draws such a page for the first visitor who asks, writes the address asked for, query included, into it, and
 * sends the same page to everyone who asks for that path while it is being drawn. A query can hold anything (an email, a
 * token), so it must be gone before the page is drawn: the proxy asks for the page again without it (`askedWithout` in
 * `lib/proxy/respond.ts`). In the browser the address stays as it was, for the scripts that read it there.
 *
 * `scripts/check-page-cache-query.mjs` holds the list against what a build made: a page drawn for several visitors that
 * is not on it, or another route's address that it would take the query from, stops the build.
 */

/** Whether the page may see this part of the query. */
type Sees = (name: string, value: string, pathname: string) => boolean;

const nothing: Sees = () => false;
/** What the page itself reads from its `searchParams`. */
const only =
  (...names: string[]): Sees =>
  (name) =>
    names.includes(name);
/** A route whose answer is one visitor's alone, at an address a pattern of this list would take too. */
const everything: Sees = () => true;

/** The routes as Next names them, each with what it may see. The first that fits an address counts. */
export const SHARED_PAGES: readonly (readonly [route: string, sees: Sees])[] = [
  ['/', nothing],
  ['/admin/unsung-hero', nothing],
  ['/badge/gallery', nothing],
  ['/methodology', nothing],
  ['/unsung-heroes', nothing],

  // Rankings.
  ['/by/[rankingType]/[page]', nothing],
  ['/countries/[orderBy]/[page]', nothing],
  ['/country/[name]/[rankingType]/[page]', nothing],
  ['/language/[language]/[country]/[page]', nothing],
  ['/languages/[country]/[orderBy]/[page]', nothing],
  ['/orgs/[page]', nothing],
  ['/repos/languages', nothing],
  ['/repos/[page]', nothing],
  ['/repos/language/[language]/[page]', nothing],
  ['/repos/no-language/[page]', nothing],
  ['/packages/[registry]', nothing],
  ['/packages/[registry]/[by]/[page]', nothing],

  // One developer, organization, repository, package or post.
  // A profile's link may choose the picture of its preview: a part stays when it is such a choice.
  [
    '/profile/[login]',
    (name, value, pathname) => sharedProfileRewriteOf(pathname, new URLSearchParams([[name, value]])) !== null,
  ],
  ['/profile/[login]/country', nothing],
  ['/profile/[login]/languages', nothing],
  ['/profile/[login]/languages/country', nothing],
  ['/profile/[login]/privacy', nothing],
  ['/profile/[login]/ranks', nothing],
  ['/profile/[login]/ranks/country', nothing],
  ['/profile/[login]/repositories', nothing],
  ['/profile/[login]/shared/[lead]/[theme]', nothing],
  ['/profile/[login]/skills', nothing],
  ['/org/[login]', nothing],
  // Drawn at its `/overview`, which nobody asks for by itself.
  ['/repo/[owner]/[name]', nothing],
  ['/repo/[owner]/[name]/overview', nothing],
  ['/repo/[owner]/[name]/contributors', nothing],
  ['/repo/[owner]/[name]/used-by', nothing],
  ['/package/[registry]/[...name]', nothing],
  ['/insights', nothing],
  ['/insights/[id]', nothing],

  // Drawn at its `/list/all`; the other views are the proxy's own too, and nobody asks for them by themselves.
  ['/findings', nothing],
  ['/findings/list/[view]', nothing],
  ['/findings/self/[slug]/[ending]', nothing],
  ['/findings/gone/[day]/[key]', nothing],
  ['/findings/feed.xml', everything],
  // The build's own page, the same at every address whose state could not be read.
  ['/findings/wait', everything],
  ['/findings/monthly/[month]', nothing],
  ['/findings/[slug]', nothing],

  ['/contribute/maintainers', only('from')],
  ['/contribute/pr/[owner]/[repo]/[number]', nothing],

  ['/learn', nothing],
  ['/learn/courses', only('q')],
  ['/learn/fixes/by-attempt/[attemptId]/answers', everything],
  ['/learn/fixes/[owner]/[repo]/[number]', nothing],

  ['/build', nothing],
  ['/build/about', nothing],
  ['/build/projects', nothing],
  ['/build/card.png', everything],
  ['/build/mine', everything],
  ['/build/start', everything],
  ['/build/[project]', only('by')],
  ['/build/[project]/card.png', everything],
  ['/build/[project]/copy.md', everything],
  ['/build/[project]/test', everything],
  ['/build/[project]/[step]', nothing],

  ['/interviews', nothing],
  ['/interviews/about', nothing],
  ['/interviews/card.png', everything],
  ['/interviews/copy.md', everything],
  ['/interviews/index.json', everything],
  ['/interviews/mine', everything],
  ['/interviews/[company]', nothing],
  ['/interviews/[company]/card.png', everything],
  ['/interviews/[company]/copy.md', everything],
  ['/interviews/[company]/logo-128.png', everything],
  ['/interviews/[company]/logo-64.png', everything],
  ['/interviews/[company]/[plan]', nothing],
  ['/interviews/[company]/[plan]/next', nothing],
];

/** A path's parts, decoded, as Next compares them with a route's. */
const partsOf = (path: string) =>
  path
    .split('/')
    .filter(Boolean)
    .map((part) => {
      try {
        return decodeURIComponent(part);
      } catch {
        return part;
      }
    });

/** Whether a path's parts are an address of a route: `[name]` stands for one part, `[...name]` for the rest. */
function fits(route: readonly string[], path: readonly string[]): boolean {
  const hasRest = route.at(-1)?.startsWith('[...') ?? false;
  if (hasRest ? path.length < route.length : path.length !== route.length) return false;
  return route.every((part, index) => part.startsWith('[') || part === path[index]);
}

const ROUTES = SHARED_PAGES.map(([route, sees]) => ({ route: partsOf(route), sees }));

/**
 * The query a page drawn for several visitors is asked for with, when that is not the whole of the address's: `''` for
 * none. `null` for an address that is asked for as it is.
 */
export function sharedSearchOf({ pathname, searchParams }: URL): string | null {
  const given = [...searchParams];
  if (given.length === 0) return null;
  const path = partsOf(pathname);
  const page = ROUTES.find(({ route }) => fits(route, path));
  if (!page) return null;
  const seen = given.filter(([name, value]) => page.sees(name, value, pathname));
  if (seen.length === given.length) return null;
  return seen.length ? `?${new URLSearchParams(seen)}` : '';
}
