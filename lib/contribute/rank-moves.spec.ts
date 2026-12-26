import { describe, expect, it } from 'vitest';

import { rankMoveRowsOf, rankMovesApiPath } from './rank-moves';
import { firstItem, movedItem } from '@/lib/contribute/__fixtures__/rank-moves';

describe('rankMoveRowsOf', () => {
  it("words a move up and a first place, in the answer's order, each with its pull request's page as it came", () => {
    expect(rankMoveRowsOf([movedItem, firstItem])).toEqual([
      {
        repo: 'acme/reports',
        number: 418,
        href: '/contribute/pr/acme/reports/418',
        mergedAt: '2026-12-26T09:30:00.000Z',
        merged: 'merged 26 Dec',
        move: 'up 16,340 places',
      },
      {
        repo: 'driftwood-js/driftwood',
        number: 1419,
        href: '/contribute/pr/driftwood-js/driftwood/1419',
        mergedAt: '2026-10-26T14:45:00.000Z',
        merged: 'merged 26 Oct',
        move: 'now at place 120,400',
      },
    ]);
  });

  it('says "1 place" for one', () => {
    expect(rankMoveRowsOf([{ ...movedItem, places: 1 }])[0].move).toBe('up 1 place');
  });

  it('has no row for a move of no places, or a result it does not know', () => {
    const unknown = { ...movedItem, result: 'DROPPED' as (typeof movedItem)['result'] };
    expect(rankMoveRowsOf([{ ...movedItem, places: 0 }, { ...firstItem, place: 0 }, unknown])).toEqual([]);
    expect(rankMoveRowsOf([])).toEqual([]);
  });
});

it("asks at the profile's own address", () => {
  expect(rankMovesApiPath('octocat')).toBe('/api/profile/octocat/rank-moves');
});
