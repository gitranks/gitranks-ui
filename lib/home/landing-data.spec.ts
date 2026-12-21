import { beforeEach, describe, expect, it, vi } from 'vitest';

import { PackageRankingType, PackageRegistry, RankOrder } from '@/types/generated/graphql';
import { GlobalRankingsDocument, RepoRankingsDocument } from '@/types/generated/operations';

const { graphqlDirect, cacheLife, cacheTag, fetchPackageRankings, fetchPackageRankingFacts } = vi.hoisted(() => ({
  graphqlDirect: vi.fn(),
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
  fetchPackageRankings: vi.fn(),
  fetchPackageRankingFacts: vi.fn(),
}));

vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect }));
vi.mock('next/cache', () => ({ cacheLife, cacheTag }));
vi.mock('@/graphql/helpers/fetch-insights-server', () => ({ fetchInsightsServer: vi.fn() }));
vi.mock('@/graphql/helpers/fetch-package-rankings', () => ({ fetchPackageRankings, fetchPackageRankingFacts }));

const {
  LEADERBOARD_ROWS,
  fetchContributeForVisitors,
  fetchFeaturedOrg,
  fetchHomeLearnCourses,
  fetchLandingInsights,
  fetchLandingPackages,
  fetchLeaderboards,
  fetchTopRepos,
} = await import('./landing-data');
const { ContributeOpenDocument } = await import('@/lib/workspace/graphql/setup.generated');
const { LearnCoursesDocument } = await import('@/lib/learn/graphql/course.generated');

describe('fetchTopRepos', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    cacheLife.mockReset();
  });

  it('reads the first page of the repository ranking for an hour', async () => {
    const rows = [{ githubId: 'R_1', s: 1 }];
    graphqlDirect.mockResolvedValueOnce({ repoRankings: rows });

    await expect(fetchTopRepos()).resolves.toBe(rows);
    expect(graphqlDirect).toHaveBeenCalledWith(RepoRankingsDocument, { offset: 0 });
    expect(cacheLife).toHaveBeenCalledTimes(1);
    expect(cacheLife).toHaveBeenCalledWith('hourly');
  });

  it('gives an empty list when there is no answer', async () => {
    graphqlDirect.mockResolvedValueOnce(null);

    await expect(fetchTopRepos()).resolves.toEqual([]);
  });

  it('gives an empty list, kept for minutes, when the read fails', async () => {
    graphqlDirect.mockRejectedValueOnce(new Error('GraphQL error! 502: Bad Gateway'));

    await expect(fetchTopRepos()).resolves.toEqual([]);
    expect(cacheLife).toHaveBeenLastCalledWith('minutes');
  });
});

describe('fetchLeaderboards', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
  });

  it('asks for the rows shown of each leaderboard and keeps no more', async () => {
    const rows = Array.from({ length: LEADERBOARD_ROWS + 2 }, (_, index) => ({ githubId: `U_${index}` }));
    graphqlDirect.mockResolvedValue({ globalRankings: rows });

    const { s, c, f } = await fetchLeaderboards();

    for (const order of [RankOrder.Stars, RankOrder.Contributions, RankOrder.Followers]) {
      expect(graphqlDirect).toHaveBeenCalledWith(GlobalRankingsDocument, { order, offset: 0, limit: LEADERBOARD_ROWS });
    }
    for (const board of [s, c, f]) expect(board).toEqual(rows.slice(0, LEADERBOARD_ROWS));
  });
});

describe('the reads of the posts and of the featured organization', () => {
  it('carry the tags of the pages they repeat, so an expiry reaches the home page too', async () => {
    cacheTag.mockReset();
    await fetchLandingInsights();
    await fetchFeaturedOrg();
    expect(cacheTag.mock.calls).toEqual([['insights'], ['org:vercel']]);
  });
});

