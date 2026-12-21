import { LEARN_ISSUES_PATH } from './learn-links';
import {
  LEARN_COURSES_MARKDOWN_PATH,
  LEARN_COURSES_MARKDOWN_ROUTE,
  LEARN_ISSUES_MARKDOWN_ROUTE,
  LEARN_LANDING_MARKDOWN_PATH,
  LEARN_LANDING_MARKDOWN_ROUTE,
  learnCourseMarkdownRoute,
  learnLessonMarkdownRoute,
  markdownPathOf,
} from './paths';
import { type LearnProjectRoute, learnProjectCourseMarkdownRoute, projectOfRoute } from './project-paths';
import { ATTEMPT_ID, GITHUB_LOGIN } from '@/lib/workspace/path-matchers';
import { type PrRef, parsePrLink } from '@/lib/workspace/pull-request/pr-feedback';

/** Where the proxy answers the landing's Markdown copy from, for `/learn.md`; null for any other path. */
export const learnLandingMarkdownRouteOf = (pathname: string): string | null =>
  pathname === LEARN_LANDING_MARKDOWN_PATH ? LEARN_LANDING_MARKDOWN_ROUTE : null;

const LOGIN_SHAPE = new RegExp(`^${GITHUB_LOGIN}$`);
/** A repository's name as GitHub allows it: up to 100 of its characters, never `.` or `..`. */
const REPO_NAME_SHAPE = /^(?!\.\.?$)[A-Za-z0-9._-]{1,100}$/;

/**
 * A project by its names, as GitHub allows them: a login alone (an organisation), or a login and a repository's name.
 * Null when either cannot be a GitHub name.
 */
function projectRouteOfNames(names: readonly string[]): LearnProjectRoute | null {
  if (!LOGIN_SHAPE.test(names[0] ?? '')) return null;
  if (names.length === 1) return { kind: 'org', slug: names[0] };
  return names.length === 2 && REPO_NAME_SHAPE.test(names[1])
    ? { kind: 'repository', slug: `${names[0]}/${names[1]}` }
    : null;
}

/** A repository's `owner/name` as written, when GitHub could name one so; null otherwise. */
export const repoNameOf = (value: string): string | null =>
  projectRouteOfNames(value.split('/'))?.kind === 'repository' ? value : null;

/** An organisation's login as written, when GitHub could name one so; null otherwise. */
export const orgLoginOf = (value: string): string | null => (LOGIN_SHAPE.test(value) ? value : null);

/** The project of `owner`/`name` or a login as written in an address; `invalid` when either cannot be a GitHub name. */
function projectRouteFrom(segments: readonly string[]): LearnProjectRoute | 'invalid' {
  let decoded: string[];
  try {
    decoded = segments.map(decodeURIComponent);
  } catch {
    return 'invalid';
  }
  return projectRouteOfNames(decoded) ?? 'invalid';
}

/**
 * The project a project course's page's segments name (`[owner]`, `[name]`, or `[login]`), in lower case as the API
 * names projects; null when they cannot name a GitHub project.
 */
export function learnProjectRouteOfSegments(segments: readonly string[]): LearnProjectRoute | null {
  const route = projectRouteFrom(segments);
  return route === 'invalid' ? null : { ...route, slug: route.slug.toLowerCase() };
}

const PROJECT_REPO_PAGE = /^\/learn\/repos\/([^/]+)\/([^/]+?)\/?$/;
const PROJECT_ORG_PAGE = /^\/learn\/orgs\/([^/]+?)\/?$/;

/**
 * The project a project course's page names, `/learn/repos/<owner>/<name>` or `/learn/orgs/<login>` (a trailing
 * slash allowed), for the proxy's gate: `invalid` for an address of that shape that cannot name a GitHub project (the
 * proxy answers the 404 itself, `_gone` among them); null for any other path.
 */
export function learnProjectCourseRouteOf(pathname: string): LearnProjectRoute | 'invalid' | null {
  const repo = PROJECT_REPO_PAGE.exec(pathname);
  if (repo) return projectRouteFrom([repo[1], repo[2]]);
  const org = PROJECT_ORG_PAGE.exec(pathname);
  return org ? projectRouteFrom([org[1]]) : null;
}

// A repository whose own name ends in `.md` reads as the copy of the one without it: the address cannot tell them
// apart without asking, and such a repository with a course is not worth a read on every copy.
const PROJECT_REPO_MARKDOWN = /^\/learn\/repos\/([^/]+)\/([^/]+)\.md$/;
const PROJECT_ORG_MARKDOWN = /^\/learn\/orgs\/([^/]+)\.md$/;

/**
 * Where the proxy answers a project course's Markdown copy from, for `/learn/repos/<owner>/<name>.md` and
 * `/learn/orgs/<login>.md` as `learnProjectCourseMarkdownPath` writes them; null for any other path, and for names
 * no GitHub project can have.
 */
