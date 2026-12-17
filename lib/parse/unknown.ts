/*
 * Reading a value of unknown shape (an API's JSON): a plain object, a text or a count, with a fixed answer for anything
 * else. Each holds one behaviour; a reader that differs in any output keeps its own name.
 */

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/** A plain object (not an array, not null); null for anything else. */
export const recordOrNull = (value: unknown): Record<string, unknown> | null => (isRecord(value) ? value : null);

/** A plain object (not an array, not null); an empty object for anything else. */
export const recordOrEmpty = (value: unknown): Record<string, unknown> => (isRecord(value) ? value : {});

/** A string with more than whitespace, as it is (not trimmed); null for anything else. */
export const nonBlankText = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value : null;

/** Any string, the empty one included; null for anything else. */
export const stringOrNull = (value: unknown): string | null => (typeof value === 'string' ? value : null);

/** An integer above zero; null for anything else. */
export const positiveIntOrNull = (value: unknown): number | null =>
  typeof value === 'number' && Number.isInteger(value) && value > 0 ? value : null;

/** A finite number rounded down, at least zero; zero for anything else. */
export const countOrZero = (value: unknown): number =>
  typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
