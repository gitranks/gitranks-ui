import 'server-only';

import { doc } from './interviews.documents';
import { type LessonInPlan, type LessonPlace, lessonInPlanOf, type PlanAddress } from './lesson-in-plan';
import { loadInterviewPlan } from './plan.data';
import { loadInterviewPlanMine } from './plan-mine.data';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';

/*
 * A lesson opened from a plan, for the signed-in person: asked for that person alone, never kept.
 */

/** Whether the person's lesson is held: learned in a plan, in a course they have not started, and not repeated. */
export const LessonHeldDocument = doc<{ learnLessonMine: { held: boolean } | null }, { slug: string }>(
  'query LessonHeld($slug: String!) { learnLessonMine(slug: $slug) { held } }',
);

/** Whether the person started a course. */
export const CourseStartedDocument = doc<{ learnCourseMine: { started: boolean } | null }, { slug: string }>(
  'query CourseStarted($slug: String!) { learnCourseMine(slug: $slug) { started } }',
);

/**
 * Whether the lesson is not repeated for the person inside the plan: held already, or new in a course they have not
 * started, which a right answer inside the plan holds. So the line under a right answer is the plan's at once, before
 * the answer's save comes back. The two reads fail apart; a failure reads as not held, which leaves Learn's own line.
 */
async function loadLessonHeld(githubLogin: string, lesson: LessonPlace): Promise<boolean> {
  const options = { source: 'ssr' as const, githubLogin };
  const [held, notStarted] = await Promise.all([
    graphqlDirect(LessonHeldDocument, { slug: lesson.slug }, options).then(
      ({ learnLessonMine }) => learnLessonMine?.held === true,
      () => false,
    ),
    graphqlDirect(CourseStartedDocument, { slug: lesson.course }, options).then(
      ({ learnCourseMine }) => learnCourseMine?.started === false,
      () => false,
    ),
  ]);
  return held || notStarted;
}

/**
 * The lesson inside the person's plan: the plan (the cached public read), where they stand in it, and whether the
 * lesson is not repeated inside the plan (held, or new in a course not started), read side by side. Null unless their plan is in progress and holds the lesson; null when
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
