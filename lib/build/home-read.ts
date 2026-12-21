import type { BuildHome, BuildMine, BuildStart } from './build-mine';
import type { BuildTestFieldsFragment } from './graphql/test.generated';
import { type BuildHomeSide, hasBuildOf } from './home';
import { BUILD_HOME_MINE_PATH, BUILD_PROJECTS_MINE_PATH, buildStartMinePath, buildTestMinePath } from './paths';
import { readBuildZone, zoneSent } from './zone-live';

// In the browser only, from the person's own route: what Build's home reads once the page is up.

/** One key of a JSON answer of one of the person's routes; null on any failure. */
export async function readKeyOrNull<T>(path: string, key: string): Promise<T | null> {
  try {
    const res = await fetch(path, { cache: 'no-store' });
    if (!res.ok) return null;
    const answer = (await res.json()) as Record<string, unknown> | null;
    return (answer?.[key] as T | undefined) ?? null;
  } catch {
    return null;
  }
}

/**
 * The person's side of Home, once the browser's zone is saved when it is new: their home, every build they have and the
 * zone their days are counted in, read together; then the test that waits first, when one does, so the box can say a
 * run in progress or a failed try; and, only for a person with no build, whether an agent of theirs connected, for the
 * landing's main button.
 */
export async function readHomeSide(): Promise<BuildHomeSide> {
  // A zone being saved first: the home's days and the zone are read in it.
  await zoneSent();
  const [home, builds, zone] = await Promise.all([
    readKeyOrNull<BuildHome>(BUILD_HOME_MINE_PATH, 'home'),
    readKeyOrNull<BuildMine[]>(BUILD_PROJECTS_MINE_PATH, 'builds'),
    readBuildZone(),
  ]);
  const side: BuildHomeSide = { home, builds: Array.isArray(builds) ? builds : null, agentConnected: null, zone };
  const waiting = home?.tests?.[0];
  if (waiting) {
    const path = buildTestMinePath(waiting.project.slug, waiting.kind, waiting.language, { plain: true });
    side.test = await readKeyOrNull<BuildTestFieldsFragment>(path, 'test');
  }
  if (home && !hasBuildOf(side)) {
    side.agentConnected = (await readKeyOrNull<BuildStart>(buildStartMinePath(), 'start'))?.agentConnected ?? null;
  }
  return side;
}
