/**
 * One dated entry of a `snapshots` JSON map: values by score name. Unchecked, as it has always been read (a malformed
 * value reaches the badge as it is); kept as it is here, since narrowing it changes what a badge shows.
 */
type Snapshot = Partial<Record<string, number>>;

export const getLatestSnapshot = (snapshots: unknown): Snapshot | null => {
  if (!snapshots || typeof snapshots !== 'object') {
    return null;
  }

  const map = snapshots as Record<string, Snapshot>;
  const dates = Object.keys(map);
  if (!dates.length) {
    return null;
  }

  // Sort date strings ascending
  const sortedDates = dates.toSorted((a, b) => new Date(a).getTime() - new Date(b).getTime());

  const latestDate = sortedDates.at(-1);
  return latestDate ? map[latestDate] : null;
};
