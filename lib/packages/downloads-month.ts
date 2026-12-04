/**
 * How the site names a month of downloads and the dates around it: the month a count is of ("November 2026"), when the
 * next month's counts arrive, and when dependents were read and are read next. Every date comes from the API's fields
 * (a count's `month`, a `nextAt`), never from the calendar; `now` only decides whether a date has passed.
 */

const MONTH_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])$/;

const LONG = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const SHORT = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const NAME = new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'UTC' });
const DAY = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const DAY_NO_YEAR = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'long', timeZone: 'UTC' });

/** Whether a value is a month as the API writes it: `2026-11`. */
export const isDownloadsMonth = (value: unknown): value is string =>
  typeof value === 'string' && MONTH_PATTERN.test(value);

/** The first day of a month (`2026-11`), in UTC; `null` for any other text. */
function startOf(month: string | null | undefined): Date | null {
  const match = month ? MONTH_PATTERN.exec(month) : null;
  return match ? new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, 1)) : null;
}

/** The month `back` months before (`2026-11`, 1 → `2026-10`); `null` for a value that is no month. */
export function monthBefore(month: string | null | undefined, back = 1): string | null {
  const start = startOf(month);
  if (!start) return null;
  const date = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() - back, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

/** "November 2026"; `null` for a value that is no month. */
export const monthLong = (month: string | null | undefined) => {
  const start = startOf(month);
  return start ? LONG.format(start) : null;
};

/** "Nov 2026", for a column's head and a badge; `null` for a value that is no month. */
export const monthShort = (month: string | null | undefined) => {
  const start = startOf(month);
  return start ? SHORT.format(start) : null;
};

/** "November", without its year; `null` for a value that is no month. */
export const monthName = (month: string | null | undefined) => {
  const start = startOf(month);
  return start ? NAME.format(start) : null;
};

/** The month a history point's first day (`2026-11-01T00:00:00.000Z`) is in: `2026-11`; `null` when it does not parse. */
export function monthOfDay(value: string | null | undefined): string | null {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return null;
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

/** A date as the API sends it, or `null` when there is none or it does not parse. */
function dateOf(value: unknown): Date | null {
  if (typeof value !== 'string' && !(value instanceof Date)) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** "November 16, 2026", in UTC; `null` when there is no date. */
export const formatReadDay = (value: unknown) => {
  const date = dateOf(value);
  return date ? DAY.format(date) : null;
};

/**
 * "Next update January 3, 2027": when the next month's counts arrive; "Next update in progress" once that date has
 * passed (the month is being read). `null` without a date, as for a registry with no month yet.
 */
export function downloadsNextUpdateText(nextAt: unknown, now: Date): string | null {
  const next = dateOf(nextAt);
  if (!next) return null;
  return next.getTime() > now.getTime() ? `Next update ${DAY.format(next)}` : 'Next update in progress';
}

/**
 * "Read November 16, 2026 · Next read starts December 17": when the dependents were read and when the next read starts,
 * the next read's year said only where it is not the read's. "Next read in progress" when there is no next date (a
 * read runs) or it has passed. Without a read date, the next read alone.
 */
export function dependentsReadText(readAt: unknown, nextAt: unknown, now: Date): string {
  const read = dateOf(readAt);
  const next = dateOf(nextAt);
  const nextText =
    next && next.getTime() > now.getTime()
      ? `Next read starts ${(next.getUTCFullYear() === (read ?? now).getUTCFullYear() ? DAY_NO_YEAR : DAY).format(next)}`
      : 'Next read in progress';
  return read ? `Read ${DAY.format(read)} · ${nextText}` : nextText;
}
