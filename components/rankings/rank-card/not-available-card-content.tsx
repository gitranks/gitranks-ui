import type { FC } from 'react';

import type { RankCardProps } from './rank-card.types';
import { RankCardItem, RankCardPosition, RankCardTotalProfilesRanked, RankCardTotalValue } from './rank-card-item';
import { NOT_AVAILABLE } from '@/lib/app-consts';
import { rankInfo } from '@/lib/rankings/rank-info';

// always 3 rows
export const NotAvailableCardContent: FC<RankCardProps> = ({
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
  const hasRank = rankToDisplay <= rankedCount && rankToDisplay > 0;

  return (
    <>
      <RankCardItem>{NOT_AVAILABLE}</RankCardItem>
      {hasRank && <RankCardPosition rank={rankToDisplay} rankedCount={rankedCount} rankingLink={rankingLink} />}
      {!hasRank && <RankCardTotalProfilesRanked rankedCount={rankedCount} rankingLink={rankingLink} />}
      <RankCardTotalValue score={score} starsNotCounted={starsNotCounted} login={login} rankType={rankType} />
    </>
  );
};
