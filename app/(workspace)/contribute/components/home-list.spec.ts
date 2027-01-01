import { beforeEach, describe, expect, it, vi } from 'vitest';

const prData = vi.hoisted(() => ({
  loadPullRequestListWithMerged: vi.fn(),
  loadBlockedWalkthroughs: vi.fn(),
  loadOwnOpened: vi.fn(),
  markOwnOpened: vi.fn(),
}));
vi.mock('server-only', () => ({}));
vi.mock('@/lib/workspace/pull-request/pull-request.data', () => prData);

const { loadHomeList } = await import('./home-list');
const { prList, prRow } = await import('@/lib/workspace/__fixtures__/pull-request');

const listOf = (...rows: ReturnType<typeof prRow>[]) => ({ ...prList({ rows }), merged: null });

beforeEach(() => {
  for (const mock of Object.values(prData)) mock.mockReset();
  prData.markOwnOpened.mockImplementation(async (list: unknown) => list);
  prData.loadBlockedWalkthroughs.mockResolvedValue(null);
});

describe("Contribute home's list of pull requests", () => {
  it("asks what the person's own agent opened for one in progress too: a conflict is known only there", async () => {
    const list = listOf(prRow('OPEN', { attemptId: 'A_1', number: 7, costUsd: null }));
    prData.loadPullRequestListWithMerged.mockResolvedValue(list);
    prData.markOwnOpened.mockImplementation(async (read: typeof list) => ({
      ...read,
      rows: read.rows.map((row) => ({ ...row, group: 'NEEDS_YOU' })),
    }));
    expect((await loadHomeList())?.rows[0].group).toBe('NEEDS_YOU');
    expect(prData.loadBlockedWalkthroughs).not.toHaveBeenCalled();
  });

  it('asks nothing more for hosted fixes and ended ones, and for a walkthrough only when it waits', async () => {
    const ended = prRow('MERGED', { attemptId: 'A_2', number: 8, costUsd: null });
    prData.loadPullRequestListWithMerged.mockResolvedValue(listOf(ended));
    await loadHomeList();
    expect(prData.markOwnOpened).not.toHaveBeenCalled();
    prData.loadPullRequestListWithMerged.mockResolvedValue(
      listOf(ended, prRow('WALKTHROUGH', { attemptId: 'A_3', number: null })),
    );
    prData.loadBlockedWalkthroughs.mockResolvedValue(new Map([['A_3', { reason: null }]]));
    expect((await loadHomeList())?.rows[1].walkthroughBlocked).toEqual({ reason: null });
  });

  it('is not read when the list is not', async () => {
    prData.loadPullRequestListWithMerged.mockResolvedValue(undefined);
    await expect(loadHomeList()).resolves.toBeUndefined();
  });
});
