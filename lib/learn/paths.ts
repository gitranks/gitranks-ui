import type { Route } from 'next';

import type { PrRef } from '@/lib/workspace/pr-feedback';

/**
 * Every address of Learn's pages, built here and nowhere else. Today's pages keep theirs in `learn-path.ts` until they
 * are replaced.
 */

/** Learn home for a learner; the landing for everyone else. */
export const LEARN_HOME_PATH = '/learn' as Route;
/** All courses. */
export const LEARN_COURSES_PATH = '/learn/courses' as Route;
/** The issues a learner can take. */
export const LEARN_ISSUES_PATH = '/learn/issues' as Route;
/** The signed-in person's own progress. */
export const LEARN_PROGRESS_PATH = '/learn/progress' as Route;
/** Set up Learn. */
export const LEARN_SETUP_PATH = '/learn/setup' as Route;
/** The review of every course. */
export const LEARN_REVIEW_PATH = '/learn/review' as Route;

/** All courses with what was typed in their search, so a result can be sent to someone. */
export const coursesSearchPath = (query: string) =>
  (query ? `${LEARN_COURSES_PATH}?q=${encodeURIComponent(query)}` : LEARN_COURSES_PATH) as Route;
/** One course's page. */
export const coursePath = (slug: string) => `/learn/courses/${encodeURIComponent(slug)}` as Route;
/** The check of one course. */
export const checkPath = (course: string) => `/learn/check/${encodeURIComponent(course)}` as Route;
/** The review of one course, opened from its page; of every course without one. */
export const learnReviewPath = (course: string | null) =>
  (course ? `${LEARN_REVIEW_PATH}?course=${encodeURIComponent(course)}` : LEARN_REVIEW_PATH) as Route;
/** A lesson's page. */
export const learnLessonPath = (slug: string) => `/learn/lessons/${encodeURIComponent(slug)}` as Route;

/** A lesson's view of Issues, at its own address. */
export const learnLessonRealWorldPath = (slug: string) => `${learnLessonPath(slug)}/real-world` as Route;
/** A course's view of Issues, at its own address. */
export const learnCourseRealWorldPath = (slug: string) => `${coursePath(slug)}/real-world` as Route;

/** A page's Markdown copy: the page's own address with `.md`. */
export const markdownPathOf = (path: string) => `${path}.md`;

/** The Markdown copy of a course, and of all courses. */
export const courseMarkdownPath = (slug: string) => markdownPathOf(coursePath(slug));
export const LEARN_COURSES_MARKDOWN_PATH = `${LEARN_COURSES_PATH}.md`;

/** The Markdown copy of Learn's landing. */
export const LEARN_LANDING_MARKDOWN_PATH = markdownPathOf(LEARN_HOME_PATH);
/** Where the proxy answers `/learn.md` from: a page and a route handler cannot share the segment. */
export const LEARN_LANDING_MARKDOWN_ROUTE = '/api/learn/home.md';

/** A lesson's Markdown copy. */
export const learnLessonMarkdownPath = (slug: string) => markdownPathOf(learnLessonPath(slug)) as Route;

/** A lesson's fun fact: the lesson's page with "Did you know?" open, the address its Share button copies. */
export const learnFactPath = (slug: string) => `${learnLessonPath(slug)}?fact` as Route;

/**
 * Where a lesson's Markdown copy is answered from: the proxy rewrites `/learn/lessons/<slug>.md` here, since a page and a
 * route handler cannot share the `[slug]` segment.
 */
export const learnLessonMarkdownRoute = (slug: string) => `/api/learn/lessons/${encodeURIComponent(slug)}/lesson.md`;

/** The picture a posted link to a lesson shows, and the one its fun fact's link shows (`?fact`). */
export const learnLessonCardPath = (slug: string) => `${learnLessonPath(slug)}/card.png`;
export const learnFactCardPath = (slug: string) => `${learnLessonPath(slug)}/fact.png`;

/**
 * Where the proxy shows a paused or removed lesson's page, with its status: an address no lesson has, since `_gone` is
 * not a slug's shape.
 */
export const learnLessonGonePath = (slug: string) => `/learn/lessons/_gone/${encodeURIComponent(slug)}` as Route;
/** "What you know": a course's sheet of lessons marked as known, changed without taking the check again. */
export const learnKnownPath = (course: string) => `${checkPath(course)}?known` as Route;

/**
 * Where the proxy shows a paused or removed course's page, with its status, and a missing course's 404: addresses no
 * course has, since `_gone` and `_missing` are not a slug's shape.
 */
export const learnCourseGonePath = (slug: string) => `/learn/courses/_gone/${encodeURIComponent(slug)}` as Route;
export const LEARN_COURSE_MISSING_PATH = '/learn/courses/_missing' as Route;

/** The picture a posted link to a course shows, and the one of all courses. */
export const learnCourseCardPath = (slug: string) => `${coursePath(slug)}/card.png`;
export const LEARN_COURSES_CARD_PATH = `${LEARN_COURSES_PATH}/card.png`;

/**
 * Where a course's Markdown copy and that of all courses are answered from: the proxy rewrites
 * `/learn/courses/<slug>.md` and `/learn/courses.md` here, since a page and a route handler cannot share a segment.
 */
export const learnCourseMarkdownRoute = (slug: string) => `/api/learn/courses/${encodeURIComponent(slug)}/course.md`;
export const LEARN_COURSES_MARKDOWN_ROUTE = '/api/learn/courses/all.md';

/** A repository's `owner/name` as two address segments, each encoded. */
export const repoSegments = ({ owner, name }: { owner: string; name: string }) =>
  `${encodeURIComponent(owner)}/${encodeURIComponent(name)}`;

/** A fix made with Learn, its "Learn from it" view: `/learn/fixes/<owner>/<repo>/<number>`. */
export function learnFixPath({ nameWithOwner, number }: PrRef): Route {
  const [owner = '', name = ''] = nameWithOwner.split('/');
  return `/learn/fixes/${repoSegments({ owner, name })}/${number}` as Route;
}

/** A fix's walkthrough, public once its pull request is open: `/learn/fixes/<owner>/<repo>/<number>/walkthrough`. */
export const learnFixWalkthroughPath = (pr: PrRef) => `${learnFixPath(pr)}/walkthrough` as Route;

/** A person's answers to a fix's walkthrough: `…/walkthrough/by/<login>`. */
export const learnFixAnswersPath = (pr: PrRef, login: string) =>
  `${learnFixWalkthroughPath(pr)}/by/${encodeURIComponent(login)}` as Route;

/**
 * The fixer's answers by the attempt that made the fix, the link a Learn pull request's footer gives (it is written
 * before the pull request has a number): a route that only redirects to the answers page once the pull request is open.
 */
export const learnFixAnswersByAttemptPath = (attemptId: string) =>
  `/learn/fixes/by-attempt/${encodeURIComponent(attemptId)}/answers` as Route;

/**
 * Where the proxy shows a fix whose page was removed, with its status: `_removed` is no GitHub owner's shape, so no
 * fix is ever under it.
 */
export function learnFixRemovedPath({ nameWithOwner, number }: PrRef): Route {
  const [owner = '', name = ''] = nameWithOwner.split('/');
  return `/learn/fixes/_removed/${repoSegments({ owner, name })}/${number}` as Route;
}

/** Where the proxy answers the Markdown copies of Issues and of a lesson's and a course's view of it from. */
export const LEARN_ISSUES_MARKDOWN_ROUTE = '/api/learn/issues.md';
