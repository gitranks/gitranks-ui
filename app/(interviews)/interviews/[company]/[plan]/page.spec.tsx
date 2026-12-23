import { isValidElement, type ReactElement } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { loadInterviewPlan, loadInterviewPlanAddress, notFound, permanentRedirect, redirect } = vi.hoisted(() => ({
  loadInterviewPlan: vi.fn(),
  loadInterviewPlanAddress: vi.fn(),
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
  permanentRedirect: vi.fn((path: string) => {
    throw new Error(`NEXT_PERMANENT_REDIRECT ${path}`);
  }),
  redirect: vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT ${path}`);
  }),
}));
vi.mock('server-only', () => ({}));
vi.mock('next/navigation', () => ({ notFound, permanentRedirect, redirect }));
vi.mock('@/lib/interviews/plan.data', () => ({ loadInterviewPlan }));
vi.mock('@/lib/interviews/plan-address.data', () => ({ loadInterviewPlanAddress }));
vi.mock('@/components/interviews/plan/plan-live', () => ({ PlanLive: () => null }));
vi.mock('@/components/interviews/plan/plan-gone', () => ({ PlanGone: () => null }));
vi.mock('@/components/interviews/next/next-live', () => ({ NextLive: () => null }));

const { default: InterviewPlanPage } = await import('./page');
const { default: InterviewNextPage } = await import('@/app/(interviews-player)/interviews/[company]/[plan]/next/page');
const { loadInterviewPlanShare } = await import('@/lib/interviews/share.data');
const { PlanLive } = await import('@/components/interviews/plan/plan-live');
const { PlanGone } = await import('@/components/interviews/plan/plan-gone');
const { northwindSeniorPlan } = await import('@/lib/interviews/__fixtures__/plans');

const NEW_PATH = '/interviews/northwind/senior-software-engineer';
const props = (plan: string) => ({ params: Promise.resolve({ company: 'northwind', plan }) }) as never;

beforeEach(() => {
  loadInterviewPlan.mockReset();
  loadInterviewPlanAddress.mockReset();
});

describe("a plan's page", () => {
  it('draws the cached plan, asking nothing about its address', async () => {
    loadInterviewPlan.mockResolvedValue(northwindSeniorPlan);
    const page = (await InterviewPlanPage(props('senior-software-engineer'))) as ReactElement;
    expect(isValidElement(page)).toBe(true);
    // The page's structured data, then the page.
    const [data, live] = (page.props as { children: ReactElement[] }).children;
    expect((data.props as { payloads: { '@type': string }[] }).payloads.map((one) => one['@type'])).toEqual([
      'BreadcrumbList',
      'Article',
      'ItemList',
    ]);
    expect(live.type).toBe(PlanLive);
    expect(live.props).toEqual({ plan: northwindSeniorPlan });
    expect(loadInterviewPlanAddress).not.toHaveBeenCalled();
  });

  it('sends the old address of a moved plan to the new one for good, its picture, copy and next screen too', async () => {
    loadInterviewPlan.mockResolvedValue(null);
    loadInterviewPlanAddress.mockResolvedValue({ state: 'moved', to: NEW_PATH });
    await expect(InterviewPlanPage(props('l5-software-engineer'))).rejects.toThrow(
      `NEXT_PERMANENT_REDIRECT ${NEW_PATH}`,
    );
    expect(loadInterviewPlanAddress).toHaveBeenCalledWith('northwind', 'l5-software-engineer');
    await expect(InterviewNextPage(props('l5-software-engineer'))).rejects.toThrow(`NEXT_REDIRECT ${NEW_PATH}`);
    expect(await loadInterviewPlanShare('northwind', 'l5-software-engineer')).toEqual({
      kind: 'moved',
      path: NEW_PATH,
    });
  });

  it('says a plan removed is gone, and answers the not-found page for any other address', async () => {
    loadInterviewPlan.mockResolvedValue(null);
    loadInterviewPlanAddress.mockResolvedValueOnce({ state: 'gone', to: null });
    expect(((await InterviewPlanPage(props('old'))) as ReactElement).type).toBe(PlanGone);
    loadInterviewPlanAddress.mockResolvedValueOnce({ state: 'missing', to: null });
    await expect(InterviewPlanPage(props('nope'))).rejects.toThrow('NEXT_NOT_FOUND');
  });
});
