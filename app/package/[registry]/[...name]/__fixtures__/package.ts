import { DailyUpdateReason } from '@/types/generated/graphql';
import type {
  PackageDependentFieldsFragment,
  PackageDownloadsPointFieldsFragment,
  PackagePageFieldsFragment,
} from '@/types/generated/operations';

/**
 * 24 whole months, Dec 2024 – Nov 2026, as npm's days add up into them: 4.2 million in the first, 140,000 more each
 * month, then October's 7.48 million and November's 7.71 million (up 3%, and up 34% on November 2025).
 */
export const months: PackageDownloadsPointFieldsFragment[] = Array.from({ length: 24 }, (_, i) => ({
  start: new Date(Date.UTC(2024, 11 + i, 1)).toISOString(),
  downloads: [7_480_000, 7_712_400][i - 22] ?? 4_200_000 + i * 140_000,
}));

export const dependentRows: PackageDependentFieldsFragment[] = [
  {
    nameWithOwner: 'kiali/kiali',
    ownerAvatarUrl: 'https://avatars.githubusercontent.com/u/1?v=4',
    stars: 3649,
    archived: false,
    manifestPath: 'frontend/package.json',
    versionRange: '^12.3.0',
    manifests: 1,
  },
  {
    nameWithOwner: 'notea-org/notea',
    ownerAvatarUrl: null,
    stars: 2142,
    archived: true,
    manifestPath: 'package.json',
    versionRange: '^6.6.0',
    manifests: 3,
  },
];

/** A package read and ranked, published from a repository this site has a page for. */
export const rankedPackage: PackagePageFieldsFragment = {
  registry: 'NPM',
  name: 'react-resize-detector',
  state: 'READ',
  description: 'A Cross-Browser, Event-based, Element Resize Detection for React',
  repo: { nameWithOwner: 'acme/react-resize-detector', stars: 1302 },
  repositoryName: null,
  latestVersion: '12.3.0',
  releaseCount: 125,
  firstPublishedAt: '2015-11-19T00:00:00.000Z',
  maintainers: ['octo-dev', 'mona'],
  maintainersCount: 2,
  license: 'MIT',
  deprecated: null,
  downloadsReadAt: '2026-11-17T00:00:00.000Z',
  dependentsReadAt: '2026-11-16T00:00:00.000Z',
  nextDependentsReadAt: '2026-12-17T04:00:00.000Z',
  refreshedAt: null,
  downloads: {
    month: { month: '2026-11', count: 7_712_400, prev: 7_480_000 },
    nextAt: '2027-01-03T07:30:00.000Z',
    perStar: 5923.5,
    months,
  },
  dependentsCount: 16,
  dependentsStars: 16_429,
  ranks: {
    downloads: { rank: 1_234, previousRank: 1_240 },
    dependentsStars: { rank: 40, previousRank: null },
    dependents: { rank: 230, previousRank: 228 },
  },
  dependents: { total: 16, archived: 1, items: dependentRows },
  dailyUpdates: null,
  refreshRunning: false,
};

/** Read, but no ranking ranks it and no repository with 100+ stars uses it; its repository has no page here. */
export const quietPackage: PackagePageFieldsFragment = {
  ...rankedPackage,
  name: '@nebula/ui',
  description: null,
  repo: null,
  repositoryName: 'nebula/ui',
  maintainers: ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
  maintainersCount: 9,
  downloads: { ...rankedPackage.downloads!, perStar: null, months: months.slice(-3) },
  dependentsCount: 0,
  dependentsStars: 0,
  ranks: null,
  dependents: { total: 0, archived: 0, items: [] },
};

/** A valid name nobody has read yet: every other field empty. */
export const notReadPackage: PackagePageFieldsFragment = {
  registry: 'NPM',
  name: 'left-pad-next',
  state: 'NOT_READ',
  maintainers: [],
  maintainersCount: 0,
  dependentsCount: 0,
  dependentsStars: 0,
  downloads: null,
  ranks: null,
  dependents: null,
  dailyUpdates: null,
  refreshRunning: false,
};

/** PyPI's whole months from the first one read, April 2026, to November 2026: 8 of them, 4.5 million in the last. */
export const pypiMonths: PackageDownloadsPointFieldsFragment[] = Array.from({ length: 8 }, (_, i) => ({
  start: new Date(Date.UTC(2026, 3 + i, 1)).toISOString(),
  downloads: 3_800_000 + i * 100_000,
}));

/**
 * A PyPI project, written by PyPI otherwise than its address: `zope.interface` at `zope-interface`, the address name
 * the API answers for any spelling PyPI takes as the same. Its downloads: November 2026 and the month before, and its
 * months since the first one read.
 */
export const spelledPackage: PackagePageFieldsFragment = {
  ...rankedPackage,
  registry: 'PYPI',
  name: 'zope-interface',
  displayName: 'zope.interface',
  repo: { nameWithOwner: 'zopefoundation/zope.interface', stars: 360 },
  downloads: {
    month: { month: '2026-11', count: 4_500_000, prev: 4_400_000 },
    nextAt: '2027-01-03T07:30:00.000Z',
    perStar: null,
    months: pypiMonths,
  },
};

/** On daily updates, kept on by a badge in its repository's README. */
export const onBadge = { reasons: [DailyUpdateReason.Badge], nextUpdateAt: '2026-11-18T10:00:00.000Z' };
