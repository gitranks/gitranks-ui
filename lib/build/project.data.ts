import 'server-only';

import { cacheLife, cacheTag } from 'next/cache';

import { type BuildProjectMine, buildMinesOf } from './build-mine';
import {
  BuildProjectDocument,
  BuildProjectMineDocument,
  type BuildProjectPageFieldsFragment,
} from './graphql/projects.generated';
import { BUILD_PROJECTS_TAG, buildProjectTag, isBuildProjectSlug } from './paths';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';

/*
 * A project's page in two layers, as the list (`projects.data.ts`): the public one cached and never throwing, the
 * personal one never kept.
 */

/**
 * A live project, whole; null when the slug is not one, and on a failed read. Kept for hours under the project's tag
 * and the list's (its next projects are cards of the list); a null only for minutes.
 */
export async function loadBuildProject(slug: string): Promise<BuildProjectPageFieldsFragment | null> {
  'use cache';
  cacheTag(buildProjectTag(slug), BUILD_PROJECTS_TAG);
  if (!isBuildProjectSlug(slug)) {
    cacheLife('hours');
    return null;
  }
  let project: BuildProjectPageFieldsFragment | null = null;
  try {
    const { buildProject } = await graphqlDirect(BuildProjectDocument, { slug }, { source: 'ssr' });
    project = buildProject ?? null;
  } catch {
    project = null;
  }
  if (project) cacheLife('hours');
  else cacheLife('minutes');
  return project;
}

/** The signed-in person's side of a project: null on any failure. Never kept. */
export async function loadBuildProjectMine(slug: string, githubLogin: string): Promise<BuildProjectMine | null> {
  if (!isBuildProjectSlug(slug)) return null;
  try {
    const { buildProjectMine } = await graphqlDirect(
      BuildProjectMineDocument,
      { slug },
      { source: 'ssr', githubLogin },
    );
    return buildProjectMine ? { ...buildProjectMine, builds: buildMinesOf(buildProjectMine.builds) } : null;
  } catch {
    return null;
  }
}
