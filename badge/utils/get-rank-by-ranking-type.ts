import type { DeltaSentimentType } from '../badge.types';
import { rankInfo } from '@/lib/rankings/rank-info';
import { RankingType, UserRankProp } from '@/lib/rankings/ranking.types';
import type { GlobalRankByLoginQuery } from '@/types/generated/operations';

type RankByTypeResult = { rank?: number; delta?: number; sentiment?: DeltaSentimentType; value?: number | null };

export const getRankByRankingType = (
  data: GlobalRankByLoginQuery['globalRankByLogin'],
  rankingType: RankingType,
): RankByTypeResult => {
  let rank: number | undefined;
  let monthlyRank: number | undefined | null;
  let value: number | undefined | null;

  if (!data) {
    return {};
  }

  switch (rankingType) {
    case RankingType.Star:
      rank = rankInfo(data, UserRankProp.s)?.rank ?? 0;
      monthlyRank = data.sM;
      value = data.user?.s;
      break;
    case RankingType.Contribution:
      rank = rankInfo(data, UserRankProp.c)?.rank ?? 0;
      monthlyRank = data.cM;
      value = data.user?.c;
      break;
    case RankingType.Follower:
      rank = rankInfo(data, UserRankProp.f)?.rank ?? 0;
      monthlyRank = data.fM;
      value = data.user?.f;
      break;
  }

  const delta = monthlyRank && rank ? monthlyRank - rank : 0;

  return { rank, value, delta, sentiment: delta > 0 ? 'positive' : 'negative' };
};
