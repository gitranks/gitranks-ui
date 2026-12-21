import { yearOfDownloads } from './package-downloads';
import type { SummaryPart } from '@/app/profile/[login]/utils/profile-summary';
import { formatCount, formatDay } from '@/app/repo/[owner]/[name]/utils/used-by-summary';
import { monthLong } from '@/lib/packages/downloads-month';
import {
  downloadsCountOf,
  downloadsUnitOf,
  REGISTRIES,
  type RegistryId,
  spelledNameOf,
} from '@/lib/packages/registries';
import { pluralToLocale } from '@/lib/text/words';
import type { PackageDependentFieldsFragment, PackagePageFieldsFragment } from '@/types/generated/graphql';
import { getRepoPath } from '@/utils/repo-paths';

const COMPACT_LONG = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  compactDisplay: 'long',
  maximumSignificantDigits: 3,
});

/** "77.9 million", "54.2 thousand" from 10,000; plain digits below. */
export const formatCountLong = (value: number) => (value < 10_000 ? formatCount(value) : COMPACT_LONG.format(value));

const repoLink = (nameWithOwner: string): SummaryPart => ({ text: nameWithOwner, href: getRepoPath(nameWithOwner) });

type SummaryPackage = Pick<
  PackagePageFieldsFragment,
  | 'name'
  | 'displayName'
  | 'downloads'
  | 'dependentsCount'
  | 'dependentsStars'
  | 'repo'
  | 'repositoryName'
  | 'latestVersion'
  | 'firstPublishedAt'
>;

/**
 * "react is an npm package downloaded 7,700,000 times in November 2026 and 77.9 million times in the 12 months to
 * November 2026.": its downloads of the newest month counted, and of the 12 months to it once the history holds them.
 */
function downloadsSentence(registry: RegistryId, pkg: SummaryPackage): string {
  const { article, label } = REGISTRIES[registry];
  const unit = downloadsUnitOf(registry);
  const name = spelledNameOf(pkg);
  const { downloads } = pkg;
  const counted = downloadsCountOf(unit, downloads);
  const month = monthLong(counted?.month);
  if (!downloads || !counted || !month) {
    return `${name} is ${article} ${label} package.`;
  }
  const year = yearOfDownloads(downloads);
  const yearText = year === null ? '' : ` and ${formatCountLong(year)} times in the 12 months to ${month}`;
  return `${name} is ${article} ${label} package downloaded ${formatCount(counted.last)} times in ${month}${yearText}.`;
}

function dependentsParts(
  pkg: SummaryPackage,
  top: Pick<PackageDependentFieldsFragment, 'nameWithOwner' | 'stars'> | undefined,
) {
  const { dependentsCount: count, dependentsStars: stars } = pkg;
  if (count === 0) {
    return [' No repository with 100+ stars depends on it directly yet.'];
  }
  const head = ` ${pluralToLocale(count, 'repository', 'repositories')} with 100+ stars ${count === 1 ? 'depends' : 'depend'} on it directly`;
  const starsText = count === 1 ? '' : `, with ${pluralToLocale(stars, 'star', 'stars')} between them`;
  if (!top) {
    return [`${head}${starsText}.`];
  }
  return [
    `${head}${starsText}; the most-starred is `,
    repoLink(top.nameWithOwner),
    ` (${pluralToLocale(top.stars, 'star', 'stars')}).`,
  ];
}

function sourceParts({ repo, repositoryName }: SummaryPackage): SummaryPart[] {
  if (repo) {
    return [' Its source is ', repoLink(repo.nameWithOwner), ` (${pluralToLocale(repo.stars, 'star', 'stars')}).`];
  }
  return repositoryName ? [` Its source is ${repositoryName}.`] : [];
}

function versionSentence({ latestVersion, firstPublishedAt }: SummaryPackage): string[] {
  const first = formatDay(firstPublishedAt);
  if (latestVersion && first) return [` Latest version ${latestVersion}, first published ${first}.`];
  if (latestVersion) return [` Latest version ${latestVersion}.`];
  return first ? [` First published ${first}.`] : [];
}

/**
 * The package in plain sentences, as a repository's Overview says its own: its downloads, the repositories with 100+
 * stars that depend on it and the most-starred of them, its source repository and its versions. The read dates are the
 * About section's own line.
 */
export function buildPackageSummary(
  registry: RegistryId,
  pkg: SummaryPackage,
  top?: Pick<PackageDependentFieldsFragment, 'nameWithOwner' | 'stars'>,
): SummaryPart[] {
  return [downloadsSentence(registry, pkg), ...dependentsParts(pkg, top), ...sourceParts(pkg), ...versionSentence(pkg)];
}
