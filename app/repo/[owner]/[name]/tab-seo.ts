import type { Metadata } from 'next';

import { repoImagesOf } from './seo';
import { topContributorOf } from './utils/contributors-summary';
import { badgeImagePath } from '@/badge/v3/links';
import type { PulseFactsData } from '@/components/pulse/pulse.utils';
import type { Unavailable } from '@/graphql/helpers/fetch-repo-packages';
import { spelledNameOf } from '@/lib/packages/registries';
import { downloadsFigureOf, formatCount } from '@/lib/packages/used-by-summary';
import { getRepoPath, getRepoRankingPath } from '@/lib/repo/repo-paths';
import { repoTabPath } from '@/lib/repo/repo-tabs';
import { clipText } from '@/lib/seo/clip-text';
import { buildRankingItemList, type EntityImages } from '@/lib/seo/json-ld';
import { entityPreviewImages, pageMetadata } from '@/lib/seo/page-metadata';
import { absoluteUrl } from '@/lib/seo/site';
import { pluralToLocale } from '@/lib/text/words';
import type { RepoPackagesFieldsFragment, RepoUsedByItemFieldsFragment } from '@/types/generated/operations';

type Repo = Parameters<typeof repoImagesOf>[0];

/** What every tab says while the API cannot read package data. */
export const PACKAGES_UNAVAILABLE_TEXT = 'Package data is not available right now. Try again in a few minutes.';

const INDEXED: Metadata['robots'] = {
  index: true,
  follow: true,
  'max-image-preview': 'large',
  'max-snippet': -1,
  'max-video-preview': -1,
};
const NOT_INDEXED: Metadata['robots'] = { index: false };

/** Home, the repository rankings, the repository, then the tab. */
function tabBreadcrumbs(nameWithOwner: string, tab: { name: string; path: string }) {
  const crumbs = [
    { name: 'Home', item: absoluteUrl('/') },
    { name: 'Repositories', item: absoluteUrl(getRepoRankingPath(1)) },
    { name: nameWithOwner, item: absoluteUrl(getRepoPath(nameWithOwner)) },
    { name: tab.name, item: absoluteUrl(tab.path) },
  ];
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, i) => ({ '@type': 'ListItem', position: i + 1, ...crumb })),
  };
}

/** The packages in a description: up to three names, then how many more. */
function packageNames(packages: RepoPackagesFieldsFragment): string {
  const names = packages.items.slice(0, 3).map(spelledNameOf);
  const more = packages.total - names.length;
  if (more > 0) return `${names.join(', ')} and ${formatCount(more)} more`;
  return names.length <= 1 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}

/** "2,284,000 downloads in November 2026 on npm."; nothing before a month is read, nor without download counts. */
function downloadsLine(packages: RepoPackagesFieldsFragment): string | undefined {
  const figure = downloadsFigureOf(packages);
  return figure ? `${formatCount(figure.count)} downloads ${figure.per}.` : undefined;
}

/**
 * Metadata and JSON-LD of a repository's Used by tab. Kept out of search engines without a dependent and while
 * package data cannot be read.
 */
