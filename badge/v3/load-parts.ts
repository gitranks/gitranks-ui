import { cacheLife } from 'next/cache';

import type { ContributorsWall, ContributorsWalls, EntityFacts, PulseFacts, RankGoal, UserFacts } from './facts';
import { readsSoon } from './pending';
import { RankGoalScope, RankGoalUnit } from '@/types/generated/graphql';
import type { BadgeRankGoalFragment, BadgeWallFragment } from '@/types/generated/operations';

type Json = Record<string, unknown> | null | undefined;

const asNumber = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? value : null);

/** A JSON object of month keys to numbers. */
export function numberRecord(json: unknown): Record<string, number> | null {
  if (!json || typeof json !== 'object') return null;
  const entries = Object.entries(json as Record<string, unknown>)
    .map(([key, value]) => [key, asNumber(value)] as const)
    .filter((entry): entry is readonly [string, number] => entry[1] !== null);
  return Object.fromEntries(entries);
}

/** A JSON object of month keys to `{ s, c, f }`. */
export function scoreRecord(json: unknown): UserFacts['snapshots'] {
  if (!json || typeof json !== 'object') return null;
  return Object.fromEntries(
    Object.entries(json as Record<string, Json>).map(([key, value]) => [
      key,
      { s: asNumber(value?.s), c: asNumber(value?.c), f: asNumber(value?.f) },
    ]),
  );
}

const GOAL_SCOPES: Record<RankGoalScope, RankGoal['scope']> = {
  [RankGoalScope.Global]: 'global',
  [RankGoalScope.Language]: 'language',
  [RankGoalScope.Country]: 'country',
};

const GOAL_UNITS: Record<RankGoalUnit, RankGoal['unit']> = {
  [RankGoalUnit.Stars]: 'stars',
  [RankGoalUnit.ContributionStars]: 'contributionStars',
  [RankGoalUnit.Followers]: 'followers',
};

export function toRankGoal(goal: BadgeRankGoalFragment | null | undefined): RankGoal | null {
  if (!goal) return null;
  return {
    targetRank: goal.targetRank,
    scope: GOAL_SCOPES[goal.scope],
    language: goal.language ?? null,
    country: goal.country ?? null,
    needed: goal.needed,
    unit: GOAL_UNITS[goal.unit],
  };
}

const toWall = (wall: BadgeWallFragment | null | undefined): ContributorsWall | null =>
  wall
    ? {
        total: wall.total,
        entries: wall.entries.map(({ login, avatarUrl, tier, level }) => ({
          login,
          avatarUrl: avatarUrl || null,
          tier: tier ?? null,
          level: level ?? null,
        })),
      }
    : null;

type WallFields = {
  wallPopular?: BadgeWallFragment | null;
  wallContributions?: BadgeWallFragment | null;
  wallNewest?: BadgeWallFragment | null;
};

/** The walls an entity has, by order. */
export function toWalls({ wallPopular, wallContributions, wallNewest }: WallFields): ContributorsWalls {
  return { popular: toWall(wallPopular), contributions: toWall(wallContributions), newest: toWall(wallNewest) };
}

type PulseData = {
  lastMonth: string;
  last12: { activeContributors: number; newContributors: number };
  countryCount: number;
  contributors60: number;
};

export const toPulse = (pulse: PulseData | null | undefined): PulseFacts | null =>
  pulse
    ? {
        lastMonth: pulse.lastMonth,
        active12: pulse.last12.activeContributors,
        new12: pulse.last12.newContributors,
        countryCount: pulse.countryCount,
        contributors60: pulse.contributors60,
      }
    : null;

/**
 * How long badge data is kept: an hour, or minutes where the data will change soon with nothing to expire its tag
 * (see `readsSoon`). A visitor's refresh of the entity expires its tag, the one its pages use, at once.
 */
export function keepFor(facts: EntityFacts | null): void {
  if (facts && readsSoon(facts)) {
    cacheLife('minutes');
  } else {
    cacheLife('hours');
  }
}
