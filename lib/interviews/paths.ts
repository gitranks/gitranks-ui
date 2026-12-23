import type { Route } from 'next';

/**
 * Every address of Interviews' pages, of the routes the browser reads a person's side from, and Interviews' cache
 * tags, built here and nowhere else.
 */

/** Interviews home: the landing for a visitor and for a person with no plan, the person's own home once they have one. */
export const INTERVIEWS_HOME_PATH = '/interviews' as Route;
/** The signed-in person's plans. */
export const INTERVIEWS_MINE_PATH = '/interviews/mine' as Route;
/** "How it works": the same page for everyone. */
export const INTERVIEWS_ABOUT_PATH = '/interviews/about' as Route;
/** "How we research": the part of How it works on where the facts come from. */
export const INTERVIEWS_RESEARCH_PATH = `${INTERVIEWS_ABOUT_PATH}#interviews-about-facts` as Route;

/** The sizes of a company's logo file the site serves: 64 px up to a 20 px logo, 128 px above. */
export const INTERVIEW_LOGO_SIZES = [64, 128] as const;
export type InterviewLogoSize = (typeof INTERVIEW_LOGO_SIZES)[number];

/** A company's page. */
export const interviewCompanyPath = (company: string) => `/interviews/${encodeURIComponent(company)}` as Route;
/** A plan's page. */
export const interviewPlanPath = (company: string, plan: string) =>
  `${interviewCompanyPath(company)}/${encodeURIComponent(plan)}` as Route;
/** The connecting screen, after one part of a plan (`after`: the part's key). */
export const interviewNextPath = (company: string, plan: string, after: string) =>
  `${interviewPlanPath(company, plan)}/next?after=${encodeURIComponent(after)}` as Route;
/** A company's logo file of one size. */
export const interviewLogoPath = (company: string, size: InterviewLogoSize) =>
  `${interviewCompanyPath(company)}/logo-${size}.png`;

/** The query a lesson opened from a plan carries: `?plan=<company>/<plan>`. */
export const PLAN_QUERY = 'plan';
/** Learn's lesson, opened from a plan: Learn's own address with the plan in its query. */
export const interviewLessonPath = (lesson: string, company: string, plan: string) =>
  `/learn/lessons/${encodeURIComponent(lesson)}?${PLAN_QUERY}=${encodeURIComponent(company)}/${encodeURIComponent(plan)}` as Route;
/** Learn's lesson at its own address: how a plan links it for anyone who is not on the plan. */
export const interviewPlainLessonPath = (lesson: string) => `/learn/lessons/${encodeURIComponent(lesson)}` as Route;
/** A Learn course a plan uses. */
export const interviewCoursePath = (course: string) => `/learn/courses/${encodeURIComponent(course)}` as Route;

/** A Build project a plan offers: its page in Build. */
export const interviewProjectPath = (project: string) => `/build/${encodeURIComponent(project)}` as Route;

/** The key of a plan's project item: `project/<slug>`. */
export const PROJECT_KEY_PREFIX = 'project/';

/** Whether an item's key is a project's. */
export const isProjectKey = (key: string | null | undefined): key is string => !!key?.startsWith(PROJECT_KEY_PREFIX);

/**
 * Where a plan row's next thing opens: a project's page in Build, else its lesson inside the plan, else the plan.
 */
export const rowNextPathOf = (
  company: string,
  plan: string,
  next: { item: string; lesson?: string | null } | null,
): Route =>
  projectPathOfKey(next?.item) ??
  (next?.lesson ? interviewLessonPath(next.lesson, company, plan) : interviewPlanPath(company, plan));

/** The project's page for a project item's key; null for any other key. */
export const projectPathOfKey = (key: string | null | undefined): Route | null =>
  isProjectKey(key) && key.length > PROJECT_KEY_PREFIX.length
    ? interviewProjectPath(key.slice(PROJECT_KEY_PREFIX.length))
    : null;

/*
 * Where the browser reads the signed-in person's side of each page, and sends their writes. Every route answers for
 * the session's own person and is never kept.
 */

