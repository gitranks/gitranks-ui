import { repoSegments } from './learn-links';
import type { PrRef } from '@/lib/workspace/pull-request/pr-feedback';

/** Where the browser reads the signed-in person's side of a lesson, of a course, and of all courses. */
export const learnLessonMinePath = (slug: string) => `/api/me/learn/lessons/${encodeURIComponent(slug)}`;
export const learnCourseMinePath = (slug: string) => `/api/me/learn/courses/${encodeURIComponent(slug)}`;
export const LEARN_COURSES_MINE_PATH = '/api/me/learn/courses';
/** Where the browser reads what a lesson's and a course's pages add of real issues for the signed-in person. */
export const learnLessonRealMinePath = (slug: string) => `${learnLessonMinePath(slug)}/real-world`;
export const learnCourseRealMinePath = (slug: string) => `${learnCourseMinePath(slug)}/real-world`;
/** Learn home's list email, read again while the person has no address. */
export const LEARN_HOME_ISSUES_EMAIL_MINE_PATH = '/api/me/learn/home/issues-email';
/** Where the browser reads the signed-in person's run of a course's check, or its result once it ended. */
export const learnCheckMinePath = (course: string) => `/api/me/learn/check/${encodeURIComponent(course)}`;
/** Where the browser reads the signed-in person's review: of one course, or of every course. */
export const learnReviewMinePath = (course: string | null) =>
  course ? `/api/me/learn/review?course=${encodeURIComponent(course)}` : '/api/me/learn/review';
/** Where the browser reads the signed-in person's setup. */
export const LEARN_SETUP_MINE_PATH = '/api/me/learn/setup';
/** Where the browser reads the signed-in person's progress, and a page of their History (the days before `before`). */
export const LEARN_MY_PROGRESS_MINE_PATH = '/api/me/learn/progress';
export const learnHistoryMinePath = (before: string | null) =>
  before
    ? `${LEARN_MY_PROGRESS_MINE_PATH}/history?before=${encodeURIComponent(before)}`
    : `${LEARN_MY_PROGRESS_MINE_PATH}/history`;
/** Where the browser reads the signed-in person's fixes made with Learn, and the walkthroughs they passed. */
export const LEARN_MY_FIXES_MINE_PATH = `${LEARN_MY_PROGRESS_MINE_PATH}/fixes`;
export const LEARN_MY_WALKTHROUGHS_MINE_PATH = `${LEARN_MY_PROGRESS_MINE_PATH}/walkthroughs`;
/** The query that asks the depth of each lesson in some of the person's courses, by their slugs, comma-separated. */
export const COURSE_DEPTHS_QUERY = 'depths';
/** Where the browser reads the depth of each lesson in the given courses of the person. */
export const learnCourseDepthsPath = (courses: readonly string[]) =>
  `${LEARN_COURSES_MINE_PATH}?${COURSE_DEPTHS_QUERY}=${courses.map(encodeURIComponent).join(',')}`;
/** The query a course's page adds to ask whether the check leads it; the route reads the level only then. */
export const CHECK_FIRST_QUERY = 'check';
/** The person's side of a course as the course's page asks it: with whether the check leads the page. */
export const learnCourseSidePath = (slug: string) => `${learnCourseMinePath(slug)}?${CHECK_FIRST_QUERY}=1`;
/** The query a lesson's page adds to ask the person's main language with their side; the route reads it only then. */
export const MAIN_LANGUAGE_QUERY = 'main';
/** The person's side of a lesson as the lesson's page asks it: with their setup's main language. */
export const learnLessonSidePath = (slug: string) => `${learnLessonMinePath(slug)}?${MAIN_LANGUAGE_QUERY}=1`;

/**
 * Where the browser reads the signed-in person's side of a fix; with `answersOf`, the login of an answers page, their
 * own answers too, which the route reads only when that login is the person's own.
 */
export function learnFixMinePath({ nameWithOwner, number }: PrRef, { answersOf }: { answersOf?: string } = {}): string {
  const [owner = '', name = ''] = nameWithOwner.split('/');
  const query = answersOf ? `?${new URLSearchParams({ answers: answersOf })}` : '';
  return `/api/me/learn/fixes/${repoSegments({ owner, name })}/${number}${query}`;
}

/** Where the browser reads the signed-in person's marks on a fix's page, with their similar issues. */
export const learnFixMarksPath = (pr: PrRef) => `${learnFixMinePath(pr)}/marks`;
