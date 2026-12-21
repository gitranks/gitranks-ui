import { cacheTag } from 'next/cache';

import { toUserCardFacts } from './card-facts';
import type { TierTable, UserFacts, UserRanks, UserTierLists } from './facts';
import { keepFor, scoreRecord, toRankGoal, toWalls } from './load-parts';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import { profileCacheTag } from '@/lib/profile/profile-refresh';
import { BadgeUserCardDocument, BadgeUserDocument, type BadgeUserQuery } from '@/types/generated/operations';

const NO_RANKS: UserRanks = {
  s: null,
  c: null,
  f: null,
  sM: null,
  cM: null,
  fM: null,
  sProvisional: null,
  cProvisional: null,
  fProvisional: null,
};

/** A developer's ranks in one list as the facts hold them: every rank, null where it is not read. */
export function toRanks(ranks: Partial<Record<keyof UserRanks, number | null>> | null | undefined): UserRanks | null {
  if (!ranks) return null;
  return Object.fromEntries(
    Object.keys(NO_RANKS).map((key) => [key, ranks[key as keyof UserRanks] ?? null]),
  ) as UserRanks;
}

type TierLists = NonNullable<NonNullable<BadgeUserQuery['user']>['tiersGlobal']>;

const toTable = (tiers: TierLists['sTiers']): TierTable =>
  tiers.map(({ tier, level, minRank, maxRank, minValue }) => ({ tier, level, minRank, maxRank, minValue }));

/** A list's sizes and tier tables as the facts hold them. */
export function toTierLists(lists: TierLists | null | undefined): UserTierLists | null {
  if (!lists) return null;
  return {
    users: { s: lists.sUsers, c: lists.cUsers, f: lists.fUsers },
    tiers: { s: toTable(lists.sTiers), c: toTable(lists.cTiers), f: toTable(lists.fTiers) },
  };
}

export function toUserFacts({ user }: BadgeUserQuery): UserFacts | null {
  if (!user) return null;
  return {
    kind: 'user',
    login: user.login,
    avatarUrl: user.avatarUrl ?? null,
    country: user.country ?? null,
    s: user.s ?? null,
    c: user.c ?? null,
    f: user.f ?? null,
    snapshots: scoreRecord(user.snapshots),
    rankGlobal: toRanks(user.rankGlobal),
    rankCountry: toRanks(user.rankCountry),
    rankSnapshots: scoreRecord(user.rankGlobal?.snapshots),
    tiersGlobal: toTierLists(user.tiersGlobal),
    tiersCountry: toTierLists(user.tiersCountry),
    languages: (user.sLangs ?? []).map(({ name, rankGlobal, tiersGlobal }) => ({
      name,
      rank: rankGlobal?.s ?? null,
      rankM: rankGlobal?.sM ?? null,
      total: tiersGlobal?.sUsers ?? null,
    })),
    rankGoal: {
      s: toRankGoal(user.goalStars),
      c: toRankGoal(user.goalContributions),
      f: toRankGoal(user.goalFollowers),
    },
    // A developer's wall has no `newest` order.
    contributorsWall: toWalls({ wallPopular: user.wallPopular, wallContributions: user.wallContributions }),
    wallRepos: user.wallPopular?.repos ?? null,
  };
}

/** A developer's badge data (see `keepFor`); `null` when the profile is unknown. */
export async function loadBadgeUser(login: string): Promise<UserFacts | null> {
  'use cache';
  cacheTag(profileCacheTag(login));
  const facts = toUserFacts(await graphqlDirect(BadgeUserDocument, { login }, { source: 'badge' }));
  keepFor(facts);
  return facts;
}

/** A developer's Badges card data (see `card-facts.ts` and `keepFor`); `null` when the profile is unknown. */
export async function loadBadgeUserCard(login: string): Promise<UserFacts | null> {
  'use cache';
  cacheTag(profileCacheTag(login));
  const facts = toUserCardFacts(await graphqlDirect(BadgeUserCardDocument, { login }, { source: 'badge' }));
  keepFor(facts);
  return facts;
}
