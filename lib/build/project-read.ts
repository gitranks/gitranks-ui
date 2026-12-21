import type { BuildProjectMine } from './build-mine';
import { buildProjectMinePath } from './paths';

// In the browser only, from the person's own route: what a project's page reads once the page is up.

/** The person's side of a project from its route; null when there is none, and on any failure. */
export async function readProjectMine(slug: string): Promise<BuildProjectMine | null> {
  try {
    const res = await fetch(buildProjectMinePath(slug), { cache: 'no-store' });
    if (!res.ok) return null;
    const { mine } = (await res.json()) as { mine?: BuildProjectMine | null };
    // Only a whole side is drawn: a part of one would mark the page wrong.
    if (!mine || !Array.isArray(mine.builds) || typeof mine.agentConnected !== 'boolean') return null;
    return { ...mine, say: typeof mine.say === 'string' ? mine.say : '' };
  } catch {
    return null;
  }
}
