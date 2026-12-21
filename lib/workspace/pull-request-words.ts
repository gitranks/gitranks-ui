/** `today`, or `on 21 Nov`, in UTC. */
export function onDayOf(iso: string | null | undefined, now: Date): string {
  const date = iso ? new Date(iso) : null;
  if (!date || Number.isNaN(date.getTime())) return '';
  const day = (value: Date) => value.toISOString().slice(0, 10);
  if (day(date) === day(now)) return 'today';
  return `on ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })}`;
}

export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** A day after words, `on 21 Nov` or `today` with its space; nothing when the day is not known, so no gap is left. */
export const dayAfter = (iso: string | null | undefined, now: Date) => {
  const day = onDayOf(iso, now);
  return day ? ` ${day}` : '';
};

/** `a, b and c`. */
export const listOf = (parts: string[]) =>
  parts.length < 2 ? (parts[0] ?? '') : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