export function learnProjectCourseMarkdownRouteOf(pathname: string): string | null {
  const repo = PROJECT_REPO_MARKDOWN.exec(pathname);
  const org = repo ? null : PROJECT_ORG_MARKDOWN.exec(pathname);
  const route = repo ? projectRouteFrom([repo[1], repo[2]]) : org ? projectRouteFrom([org[1]]) : null;
  return route && route !== 'invalid' ? learnProjectCourseMarkdownRoute(projectOfRoute(route)) : null;
}

const FIX_VIEW = /^\/learn\/fixes\/([^/]+)\/([^/]+)\/([^/]+)\/?$/;
const FIX_PAGE = /^\/learn\/fixes\/([^/]+)\/([^/]+)\/([^/]+)\/walkthrough(?:\/by\/([^/]+))?\/?$/;
const FIX_LOGIN = new RegExp(`^${GITHUB_LOGIN}$`);
const BY_ATTEMPT_PAGE = /^\/learn\/fixes\/by-attempt\/([^/]+)\/answers\/?$/;
const REMOVED_PAGE = /^\/learn\/fixes\/_removed(?:\/|$)/;

/** A fix's walkthrough or a person's answers, as the proxy's gate asks about them. */
export type LearnFixRoute = { pr: PrRef; login: string | null };

/**
 * The fix a walkthrough's or an answers page's address names, for the proxy's gate: `/learn/fixes/<owner>/<repo>/
 * <number>/walkthrough` and `…/by/<login>`, a trailing slash allowed. `invalid` for an address of that shape that
 * cannot name a pull request (`057`, `x1`) or a login (the proxy answers the 404 itself, never the page's 200); null
 * for any other path.
 */
export function learnFixRouteOf(pathname: string): LearnFixRoute | 'invalid' | null {
  const match = FIX_PAGE.exec(pathname);
  if (!match) return null;
  const [, owner, repo, number, login] = match;
  let decoded: string[];
  try {
    decoded = [owner, repo, login ?? ''].map(decodeURIComponent);
  } catch {
    return 'invalid';
  }
  const pr = parsePrLink(`${decoded[0]}/${decoded[1]}#${number}`);
  if (!pr || String(pr.number) !== number) return 'invalid';
  if (login !== undefined && !FIX_LOGIN.test(decoded[2])) return 'invalid';
  return { pr, login: login === undefined ? null : decoded[2] };
}

/**
 * The fix a fix page's address names, `/learn/fixes/<owner>/<repo>/<number>`, a trailing slash allowed, for the
 * proxy's gate: `invalid` for an address of that shape that cannot name a pull request (the proxy answers the 404
 * itself), null for any other path. The removed fixes' page and the footer's address by attempt are never one.
 */
export function learnFixViewOf(pathname: string): PrRef | 'invalid' | null {
  const match = FIX_VIEW.exec(pathname);
  if (!match || REMOVED_PAGE.test(pathname)) return null;
  const [, owner, repo, number] = match;
  if (owner === 'by-attempt') return 'invalid';
  let decoded: string[];
  try {
    decoded = [owner, repo].map(decodeURIComponent);
  } catch {
    return 'invalid';
  }
  const pr = parsePrLink(`${decoded[0]}/${decoded[1]}#${number}`);
  return pr && String(pr.number) === number ? pr : 'invalid';
}

/**
 * The attempt of the footer's address, `/learn/fixes/by-attempt/<id>/answers`; `invalid` for that shape with an id
 * of no attempt's shape, null for any other path.
 */
export function learnFixByAttemptOf(pathname: string): { attemptId: string } | 'invalid' | null {
  const match = BY_ATTEMPT_PAGE.exec(pathname);
  if (!match) return null;
  return ATTEMPT_ID.test(match[1]) ? { attemptId: match[1] } : 'invalid';
}

/** Whether a path is under the removed fixes' page, which only the proxy's own rewrite may show. */
export const isLearnFixRemovedPath = (pathname: string) => REMOVED_PAGE.test(pathname);

/** A course's or a lesson's slug as the content writes it: lower-case words joined by single hyphens. */
const CONTENT_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SLUG_MAX_LENGTH = 100;

/** Whether a slug is one a course or a lesson of ours can have: asked of the API only then. */
export const isContentSlug = (slug: string): boolean => slug.length <= SLUG_MAX_LENGTH && CONTENT_SLUG.test(slug);

const LESSON_MARKDOWN = /^\/learn\/lessons\/([^/]+)\.md$/;

/**
 * Where the proxy answers a lesson's Markdown copy from, for `/learn/lessons/<slug>.md` with a slug of a lesson's shape
 * as `learnLessonMarkdownPath` writes it; null for any other path.
 */
