import type * as Types from '@/types/generated/graphql';

import type DocumentNode from '@/types/typed-document-node';
export type ContributeFlowLanguagesQueryVariables = Types.Exact<{ [key: string]: never; }>;


export type ContributeFlowLanguagesQuery = { __typename?: 'Query', contributeProfileLanguages: Array<Types.ContributeLanguage> };


export const ContributeFlowLanguagesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ContributeFlowLanguages"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contributeProfileLanguages"}}]}}]} as unknown as DocumentNode<ContributeFlowLanguagesQuery, ContributeFlowLanguagesQueryVariables>;