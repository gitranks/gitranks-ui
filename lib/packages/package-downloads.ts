import { monthBefore, monthLong, monthName, monthOfDay, monthShort } from '@/lib/packages/downloads-month';
import type { PackageDownloadsFieldsFragment, PackageDownloadsPointFieldsFragment } from '@/types/generated/operations';

/** "October 2026": the month a history point or a day is in. */
export const formatMonth = (value: string) => monthLong(monthOfDay(value)) ?? '';

/** A change in whole percent, `null` without a base to set it against. */
export function percentChange(current: number, previous: number | null | undefined): number | null {
  if (previous === null || previous === undefined || !(previous > 0)) {
    return null;
  }
  return Math.round(((current - previous) / previous) * 100);
}

const sumOf = (points: readonly PackageDownloadsPointFieldsFragment[]) =>
  points.reduce((sum, { downloads }) => sum + downloads, 0);

/**
 * The history's whole months, oldest first, up to the month the counts name (`downloads.month`): a point after it is
 * never shown under that month's label.
 */
function monthsOf(
  downloads: Pick<PackageDownloadsFieldsFragment, 'month' | 'months'>,
): PackageDownloadsPointFieldsFragment[] {
  const months = downloads.months ?? [];
  const last = downloads.month?.month;
  return last ? months.filter((point) => (monthOfDay(point.start) ?? '') <= last) : months;
}

/**
 * Year over year, as the page and the badges say it, in whole percent: the last 12 whole months against the 12 before.
 * `null` until the history reaches back that far.
 */
export function yearOverYearChange(downloads: Pick<PackageDownloadsFieldsFragment, 'month' | 'months'>): number | null {
  const months = monthsOf(downloads);
  return months.length >= 24 ? percentChange(sumOf(months.slice(-12)), sumOf(months.slice(-24, -12))) : null;
}

/**
 * The month's downloads per GitHub star of the repository that publishes the package, as the page and the badges say
 * it; `null` without a repository with stars.
 */
export function downloadsPerStar(
  downloads: Pick<PackageDownloadsFieldsFragment, 'perStar'> | null | undefined,
  repo: { stars: number } | null | undefined,
): number | null {
  const perStar = downloads?.perStar;
  return perStar !== null && perStar !== undefined && Number.isFinite(perStar) && repo && repo.stars > 0
    ? perStar
    : null;
}

/** "↑16%", "↓3%", "0%". */
export const changeText = (change: number) => (change > 0 ? `↑${change}%` : change < 0 ? `↓${-change}%` : '0%');

/** One change of the month against an earlier one: its percent and what it is against ("vs October"). */
export type DownloadsChange = { change: number; against: string };

/** What the Downloads card shows: the month's total, its label, its changes and its line. */
export type DownloadsPeriod = {
  total: number;
  /** "in November 2026". */
  label: string;
  changes: DownloadsChange[];
  /** The line under it, oldest first. */
  series: PackageDownloadsPointFieldsFragment[];
};

/**
 * The Downloads card's month: the newest whole month counted, against the month before ("vs October") and the same
 * month a year before ("vs November 2025", from the months series). `null` before the first month is read; a change
 * whose base is missing is left out.
 */
export function monthPeriodOf(
  downloads: Pick<PackageDownloadsFieldsFragment, 'month' | 'months'>,
): DownloadsPeriod | null {
  const month = downloads.month;
  const label = monthLong(month?.month);
  if (!month || !label) {
    return null;
  }

  const months = monthsOf(downloads);
  const changes: DownloadsChange[] = [];
  const before = percentChange(month.count, month.prev);
  const beforeName = monthName(monthBefore(month.month));
  if (before !== null && beforeName) {
    changes.push({ change: before, against: `vs ${beforeName}` });
  }
  const yearAgoMonth = monthBefore(month.month, 12);
  const yearAgo = months.find((point) => monthOfDay(point.start) === yearAgoMonth);
  const yearChange = yearAgo ? percentChange(month.count, yearAgo.downloads) : null;
  if (yearChange !== null) {
    changes.push({ change: yearChange, against: `vs ${monthLong(yearAgoMonth)}` });
  }

  return { total: month.count, label: `in ${label}`, changes, series: months.slice(-12) };
}

/** What the Downloads history shows: its points, their total, and what the total covers. */
export type DownloadsHistory = {
  /** The last 12 months, oldest first. */
  points: PackageDownloadsPointFieldsFragment[];
  total: number;
  /** "in the 12 months to November 2026", "since October 2026", "in October 2026". */
  totalLabel: string;
  /** "Dec 2025 – Nov 2026"; `null` without a point. */
  range: string | null;
};

/**
 * A package's downloads by calendar month over the last year: the last 12 months, or the months read so far when the
 * history is shorter (it starts at the first month read).
 */
export function downloadsHistoryOf(
  downloads: Pick<PackageDownloadsFieldsFragment, 'month' | 'months'>,
): DownloadsHistory {
  const points = monthsOf(downloads).slice(-12);
  const first = points[0];
  const last = points.at(-1);
  const lastMonth = last ? monthOfDay(last.start) : null;
  const totalLabel =
    !first || !last
      ? 'in the last 12 months'
      : points.length >= 12
        ? `in the 12 months to ${formatMonth(last.start)}`
        : points.length === 1
          ? `in ${formatMonth(first.start)}`
          : `since ${formatMonth(first.start)}`;
  const range =
    first && last
      ? points.length === 1
        ? monthShort(lastMonth)
        : `${monthShort(monthOfDay(first.start))} – ${monthShort(lastMonth)}`
      : null;
  return { points, total: sumOf(points), totalLabel, range };
}

/** A package's downloads over the last 12 whole months; `null` until the history holds 12 of them. */
export function yearOfDownloads(downloads: Pick<PackageDownloadsFieldsFragment, 'month' | 'months'>): number | null {
  const months = monthsOf(downloads);
  return months.length >= 12 ? sumOf(months.slice(-12)) : null;
}
