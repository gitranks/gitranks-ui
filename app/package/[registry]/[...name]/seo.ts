import type { Metadata } from 'next';

import { packageRankingFirstOrder } from '@/app/packages/package-rankings';
import { formatCount } from '@/app/repo/[owner]/[name]/utils/used-by-summary';
import { SOCIAL_CARD_SIZE, socialCardPath } from '@/badge/v3/links';
import { monthLong } from '@/lib/packages/downloads-month';
import { packageMarkdownPath } from '@/lib/packages/package-markdown';
import {
  DEFAULT_REGISTRY,
  downloadsCountOf,
  downloadsUnitOf,
  REGISTRIES,
  type RegistryId,
  registryHasDownloads,
  spelledNameOf,
} from '@/lib/packages/registries';
import { clipText } from '@/lib/seo/clip-text';
import { buildRankingItemList } from '@/lib/seo/json-ld';
import { type PreviewImage, pageMetadata } from '@/lib/seo/page-metadata';
import { absoluteUrl } from '@/lib/seo/site';
import { pluralToLocale } from '@/lib/text/words';
import type { PackageDependentFieldsFragment, PackagePageFieldsFragment } from '@/types/generated/graphql';
import { packagePath, packageRankingPath } from '@/utils/package-paths';
import { getRepoPath } from '@/utils/repo-paths';

/** What the page says while the API cannot read package data. */
export const PACKAGE_UNAVAILABLE_TEXT = 'Package data is not available right now. Try again in a few minutes.';

const INDEXED: Metadata['robots'] = {
  index: true,
  follow: true,
  'max-image-preview': 'large',
  'max-snippet': -1,
  'max-video-preview': -1,
};
const NOT_INDEXED: Metadata['robots'] = { index: false };

/** A registry with no download counts (Go, Maven Central, pub.dev before its first) leaves downloads out. */
export const packageTitle = (name: string, registry: RegistryId = DEFAULT_REGISTRY) =>
  `${name} - ${REGISTRIES[registry].label} package ${registryHasDownloads(registry) ? 'dependents, downloads and ranks' : 'dependents and ranks'}`;

/** "#12 by downloads, #40 by dependents' stars": the ranks it has, in the rankings' order. */
function ranksText(registry: RegistryId, ranks: PackagePageFieldsFragment['ranks']): string | undefined {
  const parts = [
    ranks?.downloads && registryHasDownloads(registry) && `#${formatCount(ranks.downloads.rank)} by downloads`,
    ranks?.dependentsStars && `#${formatCount(ranks.dependentsStars.rank)} by dependents' stars`,
    ranks?.dependents && `#${formatCount(ranks.dependents.rank)} by dependents`,
  ].filter(Boolean);
  return parts.length ? `${REGISTRIES[registry].label} rank ${parts.join(', ')}.` : undefined;
}

function buildDescription(registry: RegistryId, pkg: PackagePageFieldsFragment): string {
  const { dependentsCount: count, dependentsStars: stars } = pkg;
  const unit = downloadsUnitOf(registry);
  const downloads = downloadsCountOf(unit, pkg.downloads);
  return clipText(
    [
      count > 0
        ? `Used by ${pluralToLocale(count, 'repository', 'repositories')} with 100+ stars (${pluralToLocale(stars, 'star', 'stars')} between them).`
        : 'No repository with 100+ stars uses it directly yet.',
      downloads && monthLong(downloads.month)
        ? `${formatCount(downloads.last)} downloads in ${monthLong(downloads.month)}.`
        : undefined,
      ranksText(registry, pkg.ranks),
      pkg.description || undefined,
    ]
      .filter(Boolean)
      .join(' '),
    158,
  );
}

/** Home, the package rankings, then the package. */
function buildBreadcrumbs(registry: RegistryId, name: string, url: string) {
  const crumbs = [
    { name: 'Home', item: absoluteUrl('/') },
    {
      name: 'Package rankings',
      item: absoluteUrl(packageRankingPath(packageRankingFirstOrder(registry), 1, registry)),
    },
    { name, item: url },
  ];
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, i) => ({ '@type': 'ListItem', position: i + 1, ...crumb })),
  };
}

