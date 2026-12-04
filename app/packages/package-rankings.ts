import { ITEMS_PER_PAGE } from '@/app/app.consts';
import {
  dependentsReadText,
  downloadsNextUpdateText,
  formatReadDay,
  monthLong,
  monthShort,
} from '@/lib/packages/downloads-month';
import {
  apiRegistryOf,
  DEFAULT_REGISTRY,
  isRegistryId,
  REGISTRIES,
  type RegistryId,
  registryHasDownloads,
} from '@/lib/packages/registries';
import { RANKING_MAX_PAGE } from '@/lib/routing/ranking-routes';
import { PackageRankingType } from '@/types/generated/graphql';

/** The stars a repository needs for its use of a package to count. */
export const DEPENDENT_MIN_STARS = 100;

/**
 * The registry a package ranking's URL names: its name in URLs, as the API names it and as written; null for one no
 * ranking is drawn for (exact, letter case included).
 */
export function packageRankingRegistryOf(registry: string) {
  return isRegistryId(registry)
    ? { id: registry, registry: apiRegistryOf(registry), label: REGISTRIES[registry].label }
    : null;
}

/** What a package ranking ranks by, and how its page names it. */
export type PackageRanking = {
  type: PackageRankingType;
  /** Its option in "Rank by", and the end of its title. */
  label: string;
  /** What the rank is based on, in a sentence (the downloads ranking's with no month: see `packageRankingBasis`). */
  basis: string;
  /** What the ranking orders packages by, in running text: "npm packages ranked by …". */
  rankedBy: string;
  /** The metric's column. */
  metric: string;
  /** A small grey line under the metric's head, where it has one: the downloads' month, "Nov 2026". */
  metricNote?: string;
  /** The change's column. */
  change: string;
  /** The metric, in a sentence: "By downloads in November 2026, the top three are …". */
  metricInSentence: string;
  /** A package's number, after the number: "5,806,310 downloads"; one, then many. */
  unit: readonly [string, string];
};

/** The three package rankings, by the order's name in their URL. */
export const PACKAGE_RANKINGS = {
  downloads: {
    type: PackageRankingType.Downloads,
    label: 'Downloads',
    basis: `Rank is based on ${REGISTRIES[DEFAULT_REGISTRY].label} downloads in the last whole calendar month.`,
    rankedBy: 'downloads in each calendar month',
    metric: 'Downloads',
    change: 'Change',
    metricInSentence: 'downloads in the last whole month',
    unit: ['download', 'downloads'],
  },
  'dependents-stars': {
    type: PackageRankingType.DependentsStars,
    label: "Dependents' stars",
    basis: `Rank is based on the stars of every repository with ${DEPENDENT_MIN_STARS}+ stars that uses the package directly, added up.`,
    rankedBy: `the stars of the repositories with ${DEPENDENT_MIN_STARS}+ stars that use them`,
    metric: "Dependents' stars",
    change: 'Change',
    metricInSentence: "dependents' stars",
    unit: ['star between the repositories that use it', 'stars between the repositories that use it'],
  },
  dependents: {
    type: PackageRankingType.Dependents,
    label: 'Dependents',
    basis: `Rank is based on how many repositories with ${DEPENDENT_MIN_STARS}+ stars use the package directly.`,
    rankedBy: `how many repositories with ${DEPENDENT_MIN_STARS}+ stars use them`,
    metric: 'Used by',
    change: 'Change',
    metricInSentence: 'dependents',
    unit: [
      `repository with ${DEPENDENT_MIN_STARS}+ stars using it`,
      `repositories with ${DEPENDENT_MIN_STARS}+ stars using it`,
    ],
  },
} as const satisfies Record<string, PackageRanking>;

export type PackageRankingOrder = keyof typeof PACKAGE_RANKINGS;

/**
 * A ranking as a registry's pages say it. The downloads ranking names its month (`2026-11`, as the facts give it):
 * "Downloads" over "Nov 2026", "downloads in November 2026"; with no month, no date at all: one is never
 * worked out from the calendar.
 */
export function packageRankingOf(order: PackageRankingOrder, downloadsMonth?: string | null): PackageRanking {
  const ranking: PackageRanking = PACKAGE_RANKINGS[order];
  const month = order === 'downloads' ? monthLong(downloadsMonth) : null;
  if (!month) return ranking;
  return {
    ...ranking,
    metricNote: monthShort(downloadsMonth) ?? undefined,
    metricInSentence: `downloads in ${month}`,
  };
}

export const PACKAGE_RANKING_ORDER_LIST = Object.keys(PACKAGE_RANKINGS) as PackageRankingOrder[];

export function isPackageRankingOrder(value: string): value is PackageRankingOrder {
  return Object.hasOwn(PACKAGE_RANKINGS, value);
}