describe('fetchContributeForVisitors', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    cacheLife.mockReset();
  });

  it("follows the API's answer of whether Contribute is launched, kept as long as the page's shortest read", async () => {
    graphqlDirect.mockResolvedValueOnce({ contributeOpen: true });
    await expect(fetchContributeForVisitors()).resolves.toBe(true);
    expect(graphqlDirect).toHaveBeenCalledWith(ContributeOpenDocument, undefined, { source: 'ssr' });
    expect(cacheLife).toHaveBeenCalledWith('quarterHour');
    graphqlDirect.mockResolvedValueOnce({ contributeOpen: false });
    await expect(fetchContributeForVisitors()).resolves.toBe(false);
  });

  it('leaves the card out, for minutes, when the read fails', async () => {
    graphqlDirect.mockRejectedValueOnce(new Error('GraphQL error! 502: Bad Gateway'));
    await expect(fetchContributeForVisitors()).resolves.toBe(false);
    expect(cacheLife).toHaveBeenLastCalledWith('minutes');
  });
});

describe('fetchLandingPackages', () => {
  const row = (rank: number) => ({ rank, name: `pkg-${rank}`, value: 100 - rank });
  const page = Array.from({ length: 10 }, (_, index) => row(index + 1));

  beforeEach(() => {
    fetchPackageRankings.mockReset();
    fetchPackageRankingFacts.mockReset();
    cacheLife.mockReset();
  });

  const FACTS = {
    ranked: 110_548,
    dependentsReadAt: '2026-11-16T04:12:00.000Z',
    nextDependentsReadAt: '2026-12-17T04:00:00.000Z',
    downloadsMonth: '2026-11',
    downloadsNextAt: '2027-01-03T07:30:00.000Z',
    ranksAt: '2026-12-03T07:40:00.000Z',
  };

  it("reads the first page of each listed registry's rankings, keeps its top five, with its facts' count and dates", async () => {
    fetchPackageRankings.mockResolvedValue(page);
    fetchPackageRankingFacts.mockResolvedValue(FACTS);

    const got = await fetchLandingPackages();

    expect(fetchPackageRankingFacts).toHaveBeenCalledWith(PackageRegistry.Npm);
    expect(fetchPackageRankingFacts).toHaveBeenCalledWith(PackageRegistry.Go);
    expect(fetchPackageRankings.mock.calls.map(([props]) => props).slice(0, 3)).toEqual([
      { registry: PackageRegistry.Npm, by: PackageRankingType.Downloads, offset: 0 },
      { registry: PackageRegistry.Npm, by: PackageRankingType.DependentsStars, offset: 0 },
      { registry: PackageRegistry.Npm, by: PackageRankingType.Dependents, offset: 0 },
    ]);
    expect(got?.registries.map(({ registry }) => registry)).toEqual([
      'npm',
      'pypi',
      'go',
      'crates',
      'pub',
      'packagist',
      'maven',
      'nuget',
      'rubygems',
    ]);
    const [npm] = got?.registries ?? [];
    expect(npm.boards.map(({ order }) => order)).toEqual(['downloads', 'dependents-stars', 'dependents']);
    expect(npm.boards.every(({ rows }) => rows.length === 5)).toBe(true);
    expect(npm.ranked).toBe(110_548);
    expect(npm.dates).toEqual({
      downloadsMonth: '2026-11',
      downloadsNextAt: '2027-01-03T07:30:00.000Z',
      dependentsReadAt: '2026-11-16T04:12:00.000Z',
      nextDependentsReadAt: '2026-12-17T04:00:00.000Z',
      ranksAt: '2026-12-03T07:40:00.000Z',
    });
    // Go has no downloads: its boards open on dependents' stars.
    expect(got?.registries[2].boards.map(({ order }) => order)).toEqual(['dependents-stars', 'dependents']);
    expect(typeof got?.readAt).toBe('string');
    expect(cacheLife).toHaveBeenCalledWith('hourly');
    expect(cacheLife).not.toHaveBeenCalledWith('minutes');
  });

  it('is kept a few minutes when one facts or ranking read fails, or nothing is shown', async () => {
    fetchPackageRankings.mockResolvedValue(page);
    fetchPackageRankingFacts.mockImplementation(async (registry) =>
      registry === PackageRegistry.Pypi ? undefined : FACTS,
    );
    await expect(fetchLandingPackages()).resolves.not.toBeNull();
    expect(cacheLife).toHaveBeenLastCalledWith('minutes');

    cacheLife.mockReset();
    fetchPackageRankingFacts.mockResolvedValue(FACTS);
    fetchPackageRankings.mockImplementation(async ({ registry, by }) =>
      registry === PackageRegistry.Npm && by === PackageRankingType.Dependents ? undefined : page,
    );
    await expect(fetchLandingPackages()).resolves.not.toBeNull();
    expect(cacheLife).toHaveBeenLastCalledWith('minutes');

    cacheLife.mockReset();
    fetchPackageRankings.mockResolvedValue([]);
    await expect(fetchLandingPackages()).resolves.toBeNull();
    expect(cacheLife).toHaveBeenLastCalledWith('minutes');
  });

  it('leaves out a ranking that cannot be read now or has no rows, and a registry with none', async () => {
    // npm: downloads not readable, dependents' stars empty, dependents read; every other registry not readable.
    const npm: Record<string, unknown> = {
      [PackageRankingType.DependentsStars]: [],
      [PackageRankingType.Dependents]: page,
    };
    fetchPackageRankings.mockImplementation(async ({ registry, by }) =>
      registry === PackageRegistry.Npm ? npm[by] : undefined,
    );
    fetchPackageRankingFacts.mockResolvedValue(undefined);

    const got = await fetchLandingPackages();

    expect(got?.registries.map(({ registry }) => registry)).toEqual(['npm']);
    expect(got?.registries[0].boards.map(({ order }) => order)).toEqual(['dependents']);
    expect(got?.registries[0].ranked).toBeNull();
    expect(got?.registries[0].dates).toBeNull();
  });

  it('gives null when no ranking can be read', async () => {
    fetchPackageRankings.mockResolvedValue(undefined);
    fetchPackageRankingFacts.mockResolvedValue(null);

    await expect(fetchLandingPackages()).resolves.toBeNull();
  });
});

