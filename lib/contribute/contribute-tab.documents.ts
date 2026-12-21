import * as contributeTabGql from './graphql/contribute-tab.generated';
import type DocumentNode from '@/types/typed-document-node';

/** The person's pull requests through GitRanks, both products: how many were merged, and in how many projects. */
export type ContributeHomeTotals = { merged: number; reposHelped: number };

export const ContributeTabTotalsDocument = contributeTabGql.ContributeTabTotalsDocument as unknown as DocumentNode<{
  contributeContributions: { totals: Partial<ContributeHomeTotals> | null } | null;
}>;
