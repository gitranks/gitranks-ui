import type { FC, ReactNode } from 'react';

import type { ProfileTierType } from '@/lib/rankings/calculate-tiers/calculate-tiers.types';
import type { Ranks } from '@/lib/rankings/rank-info';
import type { UserRankProp } from '@/lib/rankings/ranking.types';
import type { StarsNotCountedTotal } from '@/lib/stars-check';
import type { Tier, UserLanguage } from '@/types/generated/graphql';

export type RankCardProps = {
  tiers?: Tier[];
  tierData: ProfileTierType;
  rankType: UserRankProp;
  /** The profile's ranks in the card's list, null where it has none; required, so a card cannot forget them. */
  ranks: Ranks;
  score?: number | null;
  /** The stars ranking's total: the stars that don't count, struck through before it. */
  starsNotCounted?: StarsNotCountedTotal | null;
  login: string;
  rankingName: string;
  rankingLink: string;
};

export type LanguageRankCardProps = {
  language: UserLanguage;
  country?: string | null;
  isGlobalContext?: boolean;
};

export type RankCardItemProps = {
  Icon?: FC<{ size: number; className?: string }>;
  children: ReactNode;
  className?: string;
};

export type RankCardPositionProps = {
  rank?: number | null;
  rankedCount?: number;
  rankingLink: string;
};

export type RankCardTotalProfilesRankedProps = { rankedCount?: number; rankingLink: string };

export type RankCardTotalValueProps = {
  score?: number | null;
  /** For the stars total: the stars that don't count, struck through before it. */
  starsNotCounted?: StarsNotCountedTotal | null;
  rankType: UserRankProp;
  login: string;
  showLink?: boolean;
};

export type NextTierThresholdProps = {
  tiers?: Tier[];
  tierData: ProfileTierType;
  rankType: UserRankProp;
  score?: number | null;
};
