import { beforeEach, describe, expect, it, vi } from 'vitest';

import { seniorInProgress } from './__fixtures__/mine';
import { northwindSeniorPlan } from './__fixtures__/plans';

const { loadInterviewPlan, loadInterviewPlanMine, loadInterviewPlanAddress, graphqlDirect } = vi.hoisted(() => ({
  loadInterviewPlan: vi.fn(),
  loadInterviewPlanMine: vi.fn(),
  loadInterviewPlanAddress: vi.fn(),
  graphqlDirect: vi.fn(),
}));
vi.mock('server-only', () => ({}));
vi.mock('./plan.data', () => ({ loadInterviewPlan }));
vi.mock('./plan-mine.data', () => ({ loadInterviewPlanMine }));
vi.mock('./plan-address.data', () => ({ loadInterviewPlanAddress }));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect }));

const { loadLessonInPlan } = await import('./lesson-in-plan.data');

const LESSON = { slug: 'what-a-graph-is', course: 'algorithms', group: 'graphs' };
const NOW = { company: 'northwind', plan: northwindSeniorPlan.slug };
const OLD = { company: 'northwind', plan: 'l5-software-engineer' };

beforeEach(() => {
  vi.resetAllMocks();
  graphqlDirect.mockResolvedValue({ learnLessonMine: { held: true }, learnCourseMine: { started: false } });
  // The person's side answers under either address; the public page only under the one the plan has now.
  loadInterviewPlan.mockImplementation(async (_company: string, plan: string) =>
    plan === NOW.plan ? northwindSeniorPlan : null,
  );
  loadInterviewPlanMine.mockResolvedValue(seniorInProgress);
});

describe('a lesson opened from a plan', () => {
  it('is inside the plan at its address, without asking where the address stands', async () => {
    expect(await loadLessonInPlan('octocat', NOW, LESSON)).toMatchObject({ plan: { slug: NOW.plan }, held: true });
    expect(loadInterviewPlanAddress).not.toHaveBeenCalled();
  });

  it('is inside the plan it is now, from a link kept from before the plan moved', async () => {
    loadInterviewPlanAddress.mockResolvedValue({ state: 'moved', to: `/interviews/northwind/${NOW.plan}` });
    expect(await loadLessonInPlan('octocat', OLD, LESSON)).toEqual(await loadLessonInPlan('octocat', NOW, LESSON));
    expect(loadInterviewPlanAddress).toHaveBeenCalledWith(OLD.company, OLD.plan);
    expect(loadInterviewPlanMine).toHaveBeenCalledWith('octocat', NOW.company, NOW.plan);
  });

  it('is the plain lesson for a plan removed or unknown', async () => {
    for (const state of ['gone', 'missing']) {
      loadInterviewPlanAddress.mockResolvedValueOnce({ state, to: null });
      expect(await loadLessonInPlan('octocat', OLD, LESSON)).toBeNull();
    }
  });
});
