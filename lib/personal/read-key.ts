/*
 * How the browser reads the signed-in person's own data: one key of a personal route's JSON answer, never kept, within
 * a wait.
 */

/** One key of the JSON answer of one of the person's routes; undefined on any failure. */
export async function readPersonalKey(path: string, key: string, signal?: AbortSignal): Promise<unknown> {
  try {
    const res = await fetch(path, { cache: 'no-store', ...(signal ? { signal } : {}) });
    if (!res.ok) return undefined;
    return ((await res.json()) as Record<string, unknown> | null)?.[key];
  } catch {
    return undefined;
  }
}

/** `readPersonalKey` within `waitMs`: later, undefined, and the read stops. */
export async function readPersonalKeyWithin(path: string, key: string, waitMs: number): Promise<unknown> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<undefined>((resolve) => {
    timer = setTimeout(() => {
      controller.abort();
      resolve(undefined);
    }, waitMs);
  });
  try {
    return await Promise.race([readPersonalKey(path, key, controller.signal), late]);
  } finally {
    clearTimeout(timer);
  }
}
