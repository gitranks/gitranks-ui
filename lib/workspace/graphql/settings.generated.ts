import type * as Types from '@/types/generated/graphql';

import type DocumentNode from '@/types/typed-document-node';
export type ContributeGrantFieldsFragment = { __typename?: 'ContributeGrant', connected: boolean, login?: string | null };

export type ContributeGrantQueryVariables = Types.Exact<{ [key: string]: never; }>;


export type ContributeGrantQuery = { __typename?: 'Query', contribute?: { __typename?: 'Contribute', grant?: { __typename?: 'ContributeGrant', connected: boolean, login?: string | null } | null } | null };

export type ContributeProfileLanguagesQueryVariables = Types.Exact<{
  login: Types.Scalars['String']['input'];
  limit?: Types.InputMaybe<Types.Scalars['Int']['input']>;
}>;


export type ContributeProfileLanguagesQuery = { __typename?: 'Query', user?: { __typename?: 'User', sLangs?: Array<{ __typename?: 'UserLanguage', name: string }> | null } | null };

export type NoteProviderInterestMutationVariables = Types.Exact<{
  provider: Types.ContributeComingSoonProvider;
}>;


export type NoteProviderInterestMutation = { __typename?: 'Mutation', noteProviderInterest: boolean };

export type WithdrawProviderInterestMutationVariables = Types.Exact<{
  provider: Types.ContributeComingSoonProvider;
}>;


export type WithdrawProviderInterestMutation = { __typename?: 'Mutation', withdrawProviderInterest: boolean };

export type ContributeProviderInterestsQueryVariables = Types.Exact<{ [key: string]: never; }>;


export type ContributeProviderInterestsQuery = { __typename?: 'Query', contribute?: { __typename?: 'Contribute', providerInterests: Array<Types.ContributeComingSoonProvider> } | null };

export type DeleteContributeDataMutationVariables = Types.Exact<{ [key: string]: never; }>;


export type DeleteContributeDataMutation = { __typename?: 'Mutation', deleteContributeData: { __typename?: 'ContributeDeleteDataResult', deleted: boolean, grantRevoked: boolean } };

export type RevokeGithubGrantMutationVariables = Types.Exact<{ [key: string]: never; }>;


export type RevokeGithubGrantMutation = { __typename?: 'Mutation', revokeGithubGrant: boolean };

export type ContributeEmailSettingsFieldsFragment = { __typename?: 'ContributeEmailSettings', to?: string | null, needsYou: Types.ContributeNeedsYouEmail, ended: boolean, timeZone?: string | null };

export type ContributeEmailSettingsQueryVariables = Types.Exact<{ [key: string]: never; }>;


export type ContributeEmailSettingsQuery = { __typename?: 'Query', contributeEmailSettings?: { __typename?: 'ContributeEmailSettings', to?: string | null, needsYou: Types.ContributeNeedsYouEmail, ended: boolean, timeZone?: string | null } | null };

export type SetContributeEmailSettingsMutationVariables = Types.Exact<{
  needsYou?: Types.InputMaybe<Types.ContributeNeedsYouEmail>;
  ended?: Types.InputMaybe<Types.Scalars['Boolean']['input']>;
  timeZone?: Types.InputMaybe<Types.Scalars['String']['input']>;
}>;


export type SetContributeEmailSettingsMutation = { __typename?: 'Mutation', setContributeEmailSettings: { __typename?: 'ContributeEmailSettings', to?: string | null, needsYou: Types.ContributeNeedsYouEmail, ended: boolean, timeZone?: string | null } };

