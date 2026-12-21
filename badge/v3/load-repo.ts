import { parse } from 'graphql';
import { cacheLife, cacheTag } from 'next/cache';

import { toRepoCardFacts } from './card-facts';
import type { RepoFacts } from './facts';
import { keepFor, numberRecord, toPulse, toRankGoal, toWalls } from './load-parts';
import type { RepoUnsungHeroFacts } from './unsung-hero-badge';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import { UNSUNG_HERO_CACHE_TAG } from '@/lib/unsung-hero/unsung-hero';
import { BadgeRepoCardDocument, BadgeRepoDocument, type BadgeRepoQuery } from '@/types/generated/graphql';
import type DocumentNode from '@/types/typed-document-node';
import { getRepoCacheTag } from '@/utils/repo-paths';

type RepoData = BadgeRepoQuery;

export function toRepoFacts({ repo, repoRankTiers, repoLanguages }: RepoData): RepoFacts | null {
  if (!repo) return null;
  const rank = repo.rank;
  const language = rank?.language ?? repo.language ?? null;
  const levels: Record<number, number> = {};
  for (const { tier } of repoRankTiers?.tiers ?? []) {
    levels[tier] = (levels[tier] ?? 0) + 1;
  }

  return {
    kind: 'repo',
    githubId: repo.githubId,
    nameWithOwner: repo.nameWithOwner,
    language: repo.language ?? null,
    stars: repo.stars,
    gainedThisMonth: repo.gainedThisMonth ?? null,
    monthStarts: numberRecord(repo.monthStarts),
    history: repo.history
      ? {
          points: repo.history.points.map(({ date, stars }) => ({ date: String(date), stars })),
          current: { date: String(repo.history.current.date), stars: repo.history.current.stars },
          complete: repo.history.complete,
        }
      : null,
    rank: rank
      ? {
          s: rank.s ?? null,
          sM: rank.sM ?? null,
          l: rank.l ?? null,
          lM: rank.lM ?? null,
          language: rank.language ?? null,
          tier: rank.tier ? { tier: rank.tier.tier, level: rank.tier.level } : null,
        }
      : null,
    totals: {
      repos: repoRankTiers?.repos ?? null,
      languageRepos: language ? (repoLanguages.find((entry) => entry.language === language)?.repos ?? null) : null,
    },
    tierLevels: levels,
    starsBest: repo.starsBest
      ? {
          total: repo.starsBest.total,
          counts: repo.starsBest.counts.map(({ tier, count }) => ({ tier, count })),
          top: repo.starsBest.top.map(({ login, avatarUrl, tier, level }) => ({
            login: login ?? null,
            avatarUrl: avatarUrl ?? null,
            tier,
            level,
          })),
        }
      : null,
    siblings: repo.siblings
      ? repo.siblings.map(({ share, repo: sibling }) => ({ nameWithOwner: sibling.nameWithOwner, share }))
      : null,
    builtBy: repo.builtBy ? repo.builtBy.counts.map(({ tier, count }) => ({ tier, count })) : null,
    pulse: toPulse(repo.pulse),
    pulseSeries: repo.pulseSeries
      ? {
          months: repo.pulseSeries.months,
          activeLinked: repo.pulseSeries.activeLinked,
          activeAnonymous: repo.pulseSeries.activeAnonymous,
          newContributors: repo.pulseSeries.newContributors ?? [],
        }
      : null,
    rankGoal: toRankGoal(repo.rankGoal),
    contributorsWall: toWalls(repo),
  };
}

type BadgeRepoUnsungHeroQuery = { repo?: { unsungHero?: { week: string; startsAt: string } | null } | null };

/**
 * The repository's latest week as Unsung hero, for its badge. Written out here rather than in a `.gql` file: the field
 * is newer than the generated schema, and asked on its own so its failure loses only that badge. The API answers
 * `null` for a repository that never was a hero.
 */
const BadgeRepoUnsungHeroDocument = parse(`
  query BadgeRepoUnsungHero($owner: String!, $name: String!) {
    repo(owner: $owner, name: $name) {
      unsungHero {
        week
        startsAt
      }
    }
  }
`) as DocumentNode<BadgeRepoUnsungHeroQuery, { owner: string; name: string }>;

/** The week from the API's answer; `null` without one, or with a start that is not a date. */
export function toRepoUnsungHero(data: BadgeRepoUnsungHeroQuery | null | undefined): RepoUnsungHeroFacts | null {
  const hero = data?.repo?.unsungHero;
  if (!hero?.week || Number.isNaN(new Date(hero.startsAt).getTime())) return null;
  return { week: hero.week, startsAt: hero.startsAt };
}

/**
 * The repository's latest week as Unsung hero; `null` when it never was one, or when the week could not be read (then
 * kept for minutes only). Read apart from its other badge data: the heroes' tag expires on any change of a hero's week.
 */
async function readRepoUnsungHero(owner: string, name: string): Promise<RepoUnsungHeroFacts | null> {
  'use cache';
  cacheTag(getRepoCacheTag(owner, name), UNSUNG_HERO_CACHE_TAG);
  try {
    const hero = toRepoUnsungHero(
      await graphqlDirect(BadgeRepoUnsungHeroDocument, { owner, name }, { source: 'badge' }),
    );
    cacheLife('hours');
    return hero;
  } catch (error) {
    console.error('Error reading the Unsung hero week of a badge:', error);
    cacheLife('minutes');
    return null;
  }
}

/** A repository's badge data without its Unsung hero week (see `keepFor`); `null` when the repository is unknown. */
async function readBadgeRepo(owner: string, name: string): Promise<RepoFacts | null> {
  'use cache';
  cacheTag(getRepoCacheTag(owner, name));
  const facts = toRepoFacts(await graphqlDirect(BadgeRepoDocument, { owner, name }, { source: 'badge' }));
  keepFor(facts);
  return facts;
}

/** A repository's badge data, with its Unsung hero week when it was one; `null` when the repository is unknown. */
export async function loadBadgeRepo(owner: string, name: string): Promise<RepoFacts | null> {
  const [facts, hero] = await Promise.all([readBadgeRepo(owner, name), readRepoUnsungHero(owner, name)]);
  return facts && hero ? { ...facts, unsungHero: hero } : facts;
}

/** A repository's Badges card data (see `keepFor`); `null` when the repository is unknown. */
export async function loadBadgeRepoCard(owner: string, name: string): Promise<RepoFacts | null> {
  'use cache';
  cacheTag(getRepoCacheTag(owner, name));
  const facts = toRepoCardFacts(await graphqlDirect(BadgeRepoCardDocument, { owner, name }, { source: 'badge' }));
  keepFor(facts);
  return facts;
}