/** Whether Interviews is open to the signed-in person. */
export const INTERVIEWS_OPEN_MINE_PATH = '/api/me/interviews/open';
/** Interviews' bar. */
export const INTERVIEWS_BAR_MINE_PATH = '/api/me/interviews/bar';
/** My interviews: the plans in progress and the finished ones. */
export const INTERVIEWS_MINE_MINE_PATH = '/api/me/interviews/mine';
/** Sends one "This is wrong" (`POST`, `{ company, plan, fact, note }`). */
export const INTERVIEWS_REPORT_MINE_PATH = '/api/me/interviews/report';
/** One plan for the person: where they stand in each round and item (`GET`). */
export const interviewPlanMinePath = (company: string, plan: string) =>
  `/api/me/interviews/plans/${encodeURIComponent(company)}/${encodeURIComponent(plan)}`;
/** Starts a plan, or starts a stopped one again (`POST`, `{ company, plan }`). */
export const INTERVIEWS_START_MINE_PATH = '/api/me/interviews/start';
/** Stops a plan (`POST`, `{ company, plan, reason }`, the reason null when skipped). */
export const INTERVIEWS_STOP_MINE_PATH = '/api/me/interviews/stop';
/** The query a plan's address carries after a visitor signs in to start it: the page then starts the plan. */
export const PLAN_START_QUERY = 'start';
/** The plan's address with the query that starts it once the person is back from signing in. */
export const planStartAddressOf = (company: string, plan: string) =>
  `${interviewPlanPath(company, plan)}?${PLAN_START_QUERY}=1`;

/*
 * Cache tags. The public pages are kept for hours under them, and the API expires them when the content changes.
 */

/** Interviews home. */
export const INTERVIEWS_HOME_TAG = 'interviews:home';
/** What Learn's Courses page shows of Interviews. */
export const INTERVIEWS_COURSES_TAG = 'interviews:courses';
/** A company's page, and its logo. */
export const interviewCompanyTag = (company: string) => `interviews:company:${company}`;
/** A plan's page. */
export const interviewPlanTag = (company: string, plan: string) => `interviews:plan:${company}:${plan}`;
/** What one Learn course's pages show of Interviews. */
export const interviewCourseTag = (course: string) => `interviews:course:${course}`;

const INTERVIEW_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SLUG_MAX_LENGTH = 100;

/** The slugs no company may have: Interviews' own pages sit at those addresses. */
export const RESERVED_COMPANY_SLUGS: ReadonlySet<string> = new Set(['about', 'mine']);
/** The slugs no plan may have: the connecting screen sits at that address. */
export const RESERVED_PLAN_SLUGS: ReadonlySet<string> = new Set(['next']);

/** Whether a slug has the shape a company's, a plan's or a Learn course's slug has: asked of the API only then. */
export const isInterviewSlug = (slug: string): boolean => slug.length <= SLUG_MAX_LENGTH && INTERVIEW_SLUG.test(slug);
/** Whether a slug can be a company's: of the shape, and not one of Interviews' own pages. */
export const isInterviewCompanySlug = (slug: string): boolean =>
  isInterviewSlug(slug) && !RESERVED_COMPANY_SLUGS.has(slug);
/** Whether a slug can be a plan's: of the shape, and not the connecting screen. */
export const isInterviewPlanSlug = (slug: string): boolean => isInterviewSlug(slug) && !RESERVED_PLAN_SLUGS.has(slug);

/** Whether a tag is one of Interviews', as the API sends it to be expired. */
export function isInterviewsTag(tag: string): boolean {
  if (tag === INTERVIEWS_HOME_TAG || tag === INTERVIEWS_COURSES_TAG) return true;
  const company = /^interviews:company:(.*)$/s.exec(tag)?.[1];
  if (company !== undefined) return isInterviewCompanySlug(company);
  const course = /^interviews:course:(.*)$/s.exec(tag)?.[1];
  if (course !== undefined) return isInterviewSlug(course);
  const plan = /^interviews:plan:([^:]*):(.*)$/s.exec(tag);
  return !!plan && isInterviewCompanySlug(plan[1]) && isInterviewPlanSlug(plan[2]);
}