export const ContributeGrantFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ContributeGrantFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ContributeGrant"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"connected"}},{"kind":"Field","name":{"kind":"Name","value":"login"}}]}}]} as unknown as DocumentNode<ContributeGrantFieldsFragment, unknown>;
export const ContributeEmailSettingsFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ContributeEmailSettingsFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ContributeEmailSettings"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"to"}},{"kind":"Field","name":{"kind":"Name","value":"needsYou"}},{"kind":"Field","name":{"kind":"Name","value":"ended"}},{"kind":"Field","name":{"kind":"Name","value":"timeZone"}}]}}]} as unknown as DocumentNode<ContributeEmailSettingsFieldsFragment, unknown>;
export const ContributeGrantDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ContributeGrant"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contribute"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"grant"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ContributeGrantFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ContributeGrantFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ContributeGrant"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"connected"}},{"kind":"Field","name":{"kind":"Name","value":"login"}}]}}]} as unknown as DocumentNode<ContributeGrantQuery, ContributeGrantQueryVariables>;
export const ContributeProfileLanguagesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ContributeProfileLanguages"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"login"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sLangs"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]} as unknown as DocumentNode<ContributeProfileLanguagesQuery, ContributeProfileLanguagesQueryVariables>;
export const NoteProviderInterestDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"NoteProviderInterest"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"provider"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ContributeComingSoonProvider"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"noteProviderInterest"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"provider"},"value":{"kind":"Variable","name":{"kind":"Name","value":"provider"}}}]}]}}]} as unknown as DocumentNode<NoteProviderInterestMutation, NoteProviderInterestMutationVariables>;
export const WithdrawProviderInterestDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"WithdrawProviderInterest"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"provider"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ContributeComingSoonProvider"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"withdrawProviderInterest"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"provider"},"value":{"kind":"Variable","name":{"kind":"Name","value":"provider"}}}]}]}}]} as unknown as DocumentNode<WithdrawProviderInterestMutation, WithdrawProviderInterestMutationVariables>;
export const ContributeProviderInterestsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ContributeProviderInterests"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contribute"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"providerInterests"}}]}}]}}]} as unknown as DocumentNode<ContributeProviderInterestsQuery, ContributeProviderInterestsQueryVariables>;
export const DeleteContributeDataDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"DeleteContributeData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deleteContributeData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deleted"}},{"kind":"Field","name":{"kind":"Name","value":"grantRevoked"}}]}}]}}]} as unknown as DocumentNode<DeleteContributeDataMutation, DeleteContributeDataMutationVariables>;
export const RevokeGithubGrantDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RevokeGithubGrant"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"revokeGithubGrant"}}]}}]} as unknown as DocumentNode<RevokeGithubGrantMutation, RevokeGithubGrantMutationVariables>;
export const ContributeEmailSettingsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ContributeEmailSettings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contributeEmailSettings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ContributeEmailSettingsFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ContributeEmailSettingsFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ContributeEmailSettings"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"to"}},{"kind":"Field","name":{"kind":"Name","value":"needsYou"}},{"kind":"Field","name":{"kind":"Name","value":"ended"}},{"kind":"Field","name":{"kind":"Name","value":"timeZone"}}]}}]} as unknown as DocumentNode<ContributeEmailSettingsQuery, ContributeEmailSettingsQueryVariables>;
export const SetContributeEmailSettingsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetContributeEmailSettings"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"needsYou"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"ContributeNeedsYouEmail"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"ended"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"timeZone"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setContributeEmailSettings"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"needsYou"},"value":{"kind":"Variable","name":{"kind":"Name","value":"needsYou"}}},{"kind":"Argument","name":{"kind":"Name","value":"ended"},"value":{"kind":"Variable","name":{"kind":"Name","value":"ended"}}},{"kind":"Argument","name":{"kind":"Name","value":"timeZone"},"value":{"kind":"Variable","name":{"kind":"Name","value":"timeZone"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ContributeEmailSettingsFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ContributeEmailSettingsFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ContributeEmailSettings"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"to"}},{"kind":"Field","name":{"kind":"Name","value":"needsYou"}},{"kind":"Field","name":{"kind":"Name","value":"ended"}},{"kind":"Field","name":{"kind":"Name","value":"timeZone"}}]}}]} as unknown as DocumentNode<SetContributeEmailSettingsMutation, SetContributeEmailSettingsMutationVariables>;