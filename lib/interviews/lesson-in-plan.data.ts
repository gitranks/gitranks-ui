import 'server-only';

import { movedPathOf } from './address';
import { CourseStartedDocument, LessonHeldDocument } from './graphql/mine.generated';
import { type LessonInPlan, type LessonPlace, lessonInPlanOf, type PlanAddress, planQueryOf } from './lesson-in-plan';
import { INTERVIEWS_HOME_PATH } from './paths';
import { loadInterviewPlan } from './plan.data';
import { loadInterviewPlanAddress } from './plan-address.data';
import { loadInterviewPlanMine } from './plan-mine.data';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';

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

/** The plan's page and where the person stands in it, read side by side. */
const loadPlanFor = (githubLogin: string, { company, plan }: PlanAddress) =>
  Promise.all([loadInterviewPlan(company, plan), loadInterviewPlanMine(githubLogin, company, plan)]);

/** The address a plan has now, for one that moved; null for any other. */
async function movedPlanOf({ company, plan }: PlanAddress): Promise<PlanAddress | null> {
  const path = movedPathOf(await loadInterviewPlanAddress(company, plan));
  return path ? planQueryOf(path.replace(`${INTERVIEWS_HOME_PATH}/`, '')) : null;
}

/**
 * The lesson inside the person's plan: the plan (the cached public read), where they stand in it, and whether the
 * lesson is not repeated inside the plan (held, or new in a course not started), read side by side. A link kept from
 * before the plan moved to another address opens the lesson inside the plan it is now. Null unless their plan is in
 * progress and holds the lesson; null when Interviews is not open to them, and on any failure of the plan's reads.
 */
export async function loadLessonInPlan(
  githubLogin: string,
  address: PlanAddress,
  lesson: LessonPlace,
): Promise<LessonInPlan | null> {
  const [found, held] = await Promise.all([loadPlanFor(githubLogin, address), loadLessonHeld(githubLogin, lesson)]);
  let [page, mine] = found;
  if (!page) {
    const moved = await movedPlanOf(address);
    if (moved) [page, mine] = await loadPlanFor(githubLogin, moved);
  }
  return page && mine ? lessonInPlanOf(page, mine, lesson, held) : null;
}