/**
 * Whether a path is one of Interviews' addresses: `/interviews`, everything under it (the logos and pictures
 * included), the home's Markdown copy, `/interviews.md`, and the list as JSON, `/interviews.json`. The proxy's gate closes
 * them all.
 */
export const isInterviewsPath = (pathname: string): boolean => /^\/interviews(?:\/|\.(?:md|json)$|$)/.test(pathname);

/*
 * A company's page: the person's plans in progress, and where its last rows lead outside Interviews.
 */

/** The signed-in person's plans in progress, the one worked on last first (a company's page, Interviews home). */
export const INTERVIEWS_MY_HOME_MINE_PATH = '/api/me/interviews/home';
/** Learn's Courses with a company's name typed in its search: the courses that company's plans use. */
export const interviewCoursesSearchPath = (company: string) =>
  `/learn/courses?q=${encodeURIComponent(company)}` as Route;
/** An organisation's page on GitRanks: its public repositories, ranked. */
export const interviewOrgPath = (org: string) => `/org/${encodeURIComponent(org)}` as Route;

/*
 * The share pictures and the Markdown copies of Interviews home, a company and a plan. Each sits under Interviews'
 * own prefix, so the proxy's gate closes it as it closes the pages.
 */

/**
 * The size of the logo file a company's and a plan's picture draws: the largest the API keeps. A picture's version
 * sees whether a company has a logo, not which file: a logo replaced under the same flag shows once the picture's
 * short cache runs out.
 */
export const INTERVIEW_CARD_LOGO_SIZE = 256;
/** Every size of a company's logo file the API keeps: the two the site serves, and the picture's. */
export type InterviewLogoFileSize = InterviewLogoSize | typeof INTERVIEW_CARD_LOGO_SIZE;

/** The picture a posted link to Interviews home shows; How it works uses it too. */
export const INTERVIEWS_HOME_CARD_PATH = `${INTERVIEWS_HOME_PATH}/card.png`;
/** The picture a posted link to a company's page shows. */
export const interviewCompanyCardPath = (company: string) => `${interviewCompanyPath(company)}/card.png`;
/** The picture a posted link to a plan's page shows. */
export const interviewPlanCardPath = (company: string, plan: string) => `${interviewPlanPath(company, plan)}/card.png`;

/** Interviews home's Markdown copy, for agents: the page's address with `.md`. */
export const INTERVIEWS_HOME_MARKDOWN_PATH = `${INTERVIEWS_HOME_PATH}.md`;
/** How it works, as Markdown. */
export const INTERVIEWS_ABOUT_MARKDOWN_PATH = `${INTERVIEWS_ABOUT_PATH}.md`;
/** Every company and plan as JSON, for agents. */
export const INTERVIEWS_INDEX_JSON_PATH = `${INTERVIEWS_HOME_PATH}.json`;
/** A company's Markdown copy. */
export const interviewCompanyMarkdownPath = (company: string) => `${interviewCompanyPath(company)}.md`;
/** A plan's Markdown copy. */
export const interviewPlanMarkdownPath = (company: string, plan: string) => `${interviewPlanPath(company, plan)}.md`;

/**
 * Where the Markdown copies and the JSON list are answered from, since a page and a route handler cannot share a segment: a file name no
 * company or plan slug can have, under each page's own address.
 */
export const INTERVIEWS_HOME_MARKDOWN_ROUTE = `${INTERVIEWS_HOME_PATH}/copy.md`;
export const INTERVIEWS_ABOUT_MARKDOWN_ROUTE = `${INTERVIEWS_ABOUT_PATH}/copy.md`;
export const INTERVIEWS_INDEX_JSON_ROUTE = `${INTERVIEWS_HOME_PATH}/index.json`;
export const interviewCompanyMarkdownRoute = (company: string) => `${interviewCompanyPath(company)}/copy.md`;
export const interviewPlanMarkdownRoute = (company: string, plan: string) =>
  `${interviewPlanPath(company, plan)}/copy.md`;

