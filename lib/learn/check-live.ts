import type { LearnCourseMineFieldsFragment } from './graphql/lesson-page.generated';
import type { CheckSide } from '@/lib/learn/check';
import { learnCheckMinePath, learnCourseMinePath } from '@/lib/learn/mine-paths';

/** The person's run from its route: the run, or none (with `missing` when the course offers no check). */
export async function readCheckSide(
  course: string,
): Promise<{ check: CheckSide | null; missing: boolean; mainLanguage: string | null } | null> {
  try {
    const res = await fetch(learnCheckMinePath(course), { cache: 'no-store' });
    if (!res.ok) return null;
    const { check, missing, mainLanguage } = (await res.json()) as {
      check?: CheckSide | null;
      missing?: unknown;
      mainLanguage?: unknown;
    };
    const main = typeof mainLanguage === 'string' && mainLanguage ? mainLanguage : null;
    if (missing === true) return { check: null, missing: true, mainLanguage: main };
    // Only a whole run is drawn.
    if (!check || typeof check.id !== 'string' || !Array.isArray(check.questions)) return null;
    return { check, missing: false, mainLanguage: main };
  } catch {
    return null;
  }
}

/** The person's side of the course, for "What you know": null when there is none, and on any failure. */
export async function readKnownSide(course: string): Promise<LearnCourseMineFieldsFragment | null> {
  try {
    const res = await fetch(learnCourseMinePath(course), { cache: 'no-store' });
    if (!res.ok) return null;
    const { course: mine } = (await res.json()) as { course?: LearnCourseMineFieldsFragment | null };
    return mine && mine.slug === course && Array.isArray(mine.lessons) ? mine : null;
  } catch {
    return null;
  }
}
