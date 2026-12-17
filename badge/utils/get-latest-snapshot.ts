import { isObject } from '@/utils/is-object';

/** One dated entry of a `snapshots` JSON map: values by score or rank name. */
type Snapshot = Record<string, unknown>;

/** The newest entry of a `snapshots` JSON map (keyed by date), or null when it is not a map or has no entry. */
export const getLatestSnapshot = (snapshots: unknown): Snapshot | null => {
  if (!isObject<Record<string, unknown>>(snapshots)) {
    return null;
  }

  const dates = Object.keys(snapshots);
  if (!dates.length) {
    return null;
  }

  // Sort date strings ascending
  const sortedDates = dates.toSorted((a, b) => new Date(a).getTime() - new Date(b).getTime());

  const latest = snapshots[sortedDates.at(-1)!];
  return isObject<Snapshot>(latest) ? latest : null;
};
