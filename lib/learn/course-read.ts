import type { LearnCourseMineFieldsFragment } from './graphql/lesson-page.generated';
import { learnCourseMinePath, learnCourseSidePath } from './mine-paths';

// In the browser only, from the person's own route: what a course's page reads once the page is up.

/**
 * The signed-in person's side of a course, whether the check leads the page, and their setup's main language (asked
 * with the check; null when it has none, or it was not read).
 */
export type CourseSide = { mine: LearnCourseMineFieldsFragment; checkFirst: boolean; mainLanguage: string | null };

// The check's page is live: a course not started may lead with it.
const CHECK_PAGE_LIVE = true;

/**
 * The person's side of a course from its route; null when there is none, and on any failure. `askCheck` asks whether
 * the check leads the page too, which costs the route a read of the level.
 */
export async function readCourseSide(slug: string, askCheck = CHECK_PAGE_LIVE): Promise<CourseSide | null> {
  try {
    const res = await fetch(askCheck ? learnCourseSidePath(slug) : learnCourseMinePath(slug), { cache: 'no-store' });
    if (!res.ok) return null;
    const { course, checkFirst, mainLanguage } = (await res.json()) as {
      course?: LearnCourseMineFieldsFragment | null;
      checkFirst?: unknown;
      mainLanguage?: unknown;
    };
    // Only a whole side is drawn: a part of one would mark the page wrong.
    if (!course || course.slug !== slug || !Array.isArray(course.lessons) || !course.check) return null;
    return {
      mine: course,
      checkFirst: checkFirst === true,
      mainLanguage: typeof mainLanguage === 'string' && mainLanguage ? mainLanguage : null,
    };
  } catch {
    return null;
  }
}
