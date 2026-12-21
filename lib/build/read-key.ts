import { readPersonalKeyWithin } from '@/lib/personal/read-key';

/** The longest the browser waits for each of the person's reads about Build; a later answer is not known. */
export const BUILD_READ_WAIT_MS = 3_000;

/** `readPersonalKey` within `waitMs`: later, undefined, and the read stops. */
export const readBuildKeyWithin = (path: string, key: string, waitMs = BUILD_READ_WAIT_MS): Promise<unknown> =>
  readPersonalKeyWithin(path, key, waitMs);
