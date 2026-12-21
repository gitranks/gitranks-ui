import { describe, expect, it } from 'vitest';

import { graphs, northwindSeniorPlan } from './__fixtures__/plans';
import type { InterviewPlanPageFieldsFragment } from './graphql/public.generated';
import { interviewPlanPageOf } from './plan-page';

type Answer = InterviewPlanPageFieldsFragment;
type Item = Answer['rounds'][number]['items'][number];

/** An item as the API answers it: the fields of the other kind are null. */
const lessons: Item = { ...graphs, project: null, steps: null };
const project: Item = {
  type: 'project',
  key: 'project/mcp-server',
  project: { slug: 'mcp-server', name: 'MCP server' },
  steps: 16,
  course: null,
  group: null,
  lessons: null,
  first: null,
};
const planWith = (items: Item[]): Answer => ({
  ...northwindSeniorPlan,
  rounds: [{ ...northwindSeniorPlan.rounds[0], items }],
});
const itemsOf = (...items: Item[]) => interviewPlanPageOf(planWith(items)).rounds[0].items;

describe('a plan as the site reads it', () => {
  it("keeps the plan and its rounds, and gives each item its own kind's fields alone", () => {
    const { rounds, ...plan } = interviewPlanPageOf(planWith([lessons, project]));
    const { rounds: answered, ...answer } = planWith([]);
    expect(plan).toEqual(answer);
    expect(rounds).toEqual([
      {
        ...answered[0],
        items: [
          graphs,
          { type: 'project', key: project.key, project: { slug: 'mcp-server', name: 'MCP server' }, steps: 16 },
        ],
      },
    ]);
  });

  it('keeps an item of no lessons or no steps', () => {
    expect(itemsOf({ ...lessons, lessons: 0 }, { ...project, steps: 0 })).toHaveLength(2);
  });

  it.each([
    ['lessons with no course', { ...lessons, course: null }],
    ['lessons with no group', { ...lessons, group: null }],
    ['lessons with no number', { ...lessons, lessons: null }],
    ['lessons with no first lesson', { ...lessons, first: null }],
    ['a project with no name', { ...project, project: null }],
    ['a project with no number of steps', { ...project, steps: null }],
  ])('leaves out %s, and keeps the others', (_name, broken) => {
    expect(itemsOf(broken, lessons)).toEqual([graphs]);
  });
});
