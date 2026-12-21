import { doc } from './build.documents';
import * as projectsGql from './graphql/projects.generated';
import type { BuildStart } from './types';

export const BuildStartDocument = doc<{ buildStart: BuildStart | null }, { project?: string | null }>(
  projectsGql.BuildStartDocument,
);
