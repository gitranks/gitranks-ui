import type { UserRankProp } from './ranking.types';

/** A profile's stored ranks in one list, worldwide or in its country. */
export type Ranks = Partial<Record<UserRankProp | `${UserRankProp}Provisional`, number | null>> | null;

export type RankInfo = {
  /** The place to show. */
  rank: number;
  /** The place is a provisional one. */
  provisional: boolean;
  /** The last ranking run gave the profile a place, whichever of the two is shown. */
  ranked: boolean;
};

const isPlace = (place: number | null | undefined): place is number => !!place && place > 0;

/**
 * The place the site shows for a profile: the provisional one while there is one, as the profile's score changed since
 * the last ranking run; else the place that run gave.
 */
export const rankInfo = (ranks: Ranks | undefined, prop: UserRankProp): RankInfo | undefined => {
  const place = ranks?.[prop];
  const provisional = ranks?.[`${prop}Provisional`];
  const ranked = isPlace(place);

  if (isPlace(provisional)) {
    return { rank: provisional, provisional: true, ranked };
  }

  return ranked ? { rank: place, provisional: false, ranked } : undefined;
};
