import type { Route } from 'next';

import { OLD_LEARN_REDIRECTS } from './old-addresses';
import { GETTING_IN_PATHS, LEARN_ISSUES } from './paths';
import type { ContributeSetListMode } from '@/types/generated/graphql';

/** A page's `searchParams` as the query the browser sent, every value of a repeated key kept. */
export function searchParamsOf(params: Record<string, string | string[] | undefined> | undefined): URLSearchParams {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params ?? {})) {
    for (const one of Array.isArray(value) ? value : value === undefined ? [] : [value]) query.append(key, one);
  }
  return query;
}

/** Matches the path, decoded as the router reads it, against `pattern`; a path that does not decode never matches. */
function decodedMatches(pathname: string, pattern: RegExp): boolean {
  try {
    return pattern.test(decodeURIComponent(pathname));
  } catch {
    return false;
  }
}

/** The pages under `/my`, in any spelling the router reads as them. A path that does not decode is matched on its start. */
export function isMyPath(pathname: string): boolean {
  try {
    return /^\/+my(?:[/\\]|$)/i.test(decodeURIComponent(pathname));
  } catch {
    return /^\/+my/i.test(pathname);
  }
}

/** The pages of Contribute and of the workspace under `/my`: a click there is moving around inside, not a step in. */
export const isInsidePath = (pathname: string): boolean => isContributePath(pathname) || isMyPath(pathname);

/**
 * Contribute's pages: `/contribute` and everything under it. Matched on the decoded path, as the router matches it,
 * so a percent-encoded, doubled-slash or upper-case spelling of it is matched too. A path that does not decode is
 * matched on its start alone, so a malformed one is kept out rather than let through.
 */
export function isContributePath(pathname: string): boolean {
  try {
    return /^\/+contribute(?:[/\\]|$)/i.test(decodeURIComponent(pathname));
  } catch {
    return /^\/+contribute/i.test(pathname);
  }
}

/**
 * Whether the path is the landing, `/contribute` itself, in any spelling the router reads as it: the one page a visitor
 * without a session sees once Contribute is launched (onboarding design §9.3). Nothing under it, and no path that does
 * not decode, is.
 */
export function isLandingPath(pathname: string): boolean {
  try {
    return /^\/+contribute\/?$/i.test(decodeURIComponent(pathname));
  } catch {
    return false;
  }
}

/** A lesson's slug: its title in kebab case and a few random characters; letters, digits and hyphens. */
export const LESSON_SLUG = '[A-Za-z0-9][A-Za-z0-9-]{0,99}';
/** A GitHub login: letters, digits and hyphens, up to 39 characters. It never holds a dot. */
export const GITHUB_LOGIN = '[A-Za-z0-9][A-Za-z0-9-]{0,38}';

/**
 * Whether the path is the maintainers page or its report page, in any spelling the router reads as them; nothing else
 * under them, and no path that does not decode, is.
 */
export function isMaintainersPath(pathname: string): boolean {
  try {
    return /^\/+contribute\/+maintainers(?:\/+report)?\/?$/i.test(decodeURIComponent(pathname));
  } catch {
    return false;
  }
}

/** Whether the path is the sign-in's consent page, in any spelling the router reads as it; nothing under it is. */
export function isAuthorizePath(pathname: string): boolean {
  try {
    return /^\/+contribute\/+authorize\/?$/i.test(decodeURIComponent(pathname));
  } catch {
    return false;
  }
}

export function isLedgerPath(pathname: string): boolean {
  try {
    return /^\/+contribute\/+ledger\/?$/i.test(decodeURIComponent(pathname));
  } catch {
    return false;
  }
}

/** Whether the path is a step of Contribute's flow, `/contribute/start` or under it, in any spelling the router reads. */
export const isContributeFlowPath = (pathname: string): boolean =>
  decodedMatches(pathname, /^\/+contribute\/+start(?:[/\\]|$)/i);

/**
 * Whether the path is a page every visitor sees once Contribute is launched: the landing and how Contribute works, the
 * MCP docs, the questions, the page for a client with no terminal and the steps of Contribute's flow, in any spelling
 * the router reads as them. Until then only the preview list sees them.
 */
