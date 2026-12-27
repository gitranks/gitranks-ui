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
  facts: { sayToAgent: 'resolve my pull requests', conflict: false },
  ...over,
});
const answer = (items: Items, opened: [string, 'AGENT' | 'SUBMIT' | null][] = []): OwnOpenedPullRequestsQuery => ({
  contributeContributions: { items: opened.map(([attemptId, openedBy]) => ({ attemptId, openedBy })) },
  contributeNeedsYou: { items },
});

describe("the pull requests a person's own agent opened", () => {
  it('knows them by who opened them, and by the sentence to say; the rest are left as they are', () => {
    const opened = ownOpenedOf(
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
      ['A_2', { needs: 'A reviewer asked for changes', say: 'resolve my pull requests' }],
    ]);
  });

  it('says a conflict, how many more things wait, and a kind it has no line for', () => {
    const facts = { sayToAgent: 'resolve my pull requests', conflict: true };
    const opened = ownOpenedOf(
      answer([item('A_1', 'OTHER', { facts }), item('A_2', 'CHECK', { more: 2 }), item('A_3', 'PUSHED')]),
    );
    expect([...opened.values()].map(({ needs }) => needs)).toEqual([
      'It conflicts with the project’s main code',
      'A check fails, and 2 more',
      'Something on GitHub waits for you',
    ]);
  });

  it('keeps what one half of the read says when the other was not answered', () => {
    expect(ownOpenedOf({ contributeContributions: null, contributeNeedsYou: null }).size).toBe(0);
    expect(ownOpenedOf({ ...answer([item('A_1', 'COMMENT')]), contributeContributions: null }).size).toBe(1);
    expect(ownOpenedOf(null).size).toBe(0);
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
