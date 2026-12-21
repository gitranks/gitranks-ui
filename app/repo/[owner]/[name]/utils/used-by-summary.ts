import { registryOfRepoPackage, sharedRegistryOf } from './repo-package-registry';
import type { SummaryPart } from '@/app/profile/[login]/utils/profile-summary';
import type { QuestionItem } from '@/components/questions-block/questions-block';
import { downloadsNextUpdateText, monthLong } from '@/lib/packages/downloads-month';
import { downloadsUnitOf, REGISTRIES, registryManifestList, spelledNameOf } from '@/lib/packages/registries';
import { pluralToLocale } from '@/lib/text/words';
import type {
  RepoPackageFieldsFragment,
  RepoPackagesFieldsFragment,
  RepoUsedByItemFieldsFragment,
} from '@/types/generated/graphql';
import { packagePath } from '@/utils/package-paths';
import { getRepoPath } from '@/utils/repo-paths';

const DATE_FORMAT = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });
const COMPACT = new Intl.NumberFormat('en-US', { notation: 'compact', maximumSignificantDigits: 3 });

/** "214", "1,284". */
export const formatCount = (value: number) => value.toLocaleString('en-US');

/** "2,118", "54.2k", "527k": thousands in lower case, as the designs write them. */
export const formatDownloadsShort = (value: number) =>
  value < 10_000 ? formatCount(value) : COMPACT.format(value).replace('K', 'k');

/** "November 16, 2026"; nothing for a date that does not read. */
export function formatDay(value: unknown): string | undefined {
  if (typeof value !== 'string' && !(value instanceof Date)) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : DATE_FORMAT.format(date);
}

/** "a", "a and b", "a, b and c" as summary parts. */
function listParts(parts: SummaryPart[][]): SummaryPart[] {
  return parts.flatMap((part, i) => [...(i === 0 ? [] : [i === parts.length - 1 ? ' and ' : ', ']), ...part]);
}

/** "a", "a and b", "a, b and c". */
export const listText = (items: readonly string[]) =>
  items.length <= 1 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;

const packageLink = (pkg: Pick<RepoPackageFieldsFragment, 'name' | 'displayName' | 'registry'>): SummaryPart => ({
  text: spelledNameOf(pkg),
  href: packagePath(pkg.name, registryOfRepoPackage(pkg)),
});

/** "npm packages" when every package is on one registry, "packages" across several; "npm package" for one. */
function packagesWord(packages: Pick<RepoPackagesFieldsFragment, 'items'>, one = false): string {
  const registry = sharedRegistryOf(packages.items);
  const word = one ? 'package' : 'packages';
  return registry ? `${REGISTRIES[registry].label} ${word}` : word;
}

/**
 * A repository's package's downloads in the newest calendar month counted, with how it is said after the count: "in
 * November 2026". `null` on a registry with no download counts, and before its first month is read.
 */
export function repoPackageDownloadsOf(
  pkg: Pick<RepoPackageFieldsFragment, 'registry' | 'downloadsMonth'>,
): { count: number; month: string; per: string } | null {
  const month = downloadsUnitOf(registryOfRepoPackage(pkg)) ? pkg.downloadsMonth : null;
  const text = monthLong(month?.month);
  return month && text ? { count: month.count, month: month.month, per: `in ${text}` } : null;
}

/** A repository's downloads: its packages' newest month added up, and how it is said after the count. */
export type DownloadsFigure = { count: number; month: string; per: string };

/**
 * A repository's downloads in the newest calendar month among its packages, added up (a package still on an older
 * month is left out of the total): "in November 2026", "… on npm" when the counted packages are on one registry. `null`
 * before any month is read, and when none of its packages' registries counts downloads.
 */
export function downloadsFigureOf(
  packages: Pick<RepoPackagesFieldsFragment, 'items' | 'downloadsMonth'>,
): DownloadsFigure | null {
  const total = packages.downloadsMonth;
  const text = monthLong(total?.month);
  if (!total || !text) return null;
  const counted = packages.items.filter((pkg) => repoPackageDownloadsOf(pkg)?.month === total.month);
  if (packages.items.length && !counted.length) return null;
  const registry = sharedRegistryOf(counted);
  return {
    count: total.count,
    month: total.month,
    per: registry ? `in ${text} on ${REGISTRIES[registry].label}` : `in ${text}`,
  };
}

