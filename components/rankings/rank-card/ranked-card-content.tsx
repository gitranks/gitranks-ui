import { TrendingDown, TrendingUp, Trophy } from 'lucide-react';
import type { FC } from 'react';

import type { RankCardProps } from './rank-card.types';
import { RankCardItem, RankCardPosition, RankCardTotalValue } from './rank-card-item';
import { RankDelta } from '@/components/rankings/rank-delta';
import { getPercentileRank } from '@/lib/rankings/get-percentile-rank';

export const RankedCardContent: FC<RankCardProps> = ({
  tierData,
  rankType,
  rank,
  rankProvisional,
  rankM,
  score,
  starsNotCounted,
  login,
  rankingLink,
}) => {
  const { rankedCount } = tierData;
  const rankToDisplay = (rankProvisional && rankProvisional > 0 ? rankProvisional : rank) || 0;
  const rankPercentile = getPercentileRank(rankToDisplay, rankedCount);

  return (
    <>
      <RankCardPosition rank={rankToDisplay} rankedCount={rankedCount} rankingLink={rankingLink} />
      {!!rankPercentile && <RankCardItem Icon={Trophy}>Top {rankPercentile}% of all ranked profiles</RankCardItem>}
      {rankToDisplay !== rankM && (
        <RankCardItem Icon={rankToDisplay > (rankM || 0) ? TrendingDown : TrendingUp}>
          <span>
            This month change: <RankDelta current={rankToDisplay} previous={rankM} className="text-base" />
          </span>
        </RankCardItem>
      )}
      <RankCardTotalValue score={score} starsNotCounted={starsNotCounted} login={login} rankType={rankType} />
    </>
  );
};
