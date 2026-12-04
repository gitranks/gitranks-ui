import { cacheLife, cacheTag } from 'next/cache';

import { LANDING_PACKAGE_ROWS, type LandingPackages, type LandingRegistry } from './packages-section';
import { PACKAGE_RANKINGS, packageRankingOrdersOf } from '@/app/packages/package-rankings';
import { fetchInsightsServer } from '@/graphql/helpers/fetch-insights-server';
import { fetchPackageRankingFacts, fetchPackageRankings } from '@/graphql/helpers/fetch-package-rankings';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import { listedCoursesOf } from '@/lib/learn/course';
import { LearnCoursesDocument } from '@/lib/learn/course.documents';
import type { CourseInLine } from '@/lib/learn/courses-line';
import { LEARN_COURSES_TAG } from '@/lib/learn/paths';
import { apiRegistryOf, REGISTRY_IDS } from '@/lib/packages/registries';
import { ContributeOpenDocument } from '@/lib/workspace/contribute.documents';
import {
  BadgeTiersDocument,
  GlobalRankingsDocument,
  OrgRankingsDocument,
  PageOrgDocument,
  RankOrder,
  RepoRankingsDocument,
} from '@/types/generated/graphql';

// Every read here is shared by all visitors and cached on the server, so a landing view never waits
// on the API. The page's own lifetime is the shortest of these (the insights).

// The stock 'hours' profile, spelled out: next.config.ts gives 'hours' a zero lifetime in dev, which
// would turn these reads into uncached holes in the prerendered page.
export const HOURLY = { stale: 300, revalidate: 3_600, expire: 86_400 };

/** The organization whose code facts the landing shows. */
export const FEATURED_ORG = 'vercel';

export const LEADERBOARD_ROWS = 10;
export const TOP_ORGS_ROWS = 5;

/** The newest posts, for the ticker and the insights block. New posts are rare, so 15 minutes is plenty. */
export const fetchLandingInsights = async () => {
  'use cache';
  cacheLife({ stale: 300, revalidate: 900, expire: 86_400 });

  try {
    const { insights } = await fetchInsightsServer({ skip: 0, limit: 5 });
    return insights ?? [];
  } catch {
    // An optional block: a failed read hides it for a few minutes instead of failing the page.
    cacheLife('minutes');
    return [];
  }
};

/**
 * Learn's live courses for the home page's Learn card: the slug and name only, in the list's order, under the course
 * list's tag so a new course renews the card. Read here and not through Learn's own cached loader, which throws: an
 * error inside a nested cached call fails the prerender even when caught. A failed read is none for a few minutes
 * (the card keeps its plain line), never a failed page.
 */
export const fetchHomeLearnCourses = async (): Promise<CourseInLine[]> => {
  'use cache';
  cacheTag(LEARN_COURSES_TAG);
  cacheLife(HOURLY);

  try {
    const { learnCourses } = await graphqlDirect(LearnCoursesDocument, {}, { source: 'ssr' });
    // A course with no published lesson is not counted, as no list shows it.
    const courses = listedCoursesOf(learnCourses);
    if (!courses.length) cacheLife('minutes');
    return courses.map(({ slug, name }) => ({ slug, name }));
  } catch {
    cacheLife('minutes');
    return [];
  }
};

/** The top of each global ranking. Positions move once a day at most. */
export const fetchLeaderboards = async () => {
  'use cache';
  cacheLife(HOURLY);

  const read = async (order: RankOrder) => {
    // Only the rows shown are asked for: a page of rankings joins each row's profile.
    const { globalRankings } =
      (await graphqlDirect(GlobalRankingsDocument, { order, offset: 0, limit: LEADERBOARD_ROWS })) ?? {};
    return (globalRankings ?? []).slice(0, LEADERBOARD_ROWS);
  };

  const [s, c, f] = await Promise.all([
    read(RankOrder.Stars),
    read(RankOrder.Contributions),
    read(RankOrder.Followers),
  ]);

  return { s, c, f };
};

/** Tier cut-offs for the global rankings; they change weekly. */
export const fetchGlobalTiers = async () => {
  'use cache';
  cacheLife(HOURLY);

  const { rankTiersByName } = (await graphqlDirect(BadgeTiersDocument, { tiersName: 'global' })) ?? {};

  return rankTiersByName ?? null;
};

