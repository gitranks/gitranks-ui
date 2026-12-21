import type { BuildMineList } from './build-mine';
import { mineListOf } from './mine';
import { BUILD_MINE_MINE_PATH } from './paths';

// In the browser only, from the person's own route: what My builds reads once the page is up.

/** The person's builds from their route; null on any failure (signed out, or an API that does not know it). */
export async function readBuildMine(): Promise<BuildMineList | null> {
  try {
    const res = await fetch(BUILD_MINE_MINE_PATH, { cache: 'no-store' });
    if (!res.ok) return null;
    return mineListOf(((await res.json()) as { mine?: unknown }).mine);
  } catch {
    return null;
  }
}
