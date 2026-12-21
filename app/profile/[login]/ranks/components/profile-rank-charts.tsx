import type { FC } from 'react';

import { GlobalRankTooltip, PersonaTooltip } from '../../components/tooltips';
import { ProfileChartCard, ProfileChartDataSlot, ProfileChartSlot } from './profile-chart-card';
import { PersonaChart } from '@/components/persona-chart/persona-chart';
import { RankChart } from '@/components/rank-chart/rank-chart';
import { ProfileCardsGrid } from '@/components/shared/profile-card';
import { tierTextClass } from '@/components/tier-chip/tier-chip';
import { TierIcon } from '@/components/tier-icon/tier-icon';
import { TIER_NAMES } from '@/lib/app-consts';
import { getPersonaType } from '@/lib/profile/get-persona-type';
import type { BestTierResult } from '@/lib/rankings/calculate-tiers/calculate-tiers.types';
import type { Tier } from '@/types/generated/graphql';

type ProfileChartsProps = {
  rankChartTitle: string;
  sTier?: Tier;
  cTier?: Tier;
  fTier?: Tier;
  bestTier?: BestTierResult | null;
};

export const ProfileRankCharts: FC<ProfileChartsProps> = ({ rankChartTitle, sTier, cTier, fTier, bestTier }) => {
  if (!bestTier?.data?.tier) {
    return null;
  }

  return (
    <ProfileCardsGrid>
      <ProfileChartCard>
        <ProfileChartSlot>
          <RankChart progress={bestTier.data}>
            <TierIcon tier={bestTier.data.tier} className={`size-12 ${tierTextClass(bestTier.data.tier)}`} />
          </RankChart>
        </ProfileChartSlot>
        <ProfileChartDataSlot
          tooltip={<GlobalRankTooltip />}
          title={rankChartTitle}
          value={`${TIER_NAMES[bestTier.data.tier - 1]} ${bestTier.data.level}`}
          valueClassName={tierTextClass(bestTier.data.tier)}
        />
      </ProfileChartCard>
      <ProfileChartCard>
        <ProfileChartSlot>
          <PersonaChart sTier={sTier} cTier={cTier} fTier={fTier} />
        </ProfileChartSlot>
        <ProfileChartDataSlot tooltip={<PersonaTooltip />} title="Persona" value={getPersonaType(bestTier.source)} />
      </ProfileChartCard>
    </ProfileCardsGrid>
  );
};
