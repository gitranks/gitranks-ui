import { doc } from './build.documents';
import * as homeGql from './graphql/home.generated';
import type { BuildMineList } from './types';

export const BuildMineDocument = doc<{ buildMine: BuildMineList | null }>(homeGql.BuildMineDocument);

export const RemoveBuildDocument = doc<{ removeBuild: boolean | null }, { build: string }>(homeGql.RemoveBuildDocument);
