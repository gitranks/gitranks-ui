import type { LearnBarRead } from './learn-bar';

// In the browser only, from the person's own route: what Learn's bar reads once the page is up.

/** Where the browser reads Learn's bar for the signed-in person. */
export const LEARN_BAR_PATH = '/api/me/learn/bar';

/** The person's bar as the API answers it; none on any failure. */
export async function readLearnBar(): Promise<LearnBarRead | null> {
  try {
    const res = await fetch(LEARN_BAR_PATH, { cache: 'no-store' });
    if (!res.ok) return null;
    return ((await res.json()) as { bar?: LearnBarRead | null }).bar ?? null;
  } catch {
    return null;
  }
}
