/*
 * An ISO time as milliseconds for sorting, with a fixed answer for a missing or unreadable one.
 */

/** The time in milliseconds; `Infinity` when missing or not a time, so it sorts after every known time. */
export const timeOrInfinity = (iso: string | null | undefined) => {
  const time = iso ? Date.parse(iso) : Number.NaN;
  return Number.isFinite(time) ? time : Number.POSITIVE_INFINITY;
};

/** The time in milliseconds; `-Infinity` when missing or not a time, so it sorts before every known time. */
export const timeOrMinusInfinity = (iso: string | null | undefined) => {
  const time = iso ? Date.parse(iso) : Number.NaN;
  return Number.isFinite(time) ? time : Number.NEGATIVE_INFINITY;
};
