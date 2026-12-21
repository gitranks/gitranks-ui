import { doc } from './build.documents';
import * as stepGql from './graphql/step.generated';
import type { BuildAddress, BuildStepMine, BuildStepPage } from './types';

export const BuildStepDocument = doc<{ buildStep: BuildStepPage | null }, { project: string; step: string }>(
  stepGql.BuildStepDocument,
);

export const BuildAddressDocument = doc<
  { buildAddress: BuildAddress | null },
  { project: string; step?: string | null }
>(stepGql.BuildAddressDocument);

export const BuildStepMineDocument = doc<{ buildStepMine: BuildStepMine | null }, { project: string; step: string }>(
  stepGql.BuildStepMineDocument,
);
