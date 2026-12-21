import { doc } from './build.documents';
import * as projectsGql from './graphql/projects.generated';
import type { BuildMine, BuildProjectCard } from './types';

export const BuildProjectsDocument = doc<{ buildProjects: BuildProjectCard[] }>(projectsGql.BuildProjectsDocument);

export const BuildProjectsMineDocument = doc<{ buildProjectsMine: BuildMine[] | null }>(
  projectsGql.BuildProjectsMineDocument,
);
