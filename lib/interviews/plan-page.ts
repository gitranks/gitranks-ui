import type { InterviewPlanPageFieldsFragment } from './graphql/public.generated';

/*
 * A plan's page as the site reads it. The API answers an item as one object with the fields of both its kinds; here it
 * is one of two, so a page that knows the kind has every field of it.
 */

type PlanAnswer = InterviewPlanPageFieldsFragment;
type RoundAnswer = PlanAnswer['rounds'][number];
type ItemAnswer = RoundAnswer['items'][number];
type Named = NonNullable<ItemAnswer['course']>;

/**
 * One thing a round offers: a Learn group, with its number of live lessons and its first lesson's slug (null when not
 * known: then nothing links to it), or a Build project, with its number of steps. A number not known is 0, which no
 * line says.
 */
export type InterviewItem =
  | { type: 'lessons'; key: string; course: Named; group: Named; lessons: number; first: string | null }
  | { type: 'project'; key: string; project: Named; steps: number };

/** One round of a plan, in order. */
export type InterviewRound = Omit<RoundAnswer, 'items'> & { items: InterviewItem[] };

/** A plan's page. */
export type InterviewPlanPage = Omit<PlanAnswer, '__typename' | 'rounds'> & { rounds: InterviewRound[] };

/** An item as one of its two kinds; null when what it is came without a name, since nothing could be drawn of it. */
function itemOf({ type, key, course, group, lessons, first, project, steps }: ItemAnswer): InterviewItem | null {
  if (type === 'lessons') {
    return course && group ? { type, key, course, group, lessons: lessons ?? 0, first: first ?? null } : null;
  }
  return type === 'project' && project ? { type, key, project, steps: steps ?? 0 } : null;
}

/** The API's plan with each item as one of its kinds; an item with no name is left out. */
export const interviewPlanPageOf = (plan: PlanAnswer): InterviewPlanPage => ({
  ...plan,
  rounds: plan.rounds.map((round) => ({
    ...round,
    items: round.items.flatMap((item) => itemOf(item) ?? []),
  })),
});
