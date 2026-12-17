import { readPersonalKey, readPersonalKeyWithin } from '@/lib/personal/read-key';

/*
 * How the browser reads the signed-in person's side of Interviews: one key of a personal route's JSON answer, never
 * kept, within a wait.
 */

/** The longest the browser waits for each of the person's reads about Interviews; a later answer is not known. */
export const INTERVIEWS_READ_WAIT_MS = 3_000;

/** One key of the JSON answer of one of the person's routes; undefined on any failure. */
export const readInterviewsKey = readPersonalKey;

/** `readInterviewsKey` within `waitMs`: later, undefined, and the read stops. */
export const readInterviewsKeyWithin = (
  path: string,
  key: string,
  waitMs = INTERVIEWS_READ_WAIT_MS,
): Promise<unknown> => readPersonalKeyWithin(path, key, waitMs);
