import type { Tier } from '@/types/generated/graphql';

/** The tier whose rank range holds `position`, from the cut-offs of one ranking. */
export const tierAt = (tiers: readonly Tier[] | null | undefined, position?: number | null): Tier | null => {
  if (!tiers?.length || !position) {
    return null;
  }

  return tiers.find((t) => position >= t.minRank && position <= t.maxRank) ?? null;
};
