import { describe, expect, it } from 'vitest';

import { getRankByRankingType } from './get-rank-by-ranking-type';
import { RankingType } from '@/lib/rankings/ranking.types';

const RANKINGS = [
  [RankingType.Star, 's'],
  [RankingType.Contribution, 'c'],
  [RankingType.Follower, 'f'],
] as const;

describe('getRankByRankingType', () => {
  it.each(RANKINGS)('gives the provisional rank first by %s, with its monthly change', (type, prop) => {
    const data = { githubId: '1', [prop]: 40, [`${prop}M`]: 50, [`${prop}Provisional`]: 35, user: { [prop]: 900 } };

    expect(getRankByRankingType(data as never, type)).toEqual({
      rank: 35,
      value: 900,
      delta: 15,
      sentiment: 'positive',
    });
  });

  it.each(RANKINGS)("gives the last run's rank by %s when the provisional one is no place", (type, prop) => {
    const data = { githubId: '1', [prop]: 40, [`${prop}Provisional`]: -1 };

    expect(getRankByRankingType(data, type)).toMatchObject({ rank: 40, delta: undefined });
  });

  it('tells a change of zero from no change to tell', () => {
    expect(getRankByRankingType({ githubId: '1', s: 40, sM: 40 }, RankingType.Star).delta).toBe(0);
    expect(getRankByRankingType({ githubId: '1', sM: 40, sProvisional: 35 }, RankingType.Star).delta).toBeUndefined();
  });
});
