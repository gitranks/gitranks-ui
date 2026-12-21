import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createLiveFeed, FILL_READS_MAX, LIVE_EXIT_AFTER_MS, LIVE_LEAVE_MS, type LiveFeedOptions } from './live-issues';
import { issue } from '@/lib/workspace/__fixtures__/contribute-overview';
import type { ContributeIssue, ContributeIssuePage } from '@/lib/workspace/contribute.types';
import type { ContributeActionResult } from '@/lib/workspace/errors';
import type { ContributeIssueStatusFieldsFragment } from '@/lib/workspace/graphql/issues.generated';
import { skipOutcomeOf } from '@/lib/workspace/issue/issue-row';

type StatusRead = ContributeActionResult<ContributeIssueStatusFieldsFragment[] | null>;

const ISSUES: ContributeIssue[] = [1, 2, 3, 4].map((n) => issue({ issueId: `I_${n}`, number: n, rank: n }));
const taken = (issueId: string): ContributeIssueStatusFieldsFragment => ({ issueId, status: 'TAKEN', attemptId: null });
const yours = (issueId: string, attemptId: string): ContributeIssueStatusFieldsFragment => ({
  issueId,
  status: 'CLAIMED_BY_YOU',
  attemptId,
});

const feedOf = (patch: Partial<LiveFeedOptions> = {}) =>
  createLiveFeed({
    items: ISSUES,
    total: 42,
    next: null,
    limit: 20,
    readStatus: vi.fn(async (): Promise<StatusRead> => ({ ok: true, data: [] })),
    ...patch,
  });

