import { afterEach, describe, expect, it, vi } from 'vitest';

import { rankMoveRowsOf, rankMovesApiPath } from './rank-moves';
import { firstItem, movedItem } from '@/lib/contribute/__fixtures__/rank-moves';

const now = new Date('2026-12-31T23:59:59.000Z');

afterEach(() => vi.unstubAllEnvs());

describe('rankMoveRowsOf', () => {
  it("words a move up and a first place, in the answer's order, each with its pull request's page", () => {
    expect(rankMoveRowsOf([movedItem, firstItem], now)).toEqual([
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
    expect(rankMoveRowsOf([{ ...movedItem, places: 1 }], now)[0].move).toBe('up 1 place');
  });

  it('names the year of a merge that is not of this one, both in UTC', () => {
    // Behind UTC, where the first hours of a year are still the last one's.
    vi.stubEnv('TZ', 'America/New_York');
    expect(new Date('2026-01-01T00:00:00.000Z').getFullYear()).toBe(2025);
    const mergedOf = (mergedAt: string, at: Date) => rankMoveRowsOf([{ ...movedItem, mergedAt }], at)[0].merged;
    expect(mergedOf('2025-12-26T09:30:00.000Z', now)).toBe('merged 26 Dec 2025');
    expect(mergedOf('2026-01-01T00:00:00.000Z', now)).toBe('merged 1 Jan');
    expect(mergedOf('2026-12-31T23:59:59.000Z', new Date('2027-01-01T00:00:00.000Z'))).toBe('merged 31 Dec 2026');
  });

  it('has no row for a move of no places, or a result it does not know', () => {
    const unknown = { ...movedItem, result: 'DROPPED' as (typeof movedItem)['result'] };
    expect(rankMoveRowsOf([{ ...movedItem, places: 0 }, { ...firstItem, place: 0 }, unknown], now)).toEqual([]);
    expect(rankMoveRowsOf([], now)).toEqual([]);
  });
});

it("asks at the profile's own address", () => {
  expect(rankMovesApiPath('octocat')).toBe('/api/profile/octocat/rank-moves');
});
