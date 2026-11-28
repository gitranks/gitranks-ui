import 'server-only';

import { doc } from './interviews.documents';
import { type LessonInPlan, type LessonPlace, lessonInPlanOf, type PlanAddress } from './lesson-in-plan';
import { loadInterviewPlan } from './plan.data';
import { loadInterviewPlanMine } from './plan-mine.data';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';

/*
 * A lesson opened from a plan, for the signed-in person: asked for that person alone, never kept.
 */

/**
 * Whether the person's lesson is held (learned in a plan, in a course they have not started, and not repeated), and
 * whether its course is started.
 */
export const LessonHeldDocument = doc<
  { learnLessonMine: { held: boolean } | null; learnCourseMine: { started: boolean } | null },
  { slug: string; course: string }
>(
  'query LessonHeld($slug: String!, $course: String!) { learnLessonMine(slug: $slug) { held } learnCourseMine(slug: $course) { started } }',
);

/**
 * Whether the lesson is not repeated for the person inside the plan: held already, or new in a course they have not
 * started, which a right answer inside the plan holds. So the line under a right answer is the plan's at once, before
 * the answer's save comes back. False on any failure, which leaves Learn's own line.
 */
async function loadLessonHeld(githubLogin: string, lesson: LessonPlace): Promise<boolean> {
  try {
    const { learnLessonMine, learnCourseMine } = await graphqlDirect(
      LessonHeldDocument,
      { slug: lesson.slug, course: lesson.course },
      { source: 'ssr', githubLogin },
    );
    return learnLessonMine?.held === true || learnCourseMine?.started === false;
  } catch {
    return false;
  }
}

/**
 * The lesson inside the person's plan: the plan (the cached public read), where they stand in it, and whether the
 * lesson is held, read side by side. Null unless their plan is in progress and holds the lesson; null when
 * Interviews is not open to them, and on any failure of the plan's reads.
 */
export async function loadLessonInPlan(
  githubLogin: string,
  address: PlanAddress,
  lesson: LessonPlace,
): Promise<LessonInPlan | null> {
  const [page, mine, held] = await Promise.all([
    loadInterviewPlan(address.company, address.plan),
    loadInterviewPlanMine(githubLogin, address.company, address.plan),
    loadLessonHeld(githubLogin, lesson),
  ]);
  return page && mine ? lessonInPlanOf(page, mine, lesson, held) : null;
}