/** The rankings a registry has, in the menu's order: Downloads only where the registry counts downloads. */
export const packageRankingOrdersOf = (registry: RegistryId): PackageRankingOrder[] =>
  PACKAGE_RANKING_ORDER_LIST.filter((order) => order !== 'downloads' || registryHasDownloads(registry));

/** Whether a registry has this ranking. */
export const isPackageRankingOrderOf = (registry: RegistryId, value: string): value is PackageRankingOrder =>
  isPackageRankingOrder(value) && packageRankingOrdersOf(registry).includes(value);

/** The ranking a registry's rankings open on: Downloads where the registry counts downloads, else Dependents' stars. */
export const packageRankingFirstOrder = (registry: RegistryId = DEFAULT_REGISTRY): PackageRankingOrder =>
  registryHasDownloads(registry) ? 'downloads' : 'dependents-stars';

/** "in November 2026": the downloads ranking's month as the facts give it (`2026-11`); without one, no date. */
export const downloadsMonthText = (downloadsMonth: string | null | undefined) => {
  const month = monthLong(downloadsMonth);
  return month ? `in ${month}` : 'in the last whole calendar month';
};

/** What a ranking's rank is based on, in a sentence; the downloads ranking with its month. */
export function packageRankingBasis(
  order: PackageRankingOrder,
  downloadsMonth?: string | null,
  registry: RegistryId = DEFAULT_REGISTRY,
) {
  return order === 'downloads'
    ? `Rank is based on ${REGISTRIES[registry].label} downloads ${downloadsMonthText(downloadsMonth)}.`
    : PACKAGE_RANKINGS[order].basis;
}

/** The dates a ranking's numbers have, as its facts give them. */
export type PackageRankingDates = {
  downloadsMonth?: string | null;
  downloadsNextAt?: unknown;
  dependentsReadAt?: unknown;
  nextDependentsReadAt?: unknown;
  ranksAt?: unknown;
};

/**
 * A ranking's note line, in parts: what the rank counts and the dates of its numbers. The downloads ranking: "Ranked
 * by npm downloads in November 2026", "Updated December 3, 2026", "Next update January 3, 2027"; the dependents
 * rankings: "Ranked by …", "Read November 16, 2026 · Next read starts December 17". A date the facts lack is left out.
 */
export function packageRankingNoteParts(
  order: PackageRankingOrder,
  registry: RegistryId,
  dates: PackageRankingDates | null | undefined,
  now: Date,
): string[] {
  if (order === 'downloads') {
    const updated = formatReadDay(dates?.ranksAt);
    return [
      `Ranked by ${REGISTRIES[registry].label} downloads ${downloadsMonthText(dates?.downloadsMonth)}`,
      updated ? `Updated ${updated}` : '',
      dates?.downloadsMonth ? (downloadsNextUpdateText(dates.downloadsNextAt, now) ?? '') : '',
    ].filter(Boolean);
  }
  return [
    `Ranked by ${PACKAGE_RANKINGS[order].rankedBy}`,
    dates ? dependentsReadText(dates.dependentsReadAt, dates.nextDependentsReadAt, now) : '',
  ].filter(Boolean);
}

/** "npm Package Ranking by Downloads". */
export function packageRankingTitle(registryLabel: string, order: PackageRankingOrder) {
  return `${registryLabel} Package Ranking by ${PACKAGE_RANKINGS[order].label}`;
}

/** A count or a sum, whole, with en-US separators. */
export const formatPackageCount = (value: number) => Math.round(value).toLocaleString('en-US');

/** A change with its sign: `+53,051`, `−46,450` (a true minus), `0`. */
export function formatPackageChange(value: number) {
  const rounded = Math.round(value);
  if (rounded === 0) return '0';
  return `${rounded > 0 ? '+' : '−'}${Math.abs(rounded).toLocaleString('en-US')}`;
}

const SHORT = new Intl.NumberFormat('en-US', { notation: 'compact', maximumSignificantDigits: 3 });

/** A change with its sign, short: `+1.12B`, `−46.5K` (a true minus), `+53`, `0`; `formatPackageChange` in full. */
export function formatPackageChangeShort(value: number) {
  const rounded = Math.round(value);
  if (rounded === 0) return '0';
  return `${rounded > 0 ? '+' : '−'}${SHORT.format(Math.abs(rounded))}`;
}

/** A read's or a ranking's date, `November 16, 2026`, in UTC; null when it does not parse. */
const DATE = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export function formatPackageDate(value: unknown): string | null {
  if (typeof value !== 'string' && !(value instanceof Date)) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : DATE.format(date);
}

/** The ranking page a rank is listed on; the first page past the pages the rankings list. */
export function packageRankingPageOf(rank: number) {
  const page = Math.ceil(rank / ITEMS_PER_PAGE);
  return page <= RANKING_MAX_PAGE.package ? page : 1;
}