const repoLink = (nameWithOwner: string): SummaryPart => ({ text: nameWithOwner, href: getRepoPath(nameWithOwner) });

/** The read date and the downloads' next update, last: "Dependents read on …. Next update January 3, 2027." */
function readDates(packages: RepoPackagesFieldsFragment, now: Date): string[] {
  const dependents = formatDay(packages.dependentsReadAt);
  const next = downloadsFigureOf(packages) ? downloadsNextUpdateText(packages.downloadsNextAt, now) : null;
  return [dependents ? ` Dependents read on ${dependents}.` : '', next ? ` ${next}.` : ''].filter(Boolean);
}

/** How many packages it lists, and its packages at once when they are three or fewer. */
function publishes(nameWithOwner: string, packages: RepoPackagesFieldsFragment): SummaryPart[] {
  const { total, items } = packages;
  if (total === 1) {
    return [`${nameWithOwner} publishes one ${packagesWord(packages, true)}, `, packageLink(items[0]), '.'];
  }
  if (total <= 3 && items.length === total) {
    return [
      `${nameWithOwner} publishes ${total} ${packagesWord(packages)}: `,
      ...listParts(items.map((pkg) => [packageLink(pkg)])),
      '.',
    ];
  }
  return [`${nameWithOwner} publishes ${formatCount(total)} ${packagesWord(packages)}.`];
}

/**
 * " It was downloaded 412,880 times in November 2026 on npm.", " Together they were downloaded … times in November
 * 2026.": the newest month counted.
 */
function downloadsSentence(packages: RepoPackagesFieldsFragment): string {
  const figure = downloadsFigureOf(packages);
  if (!figure) return '';
  const subject = packages.total === 1 ? 'It was' : `Together ${packages.total <= 3 ? 'the packages' : 'they'} were`;
  return ` ${subject} downloaded ${formatCount(figure.count)} times ${figure.per}.`;
}

/**
 * The Used by tab in plain sentences, as the Overview's summary: what the repository publishes, how many repositories
 * with 100+ stars depend on it and the most-starred of them, the month's downloads, then the read date and the
 * downloads' next update (`now` decides whether that date has passed).
 */
export function buildUsedBySummary(
  nameWithOwner: string,
  packages: RepoPackagesFieldsFragment,
  top: readonly Pick<RepoUsedByItemFieldsFragment, 'nameWithOwner' | 'stars'>[],
  now: Date,
): SummaryPart[] {
  const parts: SummaryPart[] = publishes(nameWithOwner, packages);
  const one = packages.total === 1;

  if (packages.dependents === 0) {
    parts.push(
      one
        ? ' No repository with 100+ stars depends on it directly yet.'
        : ' No repository with 100+ stars depends on any of them directly yet.',
    );
    parts.push(downloadsSentence(packages), ...readDates(packages, now));
    return parts;
  }

  const dependents = pluralToLocale(packages.dependents, 'repository', 'repositories');
  const [first, ...rest] = top;
  if (one) {
    parts.push(` ${dependents} with 100+ stars ${packages.dependents === 1 ? 'depends' : 'depend'} on it directly`);
    if (first)
      parts.push(
        '; the most-starred is ',
        repoLink(first.nameWithOwner),
        ` (${pluralToLocale(first.stars, 'star', 'stars')})`,
      );
    parts.push('.');
  } else if (packages.total <= 3) {
    parts.push(
      ` ${dependents} with 100+ stars ${packages.dependents === 1 ? 'depends' : 'depend'} on at least one of them directly.`,
    );
    if (first) {
      parts.push(
        ' The most-starred is ',
        repoLink(first.nameWithOwner),
        ` (${pluralToLocale(first.stars, 'star', 'stars')})`,
      );
      const followers = rest.slice(0, 2).map(({ nameWithOwner: name }) => name);
      parts.push(followers.length ? `, followed by ${listText(followers)}.` : '.');
    }
  } else {
    const [most] = packages.items;
    const unused = packages.items.filter(({ dependents: count }) => count === 0);
    parts.push(
      ` ${dependents} with 100+ stars ${packages.dependents === 1 ? 'depends' : 'depend'} on at least one of them directly; `,
      packageLink(most),
      ` is used most (${formatCount(most.dependents)})`,
    );
    if (unused.length === 1) {
      parts.push(', and ', packageLink(unused[0]), ' has no such dependents yet');
    } else if (unused.length > 1) {
      parts.push(`, and ${unused.length} of them have no such dependents yet`);
    }
    parts.push('.');
  }

  parts.push(downloadsSentence(packages), ...readDates(packages, now));
  return parts;
}

