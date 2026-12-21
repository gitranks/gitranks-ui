import { doc } from './build.documents';
import * as settingsGql from './graphql/settings.generated';
import type { BuildSettings } from './types';

export const BuildSettingsDocument = doc<{ buildSettings: BuildSettings | null }>(settingsGql.BuildSettingsDocument);

export const SaveBuildSettingsDocument = doc<{ saveBuildSettings: BuildSettings }, { input: BuildSettings }>(
  settingsGql.SaveBuildSettingsDocument,
);
