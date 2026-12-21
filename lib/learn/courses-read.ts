import type { LearnCourseMineCardFieldsFragment } from './graphql/course.generated';
import { LEARN_COURSES_MINE_PATH, learnCourseDepthsPath } from './mine-paths';
import type { LearnDepth } from '@/types/generated/graphql';

// In the browser only, from the person's own route: what the courses' page reads once the page is up.

/** A JSON answer of one of the person's routes; null on any failure. */
async function readJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(path, { cache: 'no-store' });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

/** The person's courses from their route; null when there are none to show, and on any failure. */
export async function readCoursesSide(): Promise<LearnCourseMineCardFieldsFragment[] | null> {
  const answer = await readJson<{ mine?: unknown }>(LEARN_COURSES_MINE_PATH);
  return Array.isArray(answer?.mine) ? (answer.mine as LearnCourseMineCardFieldsFragment[]) : null;
}

/** The depth of each lesson in the given courses of the person; null on any failure. */
export async function readCourseDepths(courses: readonly string[]): Promise<Record<string, LearnDepth> | null> {
  const answer = await readJson<{ depths?: unknown }>(learnCourseDepthsPath(courses));
  const depths = answer?.depths;
  return depths && typeof depths === 'object' && !Array.isArray(depths) ? (depths as Record<string, LearnDepth>) : null;
}