export function buildUsedBySEO(
  repo: Repo,
  packages: RepoPackagesFieldsFragment | Unavailable,
  rows: readonly Pick<RepoUsedByItemFieldsFragment, 'nameWithOwner' | 'stars'>[],
): { metadata: Metadata; jsonLd: object[] } {
  const path = repoTabPath(repo.nameWithOwner, 'used-by');
  // Its own social card until a package's card is drawn: the repository's.
  const images = entityPreviewImages(repoImagesOf(repo, absoluteUrl(getRepoPath(repo.nameWithOwner))));

  if (packages === 'unavailable') {
    return {
      metadata: {
        ...pageMetadata({
          title: `Who uses ${repo.nameWithOwner}`,
          description: PACKAGES_UNAVAILABLE_TEXT,
          path,
          images,
        }),
        robots: NOT_INDEXED,
      },
      jsonLd: [],
    };
  }

  const { dependents } = packages;
  const title = dependents
    ? `Who uses ${repo.nameWithOwner}: ${pluralToLocale(dependents, 'repository', 'repositories')} with 100+ stars`
    : `Who uses ${repo.nameWithOwner}: no repositories with 100+ stars yet`;
  const [first] = rows;
  const description = clipText(
    [
      dependents
        ? `${pluralToLocale(dependents, 'repository', 'repositories')} with 100+ stars ${dependents === 1 ? 'depends' : 'depend'} on ${packageNames(packages)}.`
        : `No repository with 100+ stars depends on ${packageNames(packages)} yet.`,
      first
        ? `The most-starred is ${first.nameWithOwner} (${pluralToLocale(first.stars, 'star', 'stars')}).`
        : undefined,
      downloadsLine(packages),
    ]
      .filter(Boolean)
      .join(' '),
    158,
  );

  const itemList = buildRankingItemList(
    `Repositories with 100+ stars that use ${repo.nameWithOwner}'s packages`,
    path,
    rows.map((row, i) => ({ position: i + 1, name: row.nameWithOwner, path: getRepoPath(row.nameWithOwner) })),
  );

  return {
    // Indexed only with dependents to list: a count without its rows is a thin page.
    metadata: {
      ...pageMetadata({ title, description, path, images }),
      robots: dependents > 0 && rows.length > 0 ? INDEXED : NOT_INDEXED,
    },
    jsonLd: [...(itemList ? [itemList] : []), tabBreadcrumbs(repo.nameWithOwner, { name: 'Used by', path })],
  };
}

type Pulse = Pick<PulseFactsData, 'last12' | 'topContributors'>;

/**
 * Metadata and JSON-LD of a repository's Contributors tab: its numbers of 12 months and its top contributors. Kept out
 * of search engines without analytics.
 */
export function buildContributorsSEO(repo: Repo, pulse: Pulse | null): { metadata: Metadata; jsonLd: object[] } {
  const path = repoTabPath(repo.nameWithOwner, 'contributors');
  const title = `${repo.nameWithOwner} contributors and code activity`;
  const url = absoluteUrl(getRepoPath(repo.nameWithOwner));
  const repoImages = repoImagesOf(repo, url);
  const images: EntityImages = pulse
    ? {
        ...repoImages,
        card: {
          url: absoluteUrl(
            badgeImagePath({ kind: 'repo', nameWithOwner: repo.nameWithOwner }, 'community-card', 'png', {
              size: 'social',
            }),
          ),
          caption: `${repo.nameWithOwner} on GitRanks: contributors and code activity`,
        },
      }
    : repoImages;

  if (!pulse) {
    return {
      metadata: {
        ...pageMetadata({
          title,
          description: `Contributors and code activity of ${repo.nameWithOwner} on GitRanks.`,
          path,
          images: entityPreviewImages(images),
        }),
        robots: NOT_INDEXED,
      },
      jsonLd: [tabBreadcrumbs(repo.nameWithOwner, { name: 'Contributors', path })],
    };
  }

  const { last12 } = pulse;
  const top = topContributorOf(pulse);
  const description = clipText(
    [
      `${pluralToLocale(last12.activeContributors, 'active contributor', 'active contributors')}, ${pluralToLocale(last12.commits, 'commit', 'commits')} and ${pluralToLocale(last12.pullRequests, 'merged pull request', 'merged pull requests')} in the last 12 months.`,
      top ? `Most active: ${top.login}.` : undefined,
    ]
      .filter(Boolean)
      .join(' '),
    158,
  );
  const itemList = buildRankingItemList(
    `Top contributors to ${repo.nameWithOwner}`,
    path,
    pulse.topContributors.flatMap((person, i) =>
      person.login && person.hasProfile
        ? [{ position: i + 1, name: person.login, path: `/profile/${encodeURIComponent(person.login)}` }]
        : [],
    ),
  );

  return {
    metadata: {
      ...pageMetadata({ title, description, path, images: entityPreviewImages(images) }),
      robots: INDEXED,
    },
    jsonLd: [...(itemList ? [itemList] : []), tabBreadcrumbs(repo.nameWithOwner, { name: 'Contributors', path })],
  };
}