export function learnLessonMarkdownRouteOf(pathname: string): string | null {
  const slug = LESSON_MARKDOWN.exec(pathname)?.[1];
  return slug !== undefined && isContentSlug(slug) ? learnLessonMarkdownRoute(slug) : null;
}

const COURSE_MARKDOWN = /^\/learn\/courses\/([^/]+)\.md$/;

/**
 * Where the proxy answers a course's Markdown copy, or that of all courses, from: for `/learn/courses.md`, and for
 * `/learn/courses/<slug>.md` with a slug of a course's shape as `courseMarkdownPath` writes it; null for any other path.
 */
export function learnCourseMarkdownRouteOf(pathname: string): string | null {
  if (pathname === LEARN_COURSES_MARKDOWN_PATH) return LEARN_COURSES_MARKDOWN_ROUTE;
  const slug = COURSE_MARKDOWN.exec(pathname)?.[1];
  return slug !== undefined && isContentSlug(slug) ? learnCourseMarkdownRoute(slug) : null;
}

const LESSON_VIEW_MARKDOWN = /^\/learn\/lessons\/([^/]+)\/real-world\.md$/;
const COURSE_VIEW_MARKDOWN = /^\/learn\/courses\/([^/]+)\/real-world\.md$/;

/**
 * Where the proxy answers a view's Markdown copy from: `/learn/issues.md` with its query carried (`?language=go`),
 * and `/learn/lessons/<slug>/real-world.md` and `/learn/courses/<slug>/real-world.md` with the lesson or the course
 * and the page they belong to (`at`); null for any other path, and for a slug of no content's shape.
 */
export function learnIssuesMarkdownRouteOf(pathname: string, search = ''): string | null {
  const query = new URLSearchParams(search);
  query.delete('at');
  if (pathname === markdownPathOf(LEARN_ISSUES_PATH)) {
    const rest = query.toString();
    return rest ? `${LEARN_ISSUES_MARKDOWN_ROUTE}?${rest}` : LEARN_ISSUES_MARKDOWN_ROUTE;
  }
  const lesson = LESSON_VIEW_MARKDOWN.exec(pathname)?.[1];
  const course = COURSE_VIEW_MARKDOWN.exec(pathname)?.[1];
  const slug = lesson ?? course;
  if (slug === undefined || !isContentSlug(slug)) return null;
  const at = lesson !== undefined ? 'lesson' : 'course';
  query.set(at, slug);
  query.set('at', at);
  return `${LEARN_ISSUES_MARKDOWN_ROUTE}?${query}`;
}

/** A view's address as the proxy reads it: the lesson's or the course's, and whether it is the Markdown copy. */
export type RealProjectsRoute = { of: 'lesson' | 'course'; slug: string; markdown: boolean };

const REAL_PROJECTS_VIEW = /^\/learn\/(lessons|courses)\/([^/]+)\/real-world(\.md|\/?)$/;

/**
 * The view of a path, `/learn/lessons/<slug>/real-world` or `/learn/courses/<slug>/real-world`, with `.md` for its
 * Markdown copy (a trailing slash allowed on the page); null for any other path and for a slug of no content's shape.
 */
export function realProjectsRouteOf(pathname: string): RealProjectsRoute | null {
  const match = REAL_PROJECTS_VIEW.exec(pathname);
  if (!match || !isContentSlug(match[2])) return null;
  return { of: match[1] === 'lessons' ? 'lesson' : 'course', slug: match[2], markdown: match[3] === '.md' };
}

const COURSE_PAGE = /^\/learn\/courses\/([^/]+)\/?$/;

/**
 * The segment under `/learn/courses/` that is not a course's page: the picture of all courses, a route handler.
 * `_gone` and `_missing` are asked like any other: not a slug's shape, they are missing without asking the API, so
 * reached directly they get the real 404.
 */
const NOT_A_COURSE = new Set(['card.png']);

const CHECK_PAGE = /^\/learn\/check\/([^/]+)\/?$/;

/**
 * The course asked for by a course's check, `/learn/check/<segment>` (a trailing slash allowed), for the proxy's gate:
 * the segment as written, which the gate answers as missing when it is not a slug's shape; null for any other path.
 */
export function checkRouteOf(pathname: string): string | null {
  return CHECK_PAGE.exec(pathname)?.[1] ?? null;
}

/**
 * The course asked for by a course's page, `/learn/courses/<segment>` (a trailing slash allowed), for the proxy's
 * gate: the segment as written, which the gate answers as missing when it is not a slug's shape; null for any other
 * path, and for the segments that are not a course.
 */
export function courseRouteOf(pathname: string): string | null {
  const segment = COURSE_PAGE.exec(pathname)?.[1];
  return segment !== undefined && !NOT_A_COURSE.has(segment) ? segment : null;
}
