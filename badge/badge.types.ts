import type { ThemeType } from './theme.types';
import type { ProfileTierType } from '@/lib/rankings/calculate-tiers/calculate-tiers.types';
import type { RankingType } from '@/lib/rankings/ranking.types';
import type { Tier } from '@/types/generated/graphql';

/**
 * @deprecated This enum will be removed in a future version
 */
export enum BadgeTemplateType {
  Small = 'small',
  Medium = 'medium',
}

/**
 * @deprecated This type will be removed in a future version
 */
export type DeltaSentimentType = 'positive' | 'negative';

/**
 * @deprecated This type will be removed in a future version
 */
export type BadgeServiceProps = {
  theme: ThemeType;
  login: string;
  rankingType: RankingType;
};

export type BadgeFetchedData = {
  position: number;
  score: number;
  positionM?: number | null;
  scoreM?: number;
  tiers?: Tier[];
  tierData?: ProfileTierType;
  country?: string | null;
};
