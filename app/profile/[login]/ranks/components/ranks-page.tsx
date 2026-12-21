import { notFound } from 'next/navigation';
import type { FC } from 'react';

import { LayoutLeftColumn } from '../../components/layout-left-column';
import { ProfileRankingSwitcher } from '../../components/profile-ranking-switcher';
import NotFound from '../../not-found';
import { buildProfileTabSEO } from '../../seo';
import { ProfileRankCharts } from './profile-rank-charts';
import { RankBreakdownTooltip } from './rank-breakdown-tooltip';
import { JsonLd } from '@/components/infra/json-ld';
import { RankCard } from '@/components/rankings/rank-card/rank-card';
import { ProfileCardsGrid } from '@/components/shared/profile-card';
import { RANK_DESCRIPTIONS } from '@/lib/app-consts';
import type { ShareCard } from '@/lib/profile-share/share-card';
import { calculateTiers } from '@/lib/rankings/calculate-tiers/calculate-tiers';
import { getTypeByRankProp } from '@/lib/rankings/get-rank-prop-by-ranking-type';
import { UserRankProp } from '@/lib/rankings/ranking.types';
import type { RankTier } from '@/types/generated/graphql';
import type { PageProfileRanksQuery } from '@/types/generated/operations';
import { shortenCountryName } from '@/utils/country-name-shortener';

type OverviewPageProps = {
  user: PageProfileRanksQuery['user'];
  isGlobalContext?: boolean;
  /** The profile's share picture, for the page's JSON-LD image; null shows the avatar. */
  shareCard: ShareCard | null;
};

export const RanksPage: FC<OverviewPageProps> = ({ user, shareCard, isGlobalContext }) => {
  if (!user) {
    notFound();
  }

  if (user.fetchingStatus === 'FETCHING' && !user.avatarUrl) {
    // user is being fetched for the first time
    return <NotFound fetchingStatus={user.fetchingStatus} fetchingUpdatedAt={user.fetchingUpdatedAt} />;
  }

  const { rankGlobal, rankCountry, tiersGlobal, tiersCountry, login, country } = user;

  const ranks = isGlobalContext ? rankGlobal : rankCountry;
  const tiers = isGlobalContext ? tiersGlobal : tiersCountry;
  const { sTier, cTier, fTier, bestTier } = calculateTiers(ranks, tiers as RankTier);
  const { s, c, f, sM, cM, fM, sProvisional, cProvisional, fProvisional } = ranks ?? {};

  const getRankingName = (rankType: UserRankProp) => {
    const { title } = RANK_DESCRIPTIONS[rankType];

    return `${title}ing${isGlobalContext ? '' : ` in ${shortenCountryName(country)}`}`;
  };

  const getRankingLink = (rankType: UserRankProp) => {
    if (isGlobalContext) {
      return `/by/${getTypeByRankProp(rankType)}/1`;
    } else {
      return `/country/${country}/${getTypeByRankProp(rankType)}/1`;
    }
  };

  return (
    <LayoutLeftColumn user={user}>
      <JsonLd payloads={buildProfileTabSEO('ranks', user, shareCard, isGlobalContext ? 'global' : 'country').jsonLd} />
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold tracking-tight">Ranks</h2>
        <ProfileRankingSwitcher countryName={country} />
      </div>
      <ProfileRankCharts
        rankChartTitle={isGlobalContext ? 'Global Rank' : `Rank in ${shortenCountryName(country)}`}
        sTier={sTier.data}
        cTier={cTier.data}
        fTier={fTier.data}
        bestTier={bestTier}
      />

      <h2 className="text-xl font-semibold tracking-tight mt-4 flex items-center gap-2">
        Rank breakdown <RankBreakdownTooltip />
      </h2>
      <ProfileCardsGrid>
        <RankCard
          tiers={tiers?.sTiers}
          tierData={sTier}
          rankType={UserRankProp.s}
          rank={s}
          rankM={sM}
          rankProvisional={sProvisional}
          score={user.s}
          starsNotCounted={user.starsNotCounted}
          login={login}
          rankingName={getRankingName(UserRankProp.s)}
          rankingLink={getRankingLink(UserRankProp.s)}
        />
        <RankCard
          tiers={tiers?.cTiers}
          tierData={cTier}
          rankType={UserRankProp.c}
          rank={c}
          rankM={cM}
          rankProvisional={cProvisional}
          score={user.c}
          login={login}
          rankingName={getRankingName(UserRankProp.c)}
          rankingLink={getRankingLink(UserRankProp.c)}
        />
        <RankCard
          tiers={tiers?.fTiers}
          tierData={fTier}
          rankType={UserRankProp.f}
          rank={f}
          rankM={fM}
          rankProvisional={fProvisional}
          score={user.f}
          login={login}
          rankingName={getRankingName(UserRankProp.f)}
          rankingLink={getRankingLink(UserRankProp.f)}
        />
      </ProfileCardsGrid>
    </LayoutLeftColumn>
  );
};
