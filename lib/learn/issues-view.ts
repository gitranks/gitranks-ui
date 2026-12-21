import type { Route } from 'next';

import { LEARN_ISSUES_PATH } from './learn-links';
import { learnCourseRealWorldPath, learnLessonRealWorldPath, markdownPathOf } from './paths';
import { isContentSlug, orgLoginOf, repoNameOf } from './route-parsers';
import { SETUP_LANGUAGES } from './setup';

/* ------------------------------------------------------------------------------------------------------------------ */
/* The view in the address                                                                                            */
/* ------------------------------------------------------------------------------------------------------------------ */

/** The languages a view may name, as the API takes them. */
export type IssuesLanguage = (typeof SETUP_LANGUAGES)[number];

/**
 * What a view shows: the open issues and the merged fixes together (`both`, a lesson's or a course's own address
 * only), the open issues alone (`open`), or the merged fixes alone (`fixed`).
 */
export type IssuesShow = 'both' | 'open' | 'fixed';

/**
 * What the address sets: the chips (set by the link that opened the page, never picked by hand) and the two
 * switches. "For you" is on unless `?for-you=0`; "Lessons I learned" is off unless `?learned=1`. What the view shows
 * is written `fixed=1` (the fixes alone) and, on a lesson's or a course's own address, `open=1` (the open issues
 * alone); no address says `show`.
 */
export type IssuesView = {
  lesson: string | null;
  course: string | null;
  /** One repository, `owner/name` in lower case: the issues of a project. */
  repo: string | null;
  /** One organisation's login, in lower case: the issues of its projects. Never with `repo`. */
  org: string | null;
  language: IssuesLanguage | null;
  show: IssuesShow;
  forYou: boolean;
  learned: boolean;
};

/** The page's own address: Issues, or the view of one lesson or one course at its own address. */
export type IssuesAt = 'issues' | 'lesson' | 'course';

export const ISSUES_VIEW: IssuesView = {
  lesson: null,
  course: null,
  repo: null,
  org: null,
  language: null,
  show: 'open',
  forYou: true,
  learned: false,
};

type Query = Record<string, string | string[] | undefined>;

/** One value of a query parameter as written; the first when it is repeated. */
const one = (value: string | string[] | undefined): string | null =>
  typeof value === 'string' ? value : Array.isArray(value) ? (value[0] ?? null) : null;

const slugOf = (value: string | null) => (value !== null && isContentSlug(value) ? value : null);

/** A language a view may name; null for anything else. */
export function issuesLanguageOf(value: unknown): IssuesLanguage | null {
  if (typeof value !== 'string') return null;
  const lower = value.toLowerCase();
  return (SETUP_LANGUAGES as readonly string[]).includes(lower) ? (lower as IssuesLanguage) : null;
}

/** A project's name from the address, in lower case (GitHub's names are not case-sensitive); null for another shape. */
const projectNameOf = (value: string | null, shape: (value: string) => string | null) =>
  value === null ? null : (shape(value)?.toLowerCase() ?? null);

/**
 * What a view shows on the page it is on (`at`): at a lesson's or a course's own address both groups, unless the
 * address asks for the fixes alone (`fixed=1`) or the open issues alone (`open=1`); on Issues the open issues, or the
 * fixes with `fixed=1`.
 */
function showOf(query: Query, at: IssuesAt): IssuesShow {
  if (one(query.fixed) === '1') return 'fixed';
  if (at === 'issues') return 'open';
  return one(query.open) === '1' ? 'open' : 'both';
}

/**
 * The view an address sets; a value of the wrong shape is left out, and so is an organisation beside a repository
 * (the repository is the narrower). A lesson's or a course's own address sets that lesson or course from its path
 * (`fromPath`), over the query, and is the page the view is on: there it shows both groups by default.
 */
export function issuesViewOf(query: Query, fromPath: Partial<Pick<IssuesView, 'lesson' | 'course'>> = {}): IssuesView {
  const repo = projectNameOf(one(query.repo), repoNameOf);
  const at: IssuesAt = fromPath.lesson ? 'lesson' : fromPath.course ? 'course' : 'issues';
  return {
    lesson: fromPath.lesson ?? slugOf(one(query.lesson)),
    course: fromPath.course ?? slugOf(one(query.course)),
    repo,
    org: repo ? null : projectNameOf(one(query.org), orgLoginOf),
    language: issuesLanguageOf(one(query.language)),
    show: showOf(query, at),
    forYou: one(query['for-you']) !== '0',
    learned: one(query.learned) === '1',
  };
}

/** Where the address of a view starts: a lesson's or a course's own address while the view still names it. */
function baseOf(view: IssuesView, at: IssuesAt): { path: string; drop: 'lesson' | 'course' | null } {
  if (at === 'lesson' && view.lesson) return { path: learnLessonRealWorldPath(view.lesson), drop: 'lesson' };
  if (at === 'course' && view.course) return { path: learnCourseRealWorldPath(view.course), drop: 'course' };
  return { path: LEARN_ISSUES_PATH, drop: null };
}

