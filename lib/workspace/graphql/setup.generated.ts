import type * as Types from '@/types/generated/graphql';

import type DocumentNode from '@/types/typed-document-node';
export type ContributeOpenQueryVariables = Types.Exact<{ [key: string]: never; }>;


export type ContributeOpenQuery = { __typename?: 'Query', contributeOpen: boolean };

export type ContributeSetupQueryVariables = Types.Exact<{ [key: string]: never; }>;


export type ContributeSetupQuery = { __typename?: 'Query', contributeSetup: boolean };

export type ContributeSetupStateQueryVariables = Types.Exact<{ [key: string]: never; }>;


export type ContributeSetupStateQuery = { __typename?: 'Query', contributeSetupState: Types.ContributeSetupState };

export type RetryContributeSetupMutationVariables = Types.Exact<{ [key: string]: never; }>;


export type RetryContributeSetupMutation = { __typename?: 'Mutation', retryContributeSetup: Types.ContributeSetupState };

export type ContributeFirstFetchMutationVariables = Types.Exact<{ [key: string]: never; }>;


export type ContributeFirstFetchMutation = { __typename?: 'Mutation', contributeFirstFetch: boolean };

export type ContributePreviewQueryVariables = Types.Exact<{ [key: string]: never; }>;


export type ContributePreviewQuery = { __typename?: 'Query', contributeSetup: boolean, contributeSetupState: Types.ContributeSetupState, contribute?: { __typename?: 'Contribute', previewAllowed: boolean } | null };

export type ContributeOnboardingQueryVariables = Types.Exact<{ [key: string]: never; }>;


export type ContributeOnboardingQuery = { __typename?: 'Query', contribute?: { __typename?: 'Contribute', contributor?: { __typename?: 'Contributor', onboardedAt?: string | null, onboardedVia?: Types.ContributeOnboardedVia | null } | null } | null };

export type ContributeSignsQueryVariables = Types.Exact<{ [key: string]: never; }>;


export type ContributeSignsQuery = { __typename?: 'Query', contribute?: { __typename?: 'Contribute', contributor?: { __typename?: 'Contributor', contributeOnboardedAt?: string | null, learnOnboardedAt?: string | null } | null } | null };

export type MarkContributeOnboardedMutationVariables = Types.Exact<{ [key: string]: never; }>;


export type MarkContributeOnboardedMutation = { __typename?: 'Mutation', markContributeOnboarded: boolean };

export type ContributeSidesFieldsFragment = { __typename?: 'ContributeSides', contribute: boolean, learn: boolean };

export type ContributeSidesQueryVariables = Types.Exact<{ [key: string]: never; }>;


export type ContributeSidesQuery = { __typename?: 'Query', contribute?: { __typename?: 'Contribute', sides?: { __typename?: 'ContributeSides', contribute: boolean, learn: boolean } | null } | null };

export const ContributeSidesFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ContributeSidesFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ContributeSides"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contribute"}},{"kind":"Field","name":{"kind":"Name","value":"learn"}}]}}]} as unknown as DocumentNode<ContributeSidesFieldsFragment, unknown>;
export const ContributeOpenDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ContributeOpen"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contributeOpen"}}]}}]} as unknown as DocumentNode<ContributeOpenQuery, ContributeOpenQueryVariables>;
export const ContributeSetupDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ContributeSetup"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contributeSetup"}}]}}]} as unknown as DocumentNode<ContributeSetupQuery, ContributeSetupQueryVariables>;
export const ContributeSetupStateDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ContributeSetupState"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contributeSetupState"}}]}}]} as unknown as DocumentNode<ContributeSetupStateQuery, ContributeSetupStateQueryVariables>;
export const RetryContributeSetupDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RetryContributeSetup"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"retryContributeSetup"}}]}}]} as unknown as DocumentNode<RetryContributeSetupMutation, RetryContributeSetupMutationVariables>;
export const ContributeFirstFetchDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ContributeFirstFetch"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contributeFirstFetch"}}]}}]} as unknown as DocumentNode<ContributeFirstFetchMutation, ContributeFirstFetchMutationVariables>;
export const ContributePreviewDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ContributePreview"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contribute"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"previewAllowed"}}]}},{"kind":"Field","name":{"kind":"Name","value":"contributeSetup"}},{"kind":"Field","name":{"kind":"Name","value":"contributeSetupState"}}]}}]} as unknown as DocumentNode<ContributePreviewQuery, ContributePreviewQueryVariables>;
export const ContributeOnboardingDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ContributeOnboarding"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contribute"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contributor"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"onboardedAt"}},{"kind":"Field","name":{"kind":"Name","value":"onboardedVia"}}]}}]}}]}}]} as unknown as DocumentNode<ContributeOnboardingQuery, ContributeOnboardingQueryVariables>;
export const ContributeSignsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ContributeSigns"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contribute"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contributor"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contributeOnboardedAt"}},{"kind":"Field","name":{"kind":"Name","value":"learnOnboardedAt"}}]}}]}}]}}]} as unknown as DocumentNode<ContributeSignsQuery, ContributeSignsQueryVariables>;
export const MarkContributeOnboardedDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"MarkContributeOnboarded"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"markContributeOnboarded"}}]}}]} as unknown as DocumentNode<MarkContributeOnboardedMutation, MarkContributeOnboardedMutationVariables>;
export const ContributeSidesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ContributeSides"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contribute"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sides"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ContributeSidesFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ContributeSidesFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ContributeSides"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contribute"}},{"kind":"Field","name":{"kind":"Name","value":"learn"}}]}}]} as unknown as DocumentNode<ContributeSidesQuery, ContributeSidesQueryVariables>;