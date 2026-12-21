import { UserRankProp } from '@/lib/rankings/ranking.types';

export const GITHUB_TOTAL_USERS = 100_000_000;

export const RANK_NAME = {
  [UserRankProp.s]: 'Stars Rank',
  [UserRankProp.c]: 'Contributor Rank',
  [UserRankProp.f]: 'Followers Rank',
  u: 'Users Rank',
  o: 'Organizations Rank',
};

/** A profile enters a ranking (and gets a badge for it) from this score up. */
export const MIN_RANK_SCORE = 5;
