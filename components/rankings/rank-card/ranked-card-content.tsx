import { TrendingDown, TrendingUp, Trophy } from 'lucide-react';
import type { FC } from 'react';

import type { RankCardProps } from './rank-card.types';
import { RankCardItem, RankCardPosition, RankCardTotalValue } from './rank-card-item';
import { RankDelta } from '@/components/rankings/rank-delta';
import { getPercentileRank } from '@/lib/rankings/get-percentile-rank';
import { monthRankOf, rankInfo } from '@/lib/rankings/rank-info';

export const RankedCardContent: FC<RankCardProps> = ({
  tierData,
  rankType,
  ranks,
  score,
  starsNotCounted,
  login,
  rankingLink,
}) => {
  const { rankedCount } = tierData;
  const rankToDisplay = rankInfo(ranks, rankType)?.rank ?? 0;
  const monthRank = monthRankOf(ranks, rankType);
  const rankPercentile = getPercentileRank(rankToDisplay, rankedCount);

  return (
    <>
      <RankCardPosition rank={rankToDisplay} rankedCount={rankedCount} rankingLink={rankingLink} />
      {!!rankPercentile && <RankCardItem Icon={Trophy}>Top {rankPercentile}% of all ranked profiles</RankCardItem>}
      {!!monthRank && rankToDisplay !== monthRank && (
        <RankCardItem Icon={rankToDisplay > monthRank ? TrendingDown : TrendingUp}>
          <span>
            This month change: <RankDelta current={rankToDisplay} previous={monthRank} className="text-base" />
          </span>
        </RankCardItem>
      )}
      <RankCardTotalValue score={score} starsNotCounted={starsNotCounted} login={login} rankType={rankType} />
    </>
  );
};