export const isOpenAtLaunchPath = (pathname: string): boolean =>
  isLandingPath(pathname) ||
  isContributeFlowPath(pathname) ||
  decodedMatches(pathname, /^\/+contribute\/+(?:about|mcp|faq|continue|agents\.md)\/?$/i);

/**
 * Whether the path is one of the pages about Contribute or Learn rather than the user's workspace, which show no tabs:
 * how Contribute works, Contribute's maintainers page and its report page, the ledger, the MCP docs, the questions, the
 * page for a client with no terminal and the agent sign-in's consent page; the steps of Contribute's flow; how Learn
 * works, and a lesson's page.
 */
export const isTablessPath = (pathname: string): boolean =>
  decodedMatches(
    pathname,
    /^\/+contribute\/+(?:about|maintainers(?:\/+report)?|ledger|mcp|faq|continue|authorize)\/?$/i,
  ) ||
  isContributeFlowPath(pathname) ||
  decodedMatches(pathname, /^\/+learn\/+about\/?$/i) ||
  decodedMatches(pathname, /^\/+learn\/+lessons\/+[^/\\]+(?:[/\\].*)?$/i);

/** The workspace's pages: Contribute's and Learn's, and everything under `/my`, in any spelling the router reads. */
export const isWorkspacePath = (pathname: string): boolean =>
  isContributePath(pathname) || isMyPath(pathname) || decodedMatches(pathname, /^\/+learn(?:[/\\]|$)/i);

/** The page of one issue, `/my/issues/<mask id>`: its mask id. */
const ISSUE_PAGE = /^\/+my\/+issues\/+([A-Za-z0-9_-]{1,64})\/?$/;

/**
 * Where a workspace page sends an account being set up: the two connect pages to their steps of Contribute's flow
 * (which say so in place and keep the query), any other page to Contribute's home, which says so too. Both read
 * themselves again until the account is ready. An issue's page (a new account back from the sign-in) rides along in
 * the home's query, `?issue=<mask id>` with where the person came from, the Learn view they were on (`view`) and their
 * press, and the home sends them back to it once the account is ready.
 */
export function settingUpHomeOf(url: { pathname: string; search?: string }): string {
  const issue = ISSUE_PAGE.exec(url.pathname)?.[1];
  if (issue) {
    const query = new URLSearchParams(url.search ?? '');
    const carried = new URLSearchParams({ issue });
    const from = query.get('from');
    if (from === 'learn' || from === 'contribute') carried.set('from', from);
    // From Learn, the view's filters, as one value: the home's own filters (`?language=`) never read it.
    const view = from === 'learn' ? learnIssuesViewOf(query).toString() : '';
    if (view) carried.set(ISSUE_VIEW_PARAM, view);
    if (query.get('look') === '1') carried.set('look', '1');
    return `/contribute?${carried}`;
  }
  if (decodedMatches(url.pathname, /^\/+my\/+agent\/+connect\/?$/i)) {
    return `${GETTING_IN_PATHS.contributeAgentOwn}${url.search ?? ''}`;
  }
  if (decodedMatches(url.pathname, /^\/+my\/+agent\/+key\/?$/i)) {
    return `${GETTING_IN_PATHS.contributeAgentKey}${url.search ?? ''}`;
  }
  return '/contribute';
}

/** The mode a switch page's segment names, or null for any other segment. */
export const switchModeOf = (segment: string): ContributeSetListMode | null =>
  segment === 'stack' ? 'STACK' : segment === 'repos' ? 'REPOS' : null;

