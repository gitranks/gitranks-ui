import type { FC } from 'react';

import { LangListWithSources } from '../lang-list-with-sources';
import { RankedShare } from './ranked-share';
import ChartStarsSnapshot from '@/components/chart-stars-snapshot/chart-stars-snapshot';
import { ProfileCard, ProfileCardHeader } from '@/components/shared/profile-card';
import { StarTotalCount } from '@/components/star-count/star-count';
import type { StarsNotCountedTotal } from '@/lib/stars-check';
import type { PageProfileOverviewQuery } from '@/types/generated/operations';

type OwnProjectsCardProps = {
  login: string;
  totalRankedUsers: number;
  userRank?: number | null;
  repoCount: number;
  repoStars: number;
  /** The stars of the developer's repositories that don't count, struck through before the total. */
  starsNotCounted?: StarsNotCountedTotal | null;
  languages: NonNullable<PageProfileOverviewQuery['user']>['cLangs'];
  snapshots: NonNullable<PageProfileOverviewQuery['user']>['snapshots'];
  /** Never read from GitHub: no repositories yet, which does not mean it has none. */
  notRead?: boolean;
};

export const OwnProjectsCard: FC<OwnProjectsCardProps> = ({
  login,
  repoCount,
  repoStars,
  starsNotCounted,
  languages,
  snapshots,
  totalRankedUsers,
  userRank,
  notRead,
}) => {
  const getCardContent = () => {
    if (!repoCount) {
      return (
        <p className="text-sm text-muted-foreground">
          {notRead ? 'Repositories appear once this profile is read from GitHub.' : 'No public repositories.'}
        </p>
      );
    }

    return (
      <div className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <StarTotalCount
            stars={repoStars}
            notCounted={starsNotCounted}
            format="compact"
            numberClassName="font-mono tabular-nums"
            className="text-3xl font-semibold tracking-tight"
            struckClassName="text-lg"
            gapClassName="gap-x-2"
          />
          <span className="text-sm text-muted-foreground">
            {repoStars === 1 ? 'star' : 'stars'} across {repoCount.toLocaleString('en-US')} public{' '}
            {repoCount === 1 ? 'repository' : 'repositories'}
          </span>
        </div>
        <RankedShare rank={userRank} total={totalRankedUsers} />
        {!!languages?.length && (
          <div className="flex flex-wrap gap-x-2 gap-y-1 text-sm leading-tight">
            <span className="text-muted-foreground">Languages:</span>
            <LangListWithSources languages={languages} login={login} />
          </div>
        )}
      </div>
    );
  };

  return (
    <ProfileCard className="gap-3">
      <ProfileCardHeader>Own projects</ProfileCardHeader>
      {getCardContent()}
      <ChartStarsSnapshot snapshots={snapshots} metric="s" className="mt-auto" />
    </ProfileCard>
  );
};