/** A query as the pages write it: a repository keeps its `/` (`repo=django/django`), as every link to it writes it. */
const queryText = (query: URLSearchParams) => query.toString().replace(/%2F/g, '/');

/**
 * The query of a view, in one order, without what is as it is by default. `own`: the address is a lesson's or a
 * course's own view, where both groups are the default and the open issues alone are `open=1`; on Issues the open
 * issues are the default, and `both` is never meant there.
 */
function queryOf(view: IssuesView, drop: 'lesson' | 'course' | null, own = drop !== null): string {
  const query = new URLSearchParams();
  if (view.course && drop !== 'course') query.set('course', view.course);
  if (view.lesson && drop !== 'lesson') query.set('lesson', view.lesson);
  if (view.repo) query.set('repo', view.repo);
  else if (view.org) query.set('org', view.org);
  if (view.language) query.set('language', view.language);
  if (view.show === 'fixed') query.set('fixed', '1');
  else if (view.show === 'open' && own) query.set('open', '1');
  if (!view.forYou) query.set('for-you', '0');
  if (view.learned) query.set('learned', '1');
  return queryText(query);
}

/**
 * A view's address. On a lesson's or a course's own address the view stays there while it names that lesson or course;
 * a view without it is Issues' own.
 */
export function issuesHrefOf(view: IssuesView, at: IssuesAt = 'issues'): Route {
  const { path, drop } = baseOf(view, at);
  const query = queryOf(view, drop);
  return (query ? `${path}?${query}` : path) as Route;
}

/**
 * The query of a view on Issues' own address (its chips and switches, the lesson and the course among them), and the
 * page it is on when that is a lesson's or a course's own view (`at`): what a row's link carries to the page of one
 * issue, so its way back opens this view again, at its own address (`issuesHrefOf`).
 */
export function issuesViewQueryOf(view: IssuesView, at: IssuesAt = 'issues'): string {
  const own = baseOf(view, at).drop !== null;
  const query = new URLSearchParams(queryOf(view, null, own));
  if (own) query.set('at', at);
  return queryText(query);
}

/** Whether the view is on a lesson's or a course's own address, which shows both groups. */
export const isOwnView = (view: IssuesView, at: IssuesAt): boolean => baseOf(view, at).drop !== null;

/**
 * The address search engines are pointed to. On a lesson's or a course's own address every variant (`fixed=1`,
 * `open=1`, the chips, the switches) points to that bare address. On Issues: the view's chips with the switches as
 * they are by default, and `fixed=1` is a page of its own.
 */
export function issuesCanonicalOf(view: IssuesView, at: IssuesAt = 'issues'): Route {
  const { path, drop } = baseOf(view, at);
  if (drop) return path as Route;
  return issuesHrefOf({ ...view, forYou: true, learned: false }, at);
}

/** The view's Markdown copy: its own address with `.md`, the chips kept and the switches left out. */
export function issuesMarkdownPathOf(view: IssuesView, at: IssuesAt = 'issues'): string {
  const { path, drop } = baseOf(view, at);
  const query = queryOf({ ...view, show: drop ? 'both' : 'open', forYou: true, learned: false }, drop);
  return query ? `${markdownPathOf(path)}?${query}` : markdownPathOf(path);
}

/** Where the browser reads the signed-in person's five for a view. */
export const LEARN_ISSUES_MINE_PATH = '/api/me/learn/issues';
export function issuesMinePathOf(view: IssuesView): string {
  const query = queryOf({ ...view, show: 'open' }, null);
  return query ? `${LEARN_ISSUES_MINE_PATH}?${query}` : LEARN_ISSUES_MINE_PATH;
}

/** The view with no chip: the switches kept. */
export const unchippedOf = (view: IssuesView): IssuesView => ({
  ...ISSUES_VIEW,
  forYou: view.forYou,
  learned: view.learned,
});

/** Whether the view names a lesson, a course, a project or a language: what narrows the open issues. */
export const hasScope = (view: IssuesView): boolean =>
  !!(view.lesson || view.course || view.repo || view.org || view.language);

/** What the API's input takes from a view: the chips that narrow, and for a person the two switches. */
export const issuesPublicInputOf = (view: IssuesView) => ({
  lesson: view.lesson,
  course: view.course,
  language: view.language,
  repo: view.repo,
  org: view.org,
});

/**
 * Issues' fixed view as some links spell it, `show=fixed`, at `/learn/issues`: the same view at its one address, with
 * `show` dropped and `fixed=1` set; null for any other address, and for a query without it.
 */
export function issuesShowFixedRedirectOf(pathname: string, search: string): string | null {
  if (pathname !== LEARN_ISSUES_PATH) return null;
  const query = new URLSearchParams(search);
  if (query.get('show') !== 'fixed') return null;
  query.delete('show');
  query.set('fixed', '1');
  return `${LEARN_ISSUES_PATH}?${queryText(query)}`;
}

export const issuesInputOf = (view: IssuesView) => ({
  ...issuesPublicInputOf(view),
  forYou: view.forYou,
  learned: view.learned,
});
