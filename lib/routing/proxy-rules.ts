import { isImpossibleEntityPath } from './entity-routes';
import { isInvalidRankingPath } from './ranking-routes';
import { isV2BuilderRequest, mapV2BuilderQuery } from '@/badge/v3/v2-mapping';
import { sharedProfileRewriteOf } from '@/lib/profile-share/paths';
import { ALL, type Rule, rule, type Section } from '@/lib/proxy/rules';
import { hasSession } from '@/lib/proxy/session';

const BUILDER_PATH = /^\/badge\/builder(?:\/(?<login>[^/]+))?\/?$/;

/**
 * An old builder link (its query names, or a login in the path) as the new builder's path and query, with its choices
 * mapped; `null` for any other request. The builder page is cached and never sees the query, so it happens here.
 */
export function v2BuilderRedirect(url: URL): string | null {
  const match = BUILDER_PATH.exec(url.pathname);
  if (!match) return null;

  let login: string | null = null;
  try {
    login = match.groups?.login ? decodeURIComponent(match.groups.login) : null;
  } catch {
    return null;
  }
  if (!isV2BuilderRequest(url.searchParams, login)) return null;

  return `/badge/builder?${mapV2BuilderQuery(url.searchParams, login).toString()}`;
}

/** A package's scope spelled `%40`, in any letter case: `/package/<registry>/%40scope/…`. */
const PACKAGE_SCOPE_ESCAPED = /^(\/package\/[^/]+\/)%40/i;

/**
 * A package page whose scope spells its `@` as `%40`, as the page's own path: `null` for any other path. The page
 * cannot tell the two spellings apart (its params arrive encoded either way), so the one URL per package is kept here,
 * on the path as it was asked for.
 */
const packageScopeRedirectOf = (pathname: string): string | null =>
  PACKAGE_SCOPE_ESCAPED.test(pathname) ? pathname.replace(PACKAGE_SCOPE_ESCAPED, '$1@') : null;

/** Asked first, for every request, in this order: the same answer whoever asks, so shared caches may keep it. */
export const GLOBAL_RULES: readonly Rule[] = [
  rule({
    name: "an old builder link: the new builder's",
    methods: ALL,
    match: v2BuilderRedirect,
    after: (path) => ({ kind: 'moved', path, status: 308, keepSearch: false, store: true }),
  }),
  rule({
    name: "a package's scope spelled `%40`: the page's one address",
    methods: ALL,
    match: ({ pathname }) => packageScopeRedirectOf(pathname),
    after: (path) => ({ kind: 'moved', path, status: 308, keepSearch: true, store: true }),
  }),
  rule({
    name: 'a ranking or an entity that cannot exist',
    methods: ALL,
    match: ({ pathname }) =>
      isInvalidRankingPath(pathname) || isImpossibleEntityPath(pathname)
        ? { invalid: { kind: 'missing', store: true } }
        : null,
  }),
];

/** `/repo/<owner>/<name>`, and that path with a trailing slash. */
const REPO_PAGE = /^\/repo\/([^/]+)\/([^/]+)\/?$/;

/**
 * Where a repository's own page is drawn: `/repo/<owner>/<name>/overview`, a path that asked for by itself is a 404.
 * `null` for any other path. Only a path the 404 checks let through gets here, so owner and name are possible GitHub
 * names.
 */
export function repoOverviewRewriteOf(pathname: string): string | null {
  const match = REPO_PAGE.exec(pathname);
  return match ? `/repo/${match[1]}/${match[2]}/overview` : null;
}

/** Where a page drawn at another path is: a repository's own page, or a profile's link that chose its picture. */
const drawnAtOf = ({ pathname, searchParams }: URL): string | null =>
  repoOverviewRewriteOf(pathname) ?? sharedProfileRewriteOf(pathname, searchParams);

/** The admin pages: answered per viewer, never stored. */
export const isAdminPath = (pathname: string): boolean => /^\/admin(?:\/|$)/.test(pathname);

/** The pages of no product: a repository's, a profile's and the admin ones. */
export const siteSection: Section = {
  name: 'site',
  claims: (url) => drawnAtOf(url) !== null || isAdminPath(url.pathname),
  rules: [
    rule({
      name: "a repository's tabbed Overview, and a profile with its chosen picture in the preview",
      methods: ALL,
      match: drawnAtOf,
      after: (path, request) => ({ kind: 'show', path: `${path}${request.nextUrl.search}`, cache: 'session' }),
    }),
    // The page reads the session, so it is sent behind a prerendered shell and its own not-found would come after a 200.
    // Nothing is asked about the visitor. A signed-in one goes on to the page, which shows only what the API answers.
    rule({
      name: 'the admin pages, for a visitor',
      methods: ALL,
      match: ({ pathname }, request) =>
        isAdminPath(pathname) && !hasSession(request) ? { invalid: { kind: 'missing' } } : null,
    }),
  ],
};
