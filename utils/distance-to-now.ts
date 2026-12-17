import { formatDistanceToNow } from 'date-fns';

/**
 * How long ago a date was, in words ("about 10 years"), or null when the date is unknown or unreadable. The API sends
 * null for a date it does not know; read as a date that is the epoch, so it is never passed on.
 */
export function distanceToNow(date: string | number | Date | null | undefined, options?: { addSuffix?: boolean }) {
  if (date === null || date === undefined || date === '') return null;
  const time = new Date(date).getTime();
  if (!Number.isFinite(time) || time <= 0) return null;
  return formatDistanceToNow(time, options);
}
