import { maskIdOf } from './masked-issue';

/**
 * The browser's mark of the issue the person opened on GitHub from its page: the issue's mask id, when it was opened,
 * and when the hold ends. The page then turns to "Start fixing it" as its main step, and a reload keeps it so. One
 * issue at a time, like the hold; it ends with the hold, or a day after the opening when the hold's end is not known.
 */
export type ReadMark = { id: string; at: string; until: string | null };

const KEY = 'gitranks:issue-read';
const DAY_MS = 24 * 60 * 60 * 1000;

const storage = (): Storage | null => {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
};

/** The issue `id` was opened on GitHub at `at`. */
export function markIssueRead(mark: ReadMark): void {
  const id = maskIdOf(mark.id);
  if (!id || !Number.isFinite(Date.parse(mark.at))) return;
  try {
    storage()?.setItem(KEY, JSON.stringify({ id, at: mark.at, until: mark.until }));
  } catch {
    // A browser that keeps nothing: the page turns for this visit only.
  }
}

/** When the issue `id` was opened on GitHub, while its mark lasts at `now`; null otherwise. A mark past its end is dropped. */
export function issueReadAt(id: string, now: number): string | null {
  let raw: string | null = null;
  try {
    raw = storage()?.getItem(KEY) ?? null;
  } catch {
    return null;
  }
  if (!raw) return null;
  let mark: Partial<ReadMark> | null = null;
  try {
    mark = JSON.parse(raw) as Partial<ReadMark> | null;
  } catch {
    mark = null;
  }
  const at = typeof mark?.at === 'string' ? Date.parse(mark.at) : Number.NaN;
  const until = typeof mark?.until === 'string' ? Date.parse(mark.until) : at + DAY_MS;
  if (Number.isFinite(at) && Number.isFinite(until) && until > now) {
    return maskIdOf(mark?.id) === id ? (mark?.at as string) : null;
  }
  try {
    storage()?.removeItem(KEY);
  } catch {
    // Nothing to drop.
  }
  return null;
}
