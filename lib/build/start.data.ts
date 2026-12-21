import 'server-only';

import { type BuildStart, buildMineOf } from './build-mine';
import { BuildStartDocument } from './graphql/projects.generated';
import { isBuildProjectSlug } from './paths';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';

/**
 * The start flow's state for the signed-in person, for one project or none: null for
 * a project slug no project can have, and on any failure. Never kept: the page reads it again while it waits. A build
 * that cannot be read is null too, never "no build": the page would ask to start one again and wait for it for good.
 */
export async function loadBuildStart(githubLogin: string, project: string | null): Promise<BuildStart | null> {
  if (project !== null && !isBuildProjectSlug(project)) return null;
  try {
    const { buildStart } = await graphqlDirect(BuildStartDocument, { project }, { source: 'ssr', githubLogin });
    if (!buildStart) return null;
    const build = buildStart.build ? buildMineOf(buildStart.build) : null;
    return buildStart.build && !build ? null : { ...buildStart, build };
  } catch {
    return null;
  }
}