/**
 * The Overview card's line: "231 repositories with 100+ stars depend on its 3 npm packages, 2.3M downloads in November
 * 2026." `downloads` is the month's figure and `downloadsPer` what follows it; without a month the line ends after the
 * packages, and `downloads` is `null`.
 */
export function usedByCardLine(packages: RepoPackagesFieldsFragment): {
  dependents: string;
  what: string;
  downloads: string | null;
  downloadsPer: string | null;
} {
  const figure = downloadsFigureOf(packages);
  return {
    dependents: formatCount(packages.dependents),
    what: `${packages.dependents === 1 ? 'repository' : 'repositories'} with 100+ stars ${packages.dependents === 1 ? 'depends' : 'depend'} on ${
      packages.total === 1
        ? `its ${packagesWord(packages, true)} ${spelledNameOf(packages.items[0])}`
        : `its ${formatCount(packages.total)} ${packagesWord(packages)}`
    }${figure ? ', ' : '.'}`,
    downloads: figure ? formatDownloadsShort(figure.count) : null,
    downloadsPer: figure ? `downloads ${figure.per}` : null,
  };
}

/** The empty state's title: "No repository with 100+ stars uses @nebula/ui directly yet". */
export const noDependentsTitle = (packages: RepoPackagesFieldsFragment) =>
  packages.total === 1
    ? `No repository with 100+ stars uses ${spelledNameOf(packages.items[0])} directly yet`
    : 'No repository with 100+ stars uses its packages directly yet';

/** The empty state's note: how often repositories are read, and the downloads. */
export function noDependentsNote(packages: RepoPackagesFieldsFragment): string {
  return ['We read every repository with 100+ stars once a month.', downloadsSentence(packages)].join('');
}

/**
 * "How is this counted?", on the Used by tab and wherever its numbers are explained: the files of the registries the
 * repository's packages are on (every listed registry's, for none).
 */
export function usedByCountedOf(packages: Pick<RepoPackagesFieldsFragment, 'items'>): string {
  const registries = [...new Set(packages.items.map(registryOfRepoPackage))];
  return `From each repository's own ${registryManifestList(registries.length ? registries : undefined)} files, workspaces included. Lockfiles, forks and example, docs or test folders don't count. We read every repository with 100+ stars once a month.`;
}

/**
 * The Used by tab's questions, each answered from the tab's own numbers: who uses it, which package is used most (with
 * two or more), and how it is counted. None without a dependent.
 */
export function buildUsedByQuestions(
  nameWithOwner: string,
  packages: RepoPackagesFieldsFragment,
  top: readonly Pick<RepoUsedByItemFieldsFragment, 'nameWithOwner'>[],
): QuestionItem[] {
  if (packages.dependents === 0) return [];

  const one = packages.total === 1;
  const names = top.slice(0, 3).map((row) => row.nameWithOwner);
  const dependents = pluralToLocale(packages.dependents, 'repository', 'repositories');
  const verb = packages.dependents === 1 ? 'depends' : 'depend';
  const mostStarred = names.length ? ` The most-starred ${names.length === 1 ? 'is' : 'are'} ${listText(names)}.` : '';
  const items: QuestionItem[] = [
    {
      question: `Who uses ${nameWithOwner}?`,
      answer: `${dependents} with 100+ stars ${verb} on ${one ? `its package ${spelledNameOf(packages.items[0])}` : 'its packages'} directly.${mostStarred}`,
    },
  ];

  const [most] = packages.items;
  if (!one && most && most.dependents > 0) {
    const dependentsText = `${pluralToLocale(most.dependents, 'repository', 'repositories')} with 100+ stars`;
    const downloads = repoPackageDownloadsOf(most);
    items.push({
      question: `Which ${nameWithOwner} package is used most?`,
      answer: downloads
        ? `${spelledNameOf(most)}: ${dependentsText} and ${formatCount(downloads.count)} downloads ${downloads.per}.`
        : `${spelledNameOf(most)}: ${dependentsText}.`,
    });
  }

  items.push({ question: 'How is this counted?', answer: usedByCountedOf(packages) });
  return items;
}