describe('fetchHomeLearnCourses', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    cacheLife.mockReset();
    cacheTag.mockReset();
  });

  it("reads Learn's live courses itself under the list's tag: slug and name only, in order, for an hour", async () => {
    graphqlDirect.mockResolvedValueOnce({
      learnCourses: [
        { slug: 'algorithms', name: 'Algorithms and data structures', kind: 'TOPIC', lessons: 99 },
        { slug: 'python', name: 'Python', kind: 'LANGUAGE', lessons: 89 },
        { slug: 'drafts', name: 'Inside a project', kind: 'REPOSITORY', lessons: 0 },
      ],
    });
    // A course with no published lesson is left out.
    await expect(fetchHomeLearnCourses()).resolves.toEqual([
      { slug: 'algorithms', name: 'Algorithms and data structures' },
      { slug: 'python', name: 'Python' },
    ]);
    expect(graphqlDirect).toHaveBeenCalledWith(LearnCoursesDocument, {}, { source: 'ssr' });
    expect(cacheTag).toHaveBeenCalledWith('learn:courses');
    expect(cacheLife).toHaveBeenCalledTimes(1);
    expect(cacheLife).toHaveBeenCalledWith('hourly');
  });

  it('gives none, kept for minutes, when there are none or the read fails, never failing the page', async () => {
    graphqlDirect.mockResolvedValueOnce({ learnCourses: [] });
    await expect(fetchHomeLearnCourses()).resolves.toEqual([]);
    expect(cacheLife).toHaveBeenLastCalledWith('minutes');
    cacheLife.mockReset();
    graphqlDirect.mockRejectedValueOnce(new Error('GraphQL error! 502: Bad Gateway'));
    await expect(fetchHomeLearnCourses()).resolves.toEqual([]);
    expect(cacheLife).toHaveBeenLastCalledWith('minutes');
  });
});
