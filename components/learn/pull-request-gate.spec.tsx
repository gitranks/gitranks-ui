import type { ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';

const learnData = vi.hoisted(() => ({ loadAttemptLesson: vi.fn() }));
vi.mock('@/lib/learn/learn.data', () => learnData);
vi.mock('@/components/learn/walkthrough/walkthrough-take-down', () => ({ WalkthroughTakeDown: () => null }));

const { walkthroughTakeDownOf } = await import('./pull-request-gate');

describe("Learn's part of the pull request's page", () => {
  it('offers to take down a walkthrough that is public or paused', async () => {
    for (const visibility of ['PUBLIC', 'HELD']) {
      learnData.loadAttemptLesson.mockResolvedValue({ head: { slug: 'retry-list-1x' }, visibility });
      const button = (await walkthroughTakeDownOf('A_1')) as ReactElement<{ slug: string }> | null;
      expect(button?.props.slug).toBe('retry-list-1x');
    }
    expect(learnData.loadAttemptLesson).toHaveBeenLastCalledWith('A_1');
  });

  it('offers nothing for one already down, one with no page, and a fix with none', async () => {
    for (const lesson of [
      { head: { slug: 'retry-list-1x' }, visibility: 'REMOVED' },
      { head: null, visibility: 'PUBLIC' },
      null,
    ]) {
      learnData.loadAttemptLesson.mockResolvedValue(lesson);
      expect(await walkthroughTakeDownOf('A_1')).toBeNull();
    }
  });
});
