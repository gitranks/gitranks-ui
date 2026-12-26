import type { DeltaSentimentType } from '../badge.types';
import { monthRankOf, rankInfo } from '@/lib/rankings/rank-info';
import { RankingType, UserRankProp } from '@/lib/rankings/ranking.types';
import type { GlobalRankByLoginQuery } from '@/types/generated/operations';

type RankByTypeResult = {
  rank?: number;
  /** The monthly change; missing when there is no place from the start of the month to count from. */
  delta?: number;
  sentiment?: DeltaSentimentType;
  value?: number | null;
};

const PROP_BY_TYPE: Record<RankingType, UserRankProp> = {
  [RankingType.Star]: UserRankProp.s,
  [RankingType.Contribution]: UserRankProp.c,
  [RankingType.Follower]: UserRankProp.f,
};

export const getRankByRankingType = (
  data: GlobalRankByLoginQuery['globalRankByLogin'],
  rankingType: RankingType,
): RankByTypeResult => {
  if (!data) {
    return {};
  }

  const prop = PROP_BY_TYPE[rankingType];
  const rank = rankInfo(data, prop)?.rank ?? 0;
  const monthlyRank = monthRankOf(data, prop);
  const value = data.user?.[prop];
  const delta = monthlyRank && rank ? monthlyRank - rank : undefined;

  return { rank, value, delta, sentiment: delta && delta > 0 ? 'positive' : 'negative' };
};
