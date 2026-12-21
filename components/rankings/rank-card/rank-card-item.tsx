import { Medal, Star, UserRound, UsersRound } from 'lucide-react';
import type { FC } from 'react';

import type {
  RankCardItemProps,
  RankCardPositionProps,
  RankCardTotalProfilesRankedProps,
  RankCardTotalValueProps,
} from './rank-card.types';
import { Link } from '@/components/shared/link/link';
import { StarTotalCount } from '@/components/shared/star-count';
import { RANK_DESCRIPTIONS } from '@/lib/app-consts';
import { UserRankProp } from '@/lib/rankings/ranking.types';
import { cn } from '@/lib/utils';
import { formatNumberShort } from '@/utils/format-number-short';

export const RankCardItem: FC<RankCardItemProps> = ({ Icon, children, className }) => {
  return (
    <div className={cn('flex flex-row items-center gap-2 text-sm', className)}>
      {!!Icon && <Icon size={16} className="shrink-0 text-muted-foreground" />}
      {children}
    </div>
  );
};

export const RankCardPosition: FC<RankCardPositionProps> = ({ rank, rankedCount, rankingLink }) => {
  return (
    <RankCardItem Icon={Medal}>
      Position: <span className="font-mono font-semibold tabular-nums">#{rank?.toLocaleString('en-US')}</span>{' '}
      {rankedCount && (
        <span className="text-muted-foreground text-xs">
          /{' '}
          <Link href={rankingLink} title="View Ranking">
            {formatNumberShort(rankedCount)}
          </Link>
        </span>
      )}
    </RankCardItem>
  );
};

export const RankCardTotalProfilesRanked: FC<RankCardTotalProfilesRankedProps> = ({ rankedCount, rankingLink }) => {
  return (
    <RankCardItem Icon={UserRound}>
      Profiles ranked:{' '}
      <Link href={rankingLink} title="View Ranking">
        {rankedCount?.toLocaleString('en-US')}
      </Link>
    </RankCardItem>
  );
};

export const RankCardTotalValue: FC<RankCardTotalValueProps> = ({
  score,
  starsNotCounted,
  rankType,
  login,
  showLink = true,
}) => {
  let linkText: string | undefined;
  if (rankType === UserRankProp.s) {
    linkText = 'repositories';
  } else if (rankType === UserRankProp.c) {
    linkText = 'contributions';
  }

  const { entityName } = RANK_DESCRIPTIONS[rankType];

  return (
    <RankCardItem Icon={rankType === 'f' ? UsersRound : Star}>
      Total {entityName}s:{' '}
      <StarTotalCount stars={score || 0} notCounted={rankType === UserRankProp.s ? starsNotCounted : null} />{' '}
      {showLink && linkText && !!score && (
        <Link href={`/profile/${login}/repositories`} className="text-sm">
          {linkText}
        </Link>
      )}
    </RankCardItem>
  );
};