const ids = (feed: ReturnType<typeof createLiveFeed>) => feed.getSnapshot().rows.map(({ issue }) => issue.issueId);
const rowOf = (feed: ReturnType<typeof createLiveFeed>, id: string) =>
  feed.getSnapshot().rows.find(({ issue }) => issue.issueId === id);

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('a live list of issues', () => {
  it('marks a taken issue at once, folds it away after the moment, then drops it and counts it out', async () => {
    const feed = feedOf();
    const listener = vi.fn();
    feed.subscribe(listener);

    feed.apply([taken('I_2'), { issueId: 'I_1', status: 'AVAILABLE', attemptId: null }]);
    expect(rowOf(feed, 'I_2')).toMatchObject({ status: 'TAKEN', leaving: false });
    expect(rowOf(feed, 'I_1')?.status).toBe('AVAILABLE');
    expect(feed.getSnapshot().total).toBe(42);

    await vi.advanceTimersByTimeAsync(LIVE_EXIT_AFTER_MS - 1);
    expect(rowOf(feed, 'I_2')?.leaving).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(rowOf(feed, 'I_2')?.leaving).toBe(true);
    expect(ids(feed)).toContain('I_2');

    await vi.advanceTimersByTimeAsync(LIVE_LEAVE_MS);
    expect(ids(feed)).toEqual(['I_1', 'I_3', 'I_4']);
    expect(feed.getSnapshot().total).toBe(41);
    expect(listener).toHaveBeenCalled();
  });

  it("keeps an issue the user's own look holds: it is still theirs to start", async () => {
    const feed = feedOf();
    feed.apply([{ issueId: 'I_1', status: 'LOOKING', attemptId: null }]);
    await vi.advanceTimersByTimeAsync(LIVE_EXIT_AFTER_MS + LIVE_LEAVE_MS);
    expect(rowOf(feed, 'I_1')).toMatchObject({ status: 'AVAILABLE', leaving: false });
  });

  it('drops a taken issue with no fold under reduced motion', async () => {
    const feed = feedOf({ reducedMotion: () => true });
    const seen: boolean[] = [];
    feed.subscribe(() => seen.push(!!rowOf(feed, 'I_1')?.leaving));

    feed.apply([taken('I_1')]);
    await vi.advanceTimersByTimeAsync(LIVE_EXIT_AFTER_MS);

    expect(ids(feed)).toEqual(['I_2', 'I_3', 'I_4']);
    expect(seen).not.toContain(true);
  });

  it("keeps the user's attempt on an issue their agent took, and lets it leave the same way", async () => {
    const feed = feedOf();

    feed.apply([yours('I_3', 'A_9')]);
    expect(rowOf(feed, 'I_3')).toMatchObject({ status: 'CLAIMED_BY_YOU', attemptId: 'A_9' });

    await vi.advanceTimersByTimeAsync(LIVE_EXIT_AFTER_MS + LIVE_LEAVE_MS);
    expect(ids(feed)).not.toContain('I_3');
  });

  it('grows in place: more rows shown, read from the next issues when it holds fewer', async () => {
    const readMore = vi.fn(async (_after: string, first: number) => ({
      ok: true as const,
      data: {
        items: ISSUES.slice(0, first).map((each, at) => ({ ...each, issueId: `M_${at}` })),
        next: null,
        total: 42,
        computedAt: null,
      },
    }));
    const feed = feedOf({ limit: 2, next: 'c2', readMore });
    expect(ids(feed)).toHaveLength(2);
    await feed.grow(2);
    expect(ids(feed)).toHaveLength(4);
    expect(readMore).not.toHaveBeenCalled();
    await feed.grow(3);
    expect(readMore).toHaveBeenCalledWith('c2', 3);
    expect(ids(feed)).toHaveLength(7);
  });

  it('keeps a grown list through a read of its first page again, and says when nothing more is left', async () => {
    const more = ISSUES.map((each, at) => ({ ...each, issueId: `M_${at}`, number: 100 + at }));
    const readMore = vi.fn(async () => ({
      ok: true as const,
      data: { items: more, next: 'c3', total: 42, computedAt: null },
    }));
    const feed = feedOf({ limit: 4, next: 'c2', readMore });
    await feed.grow(4);
    expect(ids(feed)).toHaveLength(8);
    readMore.mockClear();
    // The first page read again, as a refresh brings it.
    feed.reset({ items: ISSUES, total: 42, next: 'c2' });
    expect(ids(feed)).toHaveLength(8);
    expect(feed.getSnapshot().next).toBe('c3');
    await vi.advanceTimersByTimeAsync(0);
    expect(readMore).not.toHaveBeenCalled();

    // At the end: nothing more, whatever the total.
    const end = feedOf({ items: ISSUES, limit: 4, next: null, total: 300 });
    expect(end.getSnapshot().more).toBe(false);
    expect(feedOf({ items: ISSUES, limit: 2, next: null }).getSnapshot().more).toBe(true);
  });

  it('leaves masked rows out of the status poll before counting the 50 ids it asks, and asks nothing when only they are left', async () => {
    const masked = Array.from({ length: 50 }, (_, at) => issue({ issueId: `mask:m${at}`, number: 0, rank: at + 1 }));
    const named = [51, 52, 53].map((n) => issue({ issueId: `I_${n}`, number: n, rank: n }));
    const readStatus = vi.fn(async (_ids: string[]): Promise<StatusRead> => ({ ok: true, data: [] }));
    await feedOf({ items: [...masked, ...named], limit: 60, readStatus }).poll();
    expect(readStatus).toHaveBeenCalledTimes(1);
    expect(readStatus.mock.calls[0][0]).toEqual(['I_51', 'I_52', 'I_53']);

    const onlyMasked = vi.fn(async (_ids: string[]): Promise<StatusRead> => ({ ok: true, data: [] }));
    await feedOf({ items: masked, limit: 60, readStatus: onlyMasked }).poll();
    expect(onlyMasked).not.toHaveBeenCalled();
  });

  it('lets a row its Start found gone leave once, its status kept and asked about no more', async () => {
    const readStatus = vi.fn(async (_ids: string[]): Promise<StatusRead> => ({ ok: true, data: [] }));
    const feed = feedOf({ readStatus, limit: 4 });
    feed.fold('I_2');
    feed.fold('I_2');
    expect(rowOf(feed, 'I_2')?.status).toBe('AVAILABLE');
    expect(readStatus).not.toHaveBeenCalled();
    await feed.poll();
    expect(readStatus.mock.calls[0][0]).not.toContain('I_2');
    await vi.advanceTimersByTimeAsync(LIVE_EXIT_AFTER_MS + LIVE_LEAVE_MS);
    expect(ids(feed)).not.toContain('I_2');
    expect(feed.getSnapshot().total).toBe(41);
  });

  it("turns a Skip refused as taken into a taken row, and then the user's own claim if a read says so", async () => {
    const readStatus = vi.fn(async (): Promise<StatusRead> => ({ ok: true, data: [yours('I_1', 'A_1')] }));
    const feed = feedOf({ readStatus });

    feed.markTaken('I_1');
    expect(rowOf(feed, 'I_1')?.status).toBe('TAKEN');
    // Read at once, alone: the regular reads come too late for a row that leaves in 2 s.
    expect(readStatus).toHaveBeenCalledWith(['I_1']);
    await vi.advanceTimersByTimeAsync(0);
    expect(rowOf(feed, 'I_1')).toMatchObject({ status: 'CLAIMED_BY_YOU', attemptId: 'A_1' });

    // One exit, from the first change: the claim does not hold it longer.
    await vi.advanceTimersByTimeAsync(LIVE_EXIT_AFTER_MS + LIVE_LEAVE_MS);
    expect(ids(feed)).not.toContain('I_1');
    expect(feed.getSnapshot().total).toBe(41);
  });

  it('asks about the shown free rows alone, never one skipped here, taken or claimed', async () => {
    const readStatus = vi.fn(async (): Promise<StatusRead> => ({ ok: true, data: [] }));
    const feed = feedOf({ readStatus, limit: 4 });

    feed.forget('I_2');
    feed.apply([yours('I_3', 'A_3'), taken('I_4')]);
    await feed.poll();

    expect(readStatus).toHaveBeenCalledWith(['I_1']);
  });

  it('drops an answer that comes after it stopped: no new timers, no fill for a gone page', async () => {
    let answer: (value: StatusRead) => void = () => undefined;
    const readStatus = vi.fn(() => new Promise<StatusRead>((resolve) => (answer = resolve)));
    const readMore = vi.fn(async () => ({ ok: false as const, error: 'FAILED' as const }));
    const feed = feedOf({ readStatus, readMore, next: 'c2', limit: 4 });

    const read = feed.poll();
    feed.stop();
    answer({ ok: true, data: [taken('I_1')] });
    await read;
    await vi.advanceTimersByTimeAsync(LIVE_EXIT_AFTER_MS * 5);

    expect(rowOf(feed, 'I_1')?.status).toBe('AVAILABLE');
    expect(ids(feed)).toHaveLength(4);
    expect(readMore).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('sends the rows on their way out again when it starts after a stop', async () => {
    const feed = feedOf({ reducedMotion: () => true });

    feed.apply([taken('I_1')]);
    feed.stop();
    await vi.advanceTimersByTimeAsync(LIVE_EXIT_AFTER_MS * 2);
    expect(ids(feed)).toContain('I_1');

    feed.start();
    await vi.advanceTimersByTimeAsync(LIVE_EXIT_AFTER_MS);
    expect(ids(feed)).not.toContain('I_1');
  });

  it('takes in a newer read of the page, keeping what it knows, and lets a dropped taken row finish its way out', async () => {
    const feed = feedOf({ reducedMotion: () => true });

    feed.apply([taken('I_2'), yours('I_3', 'A_3')]);
    // The newer read no longer lists I_2 (its total already counts it out), and still lists I_3.
    feed.reset({ items: [ISSUES[0], ISSUES[2], ISSUES[3], issue({ issueId: 'I_5', rank: 5 })], total: 40, next: null });

    expect(ids(feed)).toEqual(['I_1', 'I_2', 'I_3', 'I_4', 'I_5']);
    expect(rowOf(feed, 'I_2')?.status).toBe('TAKEN');
    expect(rowOf(feed, 'I_3')).toMatchObject({ status: 'CLAIMED_BY_YOU', attemptId: 'A_3' });
    expect(feed.getSnapshot().total).toBe(40);

    await vi.advanceTimersByTimeAsync(LIVE_EXIT_AFTER_MS);
    expect(ids(feed)).toEqual(['I_1', 'I_4', 'I_5']);
    // I_2 was counted out by the newer read already; I_3 was still counted in it.
    expect(feed.getSnapshot().total).toBe(39);
  });

  it('drops a fill asked for before a newer read of the page', async () => {
    let answer: (value: ContributeActionResult<ContributeIssuePage | null>) => void = () => undefined;
    const readMore = vi.fn(() => new Promise<ContributeActionResult<ContributeIssuePage | null>>((r) => (answer = r)));
    const feed = feedOf({ items: ISSUES.slice(0, 1), limit: 2, next: 'c2', readMore });

    const read = feed.poll();
    feed.reset({ items: ISSUES.slice(0, 2), total: 2, next: null });
    answer({ ok: true, data: { items: [issue({ issueId: 'I_9' })], next: 'c9', total: 9, computedAt: null } });
    await read;
    await vi.advanceTimersByTimeAsync(0);

    expect(ids(feed)).toEqual(['I_1', 'I_2']);
    expect(feed.getSnapshot().next).toBeNull();
  });

  it('fills every slot when two rows leave close together', async () => {
    const pages = [
      { items: [issue({ issueId: 'I_5', rank: 5 })], next: 'c3' },
      { items: [issue({ issueId: 'I_6', rank: 6 })], next: null },
    ];
    const readMore = vi.fn(
      async (): Promise<ContributeActionResult<ContributeIssuePage | null>> => ({
        ok: true,
        data: { ...(pages.shift() ?? { items: [], next: null }), total: 0, computedAt: null },
      }),
    );
    const feed = feedOf({ limit: 4, next: 'c2', readMore, reducedMotion: () => true });

    feed.apply([taken('I_1'), taken('I_2')]);
    await vi.advanceTimersByTimeAsync(LIVE_EXIT_AFTER_MS);

    expect(ids(feed)).toEqual(['I_3', 'I_4', 'I_5', 'I_6']);
    expect(readMore).toHaveBeenCalledTimes(2);
  });

  it('fills a page left short from the next issues, under the cursor, and moves the cursor on', async () => {
    const readMore = vi.fn(
      async (): Promise<ContributeActionResult<ContributeIssuePage | null>> => ({
        ok: true,
        data: {
          items: [ISSUES[0], ISSUES[3]],
          next: 'c3',
          total: 40,
          computedAt: null,
        },
      }),
    );
    const feed = feedOf({ items: ISSUES.slice(0, 3), limit: 3, next: 'c2', readMore, reducedMotion: () => true });

    feed.apply([taken('I_2')]);
    await vi.advanceTimersByTimeAsync(LIVE_EXIT_AFTER_MS);

    expect(readMore).toHaveBeenCalledWith('c2', 1);
    // The one already held is not shown twice; the list is back to its size.
    expect(ids(feed)).toEqual(['I_1', 'I_3', 'I_4']);
    expect(feed.getSnapshot().next).toBe('c3');
    expect(feed.getSnapshot().total).toBe(41);
  });

  it('shows the next pick in place of one that left, when more are held than shown', async () => {
    const feed = feedOf({ limit: 3, reducedMotion: () => true });
    expect(ids(feed)).toEqual(['I_1', 'I_2', 'I_3']);

    feed.apply([taken('I_1')]);
    await vi.advanceTimersByTimeAsync(LIVE_EXIT_AFTER_MS);

    expect(ids(feed)).toEqual(['I_2', 'I_3', 'I_4']);
  });

  it('tries a failed fill again at the next read', async () => {
    const readMore = vi
      .fn<NonNullable<LiveFeedOptions['readMore']>>()
      .mockResolvedValueOnce({ ok: false, error: 'FAILED' })
      .mockResolvedValueOnce({
        ok: true,
        data: { items: [issue({ issueId: 'I_9', rank: 9 })], next: null, total: 1, computedAt: null },
      });
    const feed = feedOf({ items: ISSUES.slice(0, 1), limit: 2, next: 'c2', readMore });

    await feed.poll();
    expect(ids(feed)).toEqual(['I_1']);
    await feed.poll();
    expect(ids(feed)).toEqual(['I_1', 'I_9']);
    expect(feed.getSnapshot().next).toBeNull();
  });

  it('reads past a page that brings nothing new while the feed has more', async () => {
    const pages: ContributeIssuePage[] = [
      { items: [], next: 'c3', total: 40, computedAt: null },
      { items: [issue({ issueId: 'I_9', rank: 9 })], next: null, total: 40, computedAt: null },
    ];
    const readMore = vi.fn(
      async (_after: string): Promise<ContributeActionResult<ContributeIssuePage | null>> => ({
        ok: true,
        data: pages.shift() ?? null,
      }),
    );
    const feed = feedOf({ items: ISSUES.slice(0, 1), limit: 2, next: 'c2', readMore });

    await feed.fill();

    expect(readMore.mock.calls.map(([after]) => after)).toEqual(['c2', 'c3']);
    expect(ids(feed)).toEqual(['I_1', 'I_9']);
    expect(feed.getSnapshot().next).toBeNull();
  });

  it('reads at most a few empty pages a fill, and stops at a cursor that does not move', async () => {
    let cursor = 0;
    const readMore = vi.fn(async (): Promise<ContributeActionResult<ContributeIssuePage | null>> => {
      cursor += 1;
      return {
        ok: true,
        data: { items: [], next: `c${cursor}`, total: 40, computedAt: null },
      };
    });
    const feed = feedOf({ items: ISSUES.slice(0, 1), limit: 2, next: 'c0', readMore });

    await feed.fill();
    expect(readMore).toHaveBeenCalledTimes(FILL_READS_MAX);
    expect(feed.getSnapshot()).toMatchObject({ next: `c${FILL_READS_MAX}` });

    const stuck = vi.fn(
      async (): Promise<ContributeActionResult<ContributeIssuePage | null>> => ({
        ok: true,
        data: { items: [], next: 'c1', total: 40, computedAt: null },
      }),
    );
    await feedOf({ items: ISSUES.slice(0, 1), limit: 2, next: 'c1', readMore: stuck }).fill();
    expect(stuck).toHaveBeenCalledTimes(1);
  });

  it('fills a newer read of the page that came while a fill was under way', async () => {
    let answer: (value: ContributeActionResult<ContributeIssuePage | null>) => void = () => undefined;
    const readMore = vi
      .fn<NonNullable<LiveFeedOptions['readMore']>>()
      .mockImplementationOnce(() => new Promise((r) => (answer = r)))
      .mockResolvedValueOnce({
        ok: true,
        data: { items: [issue({ issueId: 'I_8', rank: 8 })], next: null, total: 3, computedAt: null },
      });
    const feed = feedOf({ items: ISSUES.slice(0, 1), limit: 3, next: 'c2', readMore });

    const first = feed.fill();
    feed.reset({ items: ISSUES.slice(0, 2), total: 3, next: 'c5' });
    answer({ ok: true, data: { items: [issue({ issueId: 'I_9' })], next: 'c9', total: 9, computedAt: null } });
    await first;

    expect(readMore).toHaveBeenLastCalledWith('c5', 1);
    expect(ids(feed)).toEqual(['I_1', 'I_2', 'I_8']);
  });

  it("fills a row that left while a fill's last read was on its way", async () => {
    let answer: (value: ContributeActionResult<ContributeIssuePage | null>) => void = () => undefined;
    const empty = (next: string) => ({ ok: true as const, data: { items: [], next, total: 4, computedAt: null } });
    const readMore = vi.fn<NonNullable<LiveFeedOptions['readMore']>>();
    // The fill's first reads bring nothing new; its last one is on its way when a row leaves.
    for (let read = 1; read < FILL_READS_MAX; read += 1) readMore.mockResolvedValueOnce(empty(`c${read}`));
    readMore.mockImplementationOnce(() => new Promise((r) => (answer = r)));
    readMore.mockResolvedValueOnce({
      ok: true,
      data: { items: [issue({ issueId: 'I_8', rank: 8 })], next: null, total: 4, computedAt: null },
    });
    const feed = feedOf({ items: ISSUES.slice(0, 3), limit: 4, next: 'c0', readMore, reducedMotion: () => true });

    const first = feed.fill();
    await vi.advanceTimersByTimeAsync(0);
    expect(readMore).toHaveBeenCalledTimes(FILL_READS_MAX);
    // The row leaves while that read is on its way: its own fill finds one under way.
    feed.apply([taken('I_1')]);
    await vi.advanceTimersByTimeAsync(LIVE_EXIT_AFTER_MS);
    answer({ ok: true, data: { items: [issue({ issueId: 'I_7', rank: 7 })], next: 'c7', total: 4, computedAt: null } });
    await first;

    // One more fill, after the one that ran out of reads.
    expect(readMore).toHaveBeenCalledTimes(FILL_READS_MAX + 1);
    expect(readMore).toHaveBeenLastCalledWith('c7', 1);
    expect(ids(feed)).toEqual(['I_2', 'I_3', 'I_7', 'I_8']);
  });

  it('moves the focus off a row just before it leaves', async () => {
    const feed = feedOf({ reducedMotion: () => true });
    const before = vi.fn((id: string) => expect(ids(feed)).toContain(id));
    feed.onBeforeRemove(before);

    feed.apply([taken('I_4')]);
    await vi.advanceTimersByTimeAsync(LIVE_EXIT_AFTER_MS);

    expect(before).toHaveBeenCalledWith('I_4');
  });

  it('stops the reads when the API hides them, and keeps on after a failed one', async () => {
    expect(await feedOf({ readStatus: async () => ({ ok: true, data: null }) }).poll()).toBe('stop');
    expect(await feedOf({ readStatus: async () => ({ ok: false, error: 'NOT_AVAILABLE_YET' }) }).poll()).toBe('stop');
    expect(await feedOf({ readStatus: async () => ({ ok: false, error: 'SIGNED_OUT' }) }).poll()).toBe('stop');
    expect(await feedOf({ readStatus: async () => ({ ok: false, error: 'FAILED' }) }).poll()).toBeUndefined();
  });
});

describe('a Skip answered', () => {
  it('turns the card taken, with no error, when the issue was taken meanwhile', () => {
    expect(skipOutcomeOf({ ok: false, error: 'ISSUE_TAKEN' }, false)).toEqual({ kind: 'taken' });
    expect(skipOutcomeOf({ ok: true, data: true }, false)).toEqual({ kind: 'skipped' });
    expect(skipOutcomeOf({ ok: false, error: 'FAILED' }, false)).toEqual({
      kind: 'failed',
      message: 'The issue was not skipped. Try again in a minute.',
    });
    expect(skipOutcomeOf(null, true)).toEqual({
      kind: 'failed',
      message: 'The issue was not skipped. Try again in a minute.',
    });
  });

  it("by the mask id, says the person's own start is on its way when the skip is refused as taken", () => {
    expect(skipOutcomeOf({ ok: false, error: 'ISSUE_TAKEN' }, true)).toEqual({
      kind: 'failed',
      message: 'The issue was not skipped: your start of it is on its way.',
    });
  });
});
