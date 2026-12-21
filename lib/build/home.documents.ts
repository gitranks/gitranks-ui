import { doc } from './build.documents';
import * as homeGql from './graphql/home.generated';
import type { BuildHome } from './types';

export const BuildHomeDocument = doc<{ buildHome: BuildHome | null }>(homeGql.BuildHomeDocument);