/** A course's or a lesson's slug as Learn writes it: lower-case words joined by single hyphens, up to 100 characters. */
const VIEW_SLUG = /^(?=.{1,100}$)[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * The view's own page: a lesson's or a course's view of Issues at its own address (`at`), as Learn's paths write them;
 * Issues' own page otherwise.
 */
const ISSUES_AT = { lesson: 'lessons', course: 'courses' } as const;

/**
 * The filters of Learn's Issues page, in the order Learn writes them, each with the one shape it takes there: the
 * chips (a course, a lesson, a project, a language, "Fixed", and on a lesson's or a course's own view "Open") and the
 * two switches ("For you" off, "Lessons I learned" on). Then the page the view was on (`at`): a lesson's or a course's
 * own view of Issues.
 */
const ISSUES_VIEW_PARAMS: readonly (readonly [key: string, shape: RegExp])[] = [
  ['course', VIEW_SLUG],
  ['lesson', VIEW_SLUG],
  ['repo', new RegExp(`^${GITHUB_LOGIN}/(?!\\.\\.?$)[A-Za-z0-9._-]{1,100}$`)],
  ['org', new RegExp(`^${GITHUB_LOGIN}$`)],
  ['language', /^[a-z]{1,20}$/],
  ['fixed', /^1$/],
  ['open', /^1$/],
  ['for-you', /^0$/],
  ['learned', /^1$/],
  ['at', /^(?:lesson|course)$/],
];

/** The parameter that carries a Learn view through a new account's setup, as one value: `view=<the view's query>`. */
export const ISSUE_VIEW_PARAM = 'view';

/**
 * The filters of Learn's Issues page a query holds, and nothing else: a link from that page carries them to the page
 * of one issue, so its way back opens the same view. A key of no filter, or a value of the wrong shape, is left out;
 * so is `at` without the lesson or the course it names.
 */
export function learnIssuesViewOf(query: URLSearchParams): URLSearchParams {
  const view = new URLSearchParams();
  for (const [key, shape] of ISSUES_VIEW_PARAMS) {
    const value = query.get(key);
    if (value !== null && shape.test(value)) view.set(key, value);
  }
  const at = view.get('at');
  if (at && !view.has(at)) view.delete('at');
  return view;
}

/**
 * Learn's view of Issues under the filters a query holds (`learnIssuesViewOf`), as Learn writes its address
 * (`issuesHrefOf`): a lesson's or a course's own view at its own address when `at` names it, else Issues' own page.
 * Always one of those Learn pages, whatever the query.
 */
export function learnIssuesPathOf(query: URLSearchParams): Route {
  const view = learnIssuesViewOf(query);
  const at = view.get('at') as keyof typeof ISSUES_AT | null;
  view.delete('at');
  let path: string = LEARN_ISSUES;
  const slug = at ? view.get(at) : null;
  if (at && slug) {
    path = `/learn/${ISSUES_AT[at]}/${encodeURIComponent(slug)}/real-world`;
    view.delete(at);
  }
  const text = view.toString();
  return (text ? `${path}?${text}` : path) as Route;
}

/** An attempt's id as the API writes it: anything else names no attempt, for anyone. */
export const ATTEMPT_ID = /^[\w-]{1,64}$/;

/**
 * Whether the path is the address by attempt with a well-formed id, in any spelling the router reads as it. A malformed
 * id is a 404 for anyone, signed in or not.
 */
export const isByAttemptPath = (pathname: string): boolean =>
  decodedMatches(pathname, /^\/+my\/+pull-requests\/+by-attempt\/+[\w-]{1,64}\/?$/i);

/** Learn's onboarding, and the editor of a learner's languages and level: `/learn/setup`, as Learn's paths write it. */
const LEARN_SETUP = '/learn/setup';

/** A path Learn's onboarding may lead back to, checked against the address's own origin. */
const BACK_ORIGIN = 'https://back.invalid';

/** The pages under `/my` both products share, where Learn's way back may lead only when Learn opened them. */
const SHARED_FROM_LEARN = /^\/my\/(?:settings|pull-requests|agent)(?:\/|$)/;

/** The old addresses the site redirects to `/learn/setup` (`/learn/start`, `/learn/profile`, …), in lower case. */
const TO_SETUP = new Set(
  OLD_LEARN_REDIRECTS.filter((redirect) => redirect.destination === LEARN_SETUP).map((redirect) =>
    redirect.source.replace('{/}?', '').toLowerCase(),
  ),
);

/**
 * `/learn/setup` itself, or an old address the site redirects there, in any case and with a trailing slash: a way
 * back to one would open the onboarding again.
 */
function isSetupPage(page: string): boolean {
  const path = page.toLowerCase().replace(/\/+$/, '');
  return path === LEARN_SETUP || path.startsWith(`${LEARN_SETUP}/`) || TO_SETUP.has(path);
}

/** A Start page: `/my/start/<owner>/<repo>/<issue>`. */
const START_PAGE = /^\/my\/start\/[^/]+\/[^/]+\/\d+\/?$/;

/**
 * The way back from Learn's onboarding (`/learn/setup?back=`): the path it ends on, or null when `back` is not one it
 * may lead to. Only a path of this site is taken, and only one of:
 * - a Learn page (`/learn` and under it), but not `/learn/setup` itself, nor an old address redirected there;
 * - the page of one issue opened from Learn (`/my/issues/<id>?from=learn`);
 * - a Start page opened from Learn (`?from=learn`), or its old link with `?lesson=1`, which goes on to that page;
 * - Settings, the pull requests and the Agent tab opened from Learn (`?from=learn`).
 *
 * An outside address, a protocol-relative one, a backslash, an encoded slash or backslash, a dot segment and a control
 * character are refused whatever follows. Pages are told apart by the decoded path, so an encoded letter names the
 * page it spells. The answer is the path and its query as the browser reads them.
 */
export function learnBackOf(back: unknown): Route | null {
  if (typeof back !== 'string' || !back.startsWith('/') || back.length > 2000) return null;
  let decoded: string;
  try {
    decoded = decodeURIComponent(back);
  } catch {
    return null;
  }
  // biome-ignore lint/suspicious/noControlCharactersInRegex: a control character is what this refuses.
  if (/[\\\u0000-\u001f\u007f]/.test(decoded)) return null;
  // The path itself: no encoded slash, backslash or dot, and no empty segment (`//`), written or encoded.
  const written = back.split(/[?#]/)[0];
  if (/%(?:2f|5c|2e)/i.test(written) || written.includes('//')) return null;
  let url: URL;
  try {
    url = new URL(back, BACK_ORIGIN);
  } catch {
    return null;
  }
  if (url.origin !== BACK_ORIGIN) return null;
  const path = url.pathname;
  // A dot segment the browser would fold away names another page than the one written.
  if (path !== back.split(/[?#]/)[0] || /\/\.\.?(?:\/|$)/.test(path)) return null;
  // The page as the router reads it: `/learn/%73etup` is `/learn/setup`.
  const page = decodeURIComponent(path);
  if (isSetupPage(page)) return null;
  const fromLearn = url.searchParams.get('from') === 'learn';
  const ok =
    /^\/learn(?:\/|$)/.test(page) ||
    (ISSUE_PAGE.test(page) && fromLearn) ||
    (START_PAGE.test(page) && (fromLearn || url.searchParams.has('lesson'))) ||
    (SHARED_FROM_LEARN.test(page) && fromLearn);
  return ok ? (`${path}${url.search}` as Route) : null;
}

/**
 * Learn's onboarding with its way back: `/learn/setup?back=<path>` when `back` is one `learnBackOf` takes, else
 * `/learn/setup` alone (the onboarding then ends on Learn home). Every sign-in on a Learn page leads here.
 */
export function learnSetupHrefOf(back?: string | null): Route {
  const checked = learnBackOf(back);
  return (checked ? `${LEARN_SETUP}?back=${encodeURIComponent(checked)}` : LEARN_SETUP) as Route;
}

/**
 * Whether the path is a fair-use message's answer page, `/contribute/answer/<noticeId>`, in any spelling the router
 * reads as it. Its email and its agent link reach people signed out too, so it asks them to sign in as `/my` does; the
 * page itself says not found for an id that is not the user's.
 */
export const isFairUseAnswerPath = (pathname: string): boolean =>
  decodedMatches(pathname, /^\/+contribute\/+answer\/+[^/\\][^\\]*$/i);