const COMPANY_MARKDOWN = /^\/interviews\/([^/]+)\.md$/;
const PLAN_MARKDOWN = /^\/interviews\/([^/]+)\/([^/]+)\.md$/;

/**
 * Where the proxy answers a page's copy for agents from: for `/interviews.md`, `/interviews.json`,
 * `/interviews/about.md`, `/interviews/<company>.md` and `/interviews/<company>/<plan>.md` with slugs a company and a
 * plan can have; null for any other path.
 */
export function interviewsCopyRouteOf(pathname: string): string | null {
  if (pathname === INTERVIEWS_HOME_MARKDOWN_PATH) return INTERVIEWS_HOME_MARKDOWN_ROUTE;
  if (pathname === INTERVIEWS_INDEX_JSON_PATH) return INTERVIEWS_INDEX_JSON_ROUTE;
  if (pathname === INTERVIEWS_ABOUT_MARKDOWN_PATH) return INTERVIEWS_ABOUT_MARKDOWN_ROUTE;
  const company = COMPANY_MARKDOWN.exec(pathname)?.[1];
  if (company !== undefined) return isInterviewCompanySlug(company) ? interviewCompanyMarkdownRoute(company) : null;
  const plan = PLAN_MARKDOWN.exec(pathname);
  if (!plan || !isInterviewCompanySlug(plan[1]) || !isInterviewPlanSlug(plan[2])) return null;
  return interviewPlanMarkdownRoute(plan[1], plan[2]);
}

/** Interviews' own sitemap: listed in the site's index only once Interviews is open to everyone. */
export const INTERVIEWS_SITEMAP_PATH = '/sitemaps/interviews/sitemap.xml';

/*
 * A lesson inside a plan and the connecting screen.
 */

/** The anchor of a round on its plan's page. */
export const interviewRoundAnchor = (number: number) => `round-${number}`;
/** One round on its plan's page. */
export const interviewRoundPath = (company: string, plan: string, number: number) =>
  `${interviewPlanPath(company, plan)}#${interviewRoundAnchor(number)}` as Route;
/**
 * A lesson opened from a plan, for the person (`GET`): the plan, the round and the part that hold it, while their plan
 * is in progress. `course` and `group`: the lesson's own, which the plan's parts are matched by.
 */
export const interviewLessonMinePath = (
  plan: { company: string; plan: string },
  lesson: { slug: string; course: string; group: string },
) =>
  `/api/me/interviews/lesson?${new URLSearchParams({
    company: plan.company,
    plan: plan.plan,
    lesson: lesson.slug,
    course: lesson.course,
    group: lesson.group,
  }).toString()}`;
/** The connecting screen for the person (`GET`): what was just done after one part (`after`: its key), and the plan now. */
export const interviewNextMinePath = (company: string, plan: string, after: string) =>
  `/api/me/interviews/next/${encodeURIComponent(company)}/${encodeURIComponent(plan)}?after=${encodeURIComponent(after)}`;

const PART_KEY = /^(?:[a-z0-9]+(?:-[a-z0-9]+)*)\/(?:[a-z0-9]+(?:-[a-z0-9]+)*)$/;

/** Whether a value has the shape of a part's key: `<course>/<group>` or `project/<slug>`. */
export const isInterviewPartKey = (key: unknown): key is string =>
  typeof key === 'string' && key.length <= 2 * SLUG_MAX_LENGTH + 1 && PART_KEY.test(key);

/**
 * What one Learn course's pages show of Interviews, for the signed-in person (`GET`), while Interviews is not open to
 * everyone: the course page's line and "Asked at", a company's own course, a lesson's sentence.
 */
export const interviewsForCourseMinePath = (course: string) => `/api/me/interviews/learn/${encodeURIComponent(course)}`;
