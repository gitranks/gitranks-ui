import type * as Types from '@/types/generated/graphql';

import type DocumentNode from '@/types/typed-document-node';
export type ContributeTabTotalsQueryVariables = Types.Exact<{ [key: string]: never; }>;


export type ContributeTabTotalsQuery = { __typename?: 'Query', contributeContributions?: { __typename?: 'ContributeContributions', totals: { __typename?: 'ContributeContributionTotals', merged: number, reposHelped: number } } | null };


export const ContributeTabTotalsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ContributeTabTotals"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contributeContributions"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"1"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"totals"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"merged"}},{"kind":"Field","name":{"kind":"Name","value":"reposHelped"}}]}}]}}]}}]} as unknown as DocumentNode<ContributeTabTotalsQuery, ContributeTabTotalsQueryVariables>;