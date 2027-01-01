import { describe, expect, it } from 'vitest';

import { maybeOwnOpened, ownOpenedOf, ownOpenedStateOf, withOwnOpened } from './own-opened';
import { groupsOf, primaryRowOf, rowWordsOf } from './pull-request-list';
import { PR_NOW, prList, prRow } from '@/lib/workspace/__fixtures__/pull-request';
import type { OwnOpenedPullRequestsQuery } from '@/lib/workspace/graphql/pull-request.generated';
import type { ContributeNeedsYouKind } from '@/types/generated/graphql';

type Items = NonNullable<OwnOpenedPullRequestsQuery['contributeNeedsYou']>['items'];
const item = (attemptId: string, kind: ContributeNeedsYouKind, over: Partial<Items[number]> = {}): Items[number] => ({
  attemptId,
  kind,
  more: 0,
  since: '2026-10-22T10:00:00.000Z',
  facts: { sayToAgent: 'resolve my pull requests', conflict: false },
  ...over,
});
const answer = (items: Items, opened: [string, 'AGENT' | 'SUBMIT' | null][] = []): OwnOpenedPullRequestsQuery => ({
  contributeContributions: { items: opened.map(([attemptId, openedBy]) => ({ attemptId, openedBy })) },
  contributeNeedsYou: { complete: true, items },
});

describe("the pull requests a person's own agent opened", () => {
  it('knows them by who opened them, and by the sentence to say; the rest are left as they are', () => {
    const { opened } = ownOpenedOf(
      answer(
        [item('A_2', 'CHANGES'), item('A_3', 'CHECK', { facts: { sayToAgent: null, conflict: false } })],
        [
          ['A_1', 'AGENT'],
          ['A_2', 'AGENT'],
          ['A_3', 'SUBMIT'],
          ['A_4', null],
        ],
      ),
    );
    expect([...opened]).toEqual([
      ['A_1', { needs: null, say: null }],
      [
        'A_2',
        { needs: 'A reviewer asked for changes', say: 'resolve my pull requests', since: '2026-10-22T10:00:00.000Z' },
      ],
    ]);
  });

  it('says a conflict, how many more things wait, and a kind it has no line for', () => {
    const facts = { sayToAgent: 'resolve my pull requests', conflict: true };
    const { opened } = ownOpenedOf(
      answer([item('A_1', 'OTHER', { facts }), item('A_2', 'CHECK', { more: 2 }), item('A_3', 'PUSHED')]),
    );
    expect([...opened.values()].map(({ needs }) => needs)).toEqual([
      'It conflicts with the project’s main code',
      'A check fails, and 2 more',
      'Something on GitHub waits for you',
    ]);
  });

  it('keeps what one half of the read says when the other was not answered', () => {
    const both = answer([item('A_1', 'COMMENT')], [['A_2', 'AGENT']]);
    expect(ownOpenedOf({ ...both, contributeContributions: null })).toMatchObject({ complete: true });
    expect([...ownOpenedOf({ ...both, contributeContributions: null }).opened.keys()]).toEqual(['A_1']);
    expect(ownOpenedOf({ ...both, contributeNeedsYou: null })).toMatchObject({ complete: false });
    expect([...ownOpenedOf({ ...both, contributeNeedsYou: null }).opened.keys()]).toEqual(['A_2']);
    expect(ownOpenedOf({ ...both, contributeNeedsYou: { complete: false, items: [] } }).complete).toBe(false);
    expect(ownOpenedOf(null)).toEqual({ opened: new Map(), complete: false });
  });

  it('words a marked row with what it needs and no button, and gives the filled button to the next row', () => {
    const list = withOwnOpened(
      prList({
        rows: [
          prRow('ROUND_WAITING', { attemptId: 'A_1' }),
          prRow('ROUND_WAITING', { attemptId: 'A_2' }),
          prRow('OPEN', { attemptId: 'A_3' }),
        ],
      }),
      ownOpenedOf(answer([item('A_1', 'CHANGES')], [['A_3', 'AGENT']])),
    );
    expect(rowWordsOf(list.rows[0], PR_NOW)).toMatchObject({
      line: 'A reviewer asked for changes',
      button: null,
      say: 'Say to your agent: resolve my pull requests',
    });
    expect(rowWordsOf(list.rows[2], PR_NOW)).toMatchObject({
      line: 'Pull request open · waiting for a maintainer',
      button: null,
      say: null,
    });
    expect(rowWordsOf(list.rows[1], PR_NOW)).toMatchObject({ button: 'See what was asked', say: null });
    expect(primaryRowOf(groupsOf(list.rows))).toBe('A_2');
  });

  it('brings one in progress to "Needs you" for a need the list does not know, such as a conflict', () => {
    const facts = { sayToAgent: 'resolve my pull requests', conflict: true };
    const list = withOwnOpened(
      prList({ rows: [prRow('OPEN', { attemptId: 'A_1' }), prRow('MERGED', { attemptId: 'A_2' })] }),
      ownOpenedOf(answer([item('A_1', 'OTHER', { facts }), item('A_2', 'CHECK')])),
    );
    // Since the conflict, not since it opened: one that waited longer stays first.
    const since = '2026-10-22T10:00:00.000Z';
    expect(list.rows[0]).toMatchObject({ group: 'NEEDS_YOU', mark: 'NEEDS_YOU', since });
    expect(rowWordsOf(list.rows[0], PR_NOW).line).toBe('It conflicts with the project’s main code');
    // One that has ended needs nothing.
    expect(list.rows[1].group).toBe('ENDED');
    expect(rowWordsOf(list.rows[1], PR_NOW)).toMatchObject({ button: null, say: null });
    expect(rowWordsOf(list.rows[1], PR_NOW).line).toMatch(/^Merged /);
  });

  it('leaves a row that needs the person as the list says while what it needs was not read', () => {
    const list = withOwnOpened(
      prList({ rows: [prRow('ROUND_WAITING', { attemptId: 'A_1' })] }),
      ownOpenedOf({ ...answer([], [['A_1', 'AGENT']]), contributeNeedsYou: null }),
    );
    expect(list.rows[0].ownOpened).toBeUndefined();
    expect(rowWordsOf(list.rows[0], PR_NOW).button).toBe('See what was asked');
    // One in progress says that it is open, and not that only a maintainer is waited for.
    const [open] = withOwnOpened(
      prList({ rows: [prRow('OPEN', { attemptId: 'A_1' })] }),
      ownOpenedOf({ ...answer([], [['A_1', 'AGENT']]), contributeNeedsYou: null }),
    ).rows;
    expect(rowWordsOf(open, PR_NOW)).toMatchObject({ line: 'Pull request open', button: null });
  });

  it('asks only for rows that may be one: a pull request, not made by the hosted agent', () => {
    expect(maybeOwnOpened({ number: 7, costUsd: null })).toBe(true);
    expect(maybeOwnOpened({ number: null, costUsd: null })).toBe(false);
    expect(maybeOwnOpened({ number: 7, costUsd: 1.2 })).toBe(false);
  });

  it('says where one stands when nothing waits', () => {
    const at = '2026-10-20T10:00:00.000Z';
    const base = { mergedAt: null, closedAt: null };
    expect(ownOpenedStateOf({ ...base, state: 'OPEN' }, PR_NOW)).toBe('Pull request open · waiting for a maintainer');
    expect(ownOpenedStateOf({ ...base, state: 'MERGED', mergedAt: at }, PR_NOW)).toMatch(/^Merged on /);
    expect(ownOpenedStateOf({ ...base, state: 'CLOSED', closedAt: at }, PR_NOW)).toMatch(/^Closed without merging on /);
  });
});