/** The package as a schema.org `SoftwareApplication`. */
function buildApplication(registry: RegistryId, pkg: PackagePageFieldsFragment, url: string) {
  const source = pkg.repo?.nameWithOwner ?? pkg.repositoryName;
  // Its downloads in the newest month counted.
  const downloads = downloadsCountOf(downloadsUnitOf(registry), pkg.downloads);
  return {
    '@type': 'SoftwareApplication',
    name: spelledNameOf(pkg),
    description: pkg.description || undefined,
    url,
    applicationCategory: 'DeveloperApplication',
    softwareVersion: pkg.latestVersion || undefined,
    license: pkg.license || undefined,
    codeRepository: source ? `https://github.com/${source}` : undefined,
    sameAs: [REGISTRIES[registry].pageUrl(pkg.name)],
    interactionStatistic: downloads
      ? {
          '@type': 'InteractionCounter',
          interactionType: 'https://schema.org/DownloadAction',
          userInteractionCount: downloads.last,
        }
      : undefined,
  };
}

/** The link preview: the package's card drawn at 1200×630, which every read package has. */
function previewImages(registry: RegistryId, pkg: PackagePageFieldsFragment): PreviewImage[] {
  return [
    {
      url: absoluteUrl(socialCardPath({ kind: 'package', registry, name: pkg.name })),
      ...SOCIAL_CARD_SIZE,
      alt: `${packageTitle(pkg.name, registry)} on GitRanks`,
    },
  ];
}

type SEO = { metadata: Metadata; jsonLd: object[] };

/** A page kept out of search engines, with no structured data: not read yet, or no package data now. */
function quietSEO(registry: RegistryId, name: string, description: string): SEO {
  return {
    metadata: {
      ...pageMetadata({ title: packageTitle(name, registry), description, path: packagePath(name, registry) }),
      robots: NOT_INDEXED,
    },
    jsonLd: [],
  };
}

/**
 * Metadata and JSON-LD of a package's page. Indexed only with a dependent: a package no repository with 100+ stars
 * uses, one not read yet, and the page while package data cannot be read are kept out of search engines.
 */
export function buildPackageSEO(
  pkg: PackagePageFieldsFragment | 'unavailable',
  name: string,
  rows: readonly Pick<PackageDependentFieldsFragment, 'nameWithOwner'>[] = [],
  registry: RegistryId = DEFAULT_REGISTRY,
): SEO {
  const { label } = REGISTRIES[registry];
  if (pkg === 'unavailable') {
    return quietSEO(registry, name, PACKAGE_UNAVAILABLE_TEXT);
  }
  if (pkg.state === 'NOT_READ') {
    return quietSEO(registry, pkg.name, `We have not read the ${label} package ${pkg.name} yet.`);
  }

  const spelled = spelledNameOf(pkg);
  const path = packagePath(pkg.name, registry);
  const url = absoluteUrl(path);
  const title = packageTitle(spelled, registry);
  const description = buildDescription(registry, pkg);
  const itemList = buildRankingItemList(
    `Repositories with 100+ stars that use ${spelled}`,
    path,
    rows.map((row, i) => ({ position: i + 1, name: row.nameWithOwner, path: getRepoPath(row.nameWithOwner) })),
  );

  const metadata = pageMetadata({ title, description, path, images: previewImages(registry, pkg) });
  return {
    metadata: {
      ...metadata,
      // The same facts in markdown, for AI agents.
      alternates: { ...metadata.alternates, types: { 'text/markdown': packageMarkdownPath(pkg.name, registry) } },
      robots: pkg.dependentsCount > 0 && rows.length > 0 ? INDEXED : NOT_INDEXED,
    },
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'ItemPage',
        url,
        name: title,
        description,
        mainEntity: buildApplication(registry, pkg, url),
      },
      ...(itemList ? [itemList] : []),
      buildBreadcrumbs(registry, spelled, url),
    ],
  };
}
