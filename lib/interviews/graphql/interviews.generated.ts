import type * as Types from '@/types/generated/graphql';

import type DocumentNode from '@/types/typed-document-node';
export type InterviewsOpenQueryVariables = Types.Exact<{ [key: string]: never; }>;


export type InterviewsOpenQuery = { __typename?: 'Query', interviewsOpen: boolean };

export type InterviewsOpenToEveryoneQueryVariables = Types.Exact<{ [key: string]: never; }>;


export type InterviewsOpenToEveryoneQuery = { __typename?: 'Query', interviewsOpenToEveryone: boolean };

export type InterviewsBarFieldsFragment = { __typename?: 'InterviewsBar', mine: boolean };

export type InterviewsBarQueryVariables = Types.Exact<{ [key: string]: never; }>;


export type InterviewsBarQuery = { __typename?: 'Query', interviewsBar?: { __typename?: 'InterviewsBar', mine: boolean } | null };

export type InterviewLogoQueryVariables = Types.Exact<{
  company: Types.Scalars['String']['input'];
  size: Types.Scalars['Int']['input'];
}>;


export type InterviewLogoQuery = { __typename?: 'Query', interviewLogo?: string | null };

export type InterviewAddressFieldsFragment = { __typename?: 'InterviewAddress', state: Types.InterviewAddressState, to?: string | null };

export type InterviewAddressQueryVariables = Types.Exact<{
  company: Types.Scalars['String']['input'];
  plan?: Types.InputMaybe<Types.Scalars['String']['input']>;
}>;


export type InterviewAddressQuery = { __typename?: 'Query', interviewAddress: { __typename?: 'InterviewAddress', state: Types.InterviewAddressState, to?: string | null } };

export const InterviewsBarFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"InterviewsBarFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InterviewsBar"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"mine"}}]}}]} as unknown as DocumentNode<InterviewsBarFieldsFragment, unknown>;
export const InterviewAddressFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"InterviewAddressFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InterviewAddress"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"to"}}]}}]} as unknown as DocumentNode<InterviewAddressFieldsFragment, unknown>;
export const InterviewsOpenDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"InterviewsOpen"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"interviewsOpen"}}]}}]} as unknown as DocumentNode<InterviewsOpenQuery, InterviewsOpenQueryVariables>;
export const InterviewsOpenToEveryoneDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"InterviewsOpenToEveryone"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"interviewsOpenToEveryone"}}]}}]} as unknown as DocumentNode<InterviewsOpenToEveryoneQuery, InterviewsOpenToEveryoneQueryVariables>;
export const InterviewsBarDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"InterviewsBar"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"interviewsBar"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"InterviewsBarFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"InterviewsBarFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InterviewsBar"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"mine"}}]}}]} as unknown as DocumentNode<InterviewsBarQuery, InterviewsBarQueryVariables>;
export const InterviewLogoDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"InterviewLogo"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"company"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"size"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"interviewLogo"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"company"},"value":{"kind":"Variable","name":{"kind":"Name","value":"company"}}},{"kind":"Argument","name":{"kind":"Name","value":"size"},"value":{"kind":"Variable","name":{"kind":"Name","value":"size"}}}]}]}}]} as unknown as DocumentNode<InterviewLogoQuery, InterviewLogoQueryVariables>;
export const InterviewAddressDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"InterviewAddress"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"company"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"plan"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"interviewAddress"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"company"},"value":{"kind":"Variable","name":{"kind":"Name","value":"company"}}},{"kind":"Argument","name":{"kind":"Name","value":"plan"},"value":{"kind":"Variable","name":{"kind":"Name","value":"plan"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"InterviewAddressFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"InterviewAddressFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InterviewAddress"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"to"}}]}}]} as unknown as DocumentNode<InterviewAddressQuery, InterviewAddressQueryVariables>;