export const fetchTopOrgs = async () => {
  'use cache';
  cacheLife(HOURLY);

  const { orgRankings } = (await graphqlDirect(OrgRankingsDocument, { offset: 0 })) ?? {};

  return (orgRankings ?? []).slice(0, TOP_ORGS_ROWS);
};

/** The featured organization's code facts. They are recomputed about once a week. */
export const fetchFeaturedOrg = async () => {
  'use cache';
  cacheLife('days');

  try {
    const { organization } = (await graphqlDirect(PageOrgDocument, { login: FEATURED_ORG })) ?? {};
    return organization?.pulse?.snapshot.length ? organization : null;
  } catch {
    cacheLife('minutes');
    return null;
  }
};

/**
 * The first page of the repository ranking. Empty until repositories are ranked; the landing leaves
 * the block out while it is empty, and a failed read does the same for a few minutes.
 */
export const fetchTopRepos = async () => {
  'use cache';
  cacheLife(HOURLY);

  try {
    const { repoRankings } = (await graphqlDirect(RepoRankingsDocument, { offset: 0 })) ?? {};
    return repoRankings ?? [];
  } catch {
    cacheLife('minutes');
    return [];
  }
};

/**
 * Whether the home page's block draws Contribute's card: once the API says Contribute is launched (`contributeOpen`),
 * since its landing is not found for visitors before. Asked as often as the page's shortest read (15 minutes), so the
 * launch reaches the home page without a deploy and the page lives as long as before; a failed read leaves the card
 * out for a few minutes.
 */
export const fetchContributeForVisitors = async (): Promise<boolean> => {
  'use cache';
  cacheLife({ stale: 300, revalidate: 900, expire: 86_400 });

  try {
    const { contributeOpen } = await graphqlDirect(ContributeOpenDocument, undefined, { source: 'ssr' });
    return contributeOpen === true;
  } catch {
    cacheLife('minutes');
    return false;
  }
};

/**
 * The top of each package ranking of every listed registry, for the home page's package block, with how many packages
 * each ranks and the dates of its numbers. Each read is the ranking pages' own cached one, so the block costs no request
 * of its own. A ranking that cannot be read now is left out, and a registry with none; with none at all, null (the
 * block is left out). Kept as long as the ranking reads, and stamped with when it was read; kept a few minutes only when
 * a read failed or nothing is shown, so one failed read does not hide a registry or its dates for an hour.
 */
export const fetchLandingPackages = async (): Promise<LandingPackages | null> => {
  'use cache';
  cacheLife(HOURLY);

  let failed = false;
  const registries = await Promise.all(
    REGISTRY_IDS.map(async (id): Promise<LandingRegistry | null> => {
      const registry = apiRegistryOf(id);
      const orders = packageRankingOrdersOf(id);
      const [facts, ...pages] = await Promise.all([
        fetchPackageRankingFacts(registry),
        ...orders.map((order) => fetchPackageRankings({ registry, by: PACKAGE_RANKINGS[order].type, offset: 0 })),
      ]);
      if (facts === undefined || pages.some((rows) => rows === undefined)) failed = true;
      const boards = orders.flatMap((order, index) => {
        const rows = pages[index];
        return rows?.length ? [{ order, rows: rows.slice(0, LANDING_PACKAGE_ROWS) }] : [];
      });
      if (!boards.length) return null;
      return {
        registry: id,
        boards,
        ranked: facts?.ranked ?? null,
        dates: facts
          ? {
              downloadsMonth: facts.downloadsMonth ?? null,
              downloadsNextAt: facts.downloadsNextAt ?? null,
              dependentsReadAt: facts.dependentsReadAt ?? null,
              nextDependentsReadAt: facts.nextDependentsReadAt ?? null,
              ranksAt: facts.ranksAt ?? null,
            }
          : null,
      };
    }),
  );

  const shown = registries.filter((entry): entry is LandingRegistry => entry !== null);
  if (failed || !shown.length) cacheLife('minutes');
  return shown.length ? { registries: shown, readAt: new Date().toISOString() } : null;
};
