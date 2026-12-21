import { doc } from './build.documents';
import * as projectsGql from './graphql/projects.generated';
import type { BuildProjectMine, BuildProjectPage } from './types';

export const BuildProjectDocument = doc<{ buildProject: BuildProjectPage | null }, { slug: string }>(
  projectsGql.BuildProjectDocument,
);

export const BuildProjectMineDocument = doc<{ buildProjectMine: BuildProjectMine | null }, { slug: string }>(
  projectsGql.BuildProjectMineDocument,
);
