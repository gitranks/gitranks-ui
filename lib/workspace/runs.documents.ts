import * as runsGql from './graphql/runs.generated';
import type { ContributeRunsFilter, ContributeRunsPage } from './runs';
import type DocumentNode from '@/types/typed-document-node';

export const ContributeRunsDocument = runsGql.ContributeRunsDocument as unknown as DocumentNode<
  { contributeRuns: ContributeRunsPage | null },
  { filter?: ContributeRunsFilter; offset?: number; first?: number }
>;
