import type * as Types from '@/types/generated/graphql';

import type DocumentNode from '@/types/typed-document-node';
export type BuildSettingsFieldsFragment = { __typename?: 'BuildSettings', reminders: boolean };

export type BuildSettingsQueryVariables = Types.Exact<{ [key: string]: never; }>;


export type BuildSettingsQuery = { __typename?: 'Query', buildSettings?: { __typename?: 'BuildSettings', reminders: boolean } | null };

export type SaveBuildSettingsMutationVariables = Types.Exact<{
  input: Types.BuildSettingsInput;
}>;


export type SaveBuildSettingsMutation = { __typename?: 'Mutation', saveBuildSettings: { __typename?: 'BuildSettings', reminders: boolean } };

export const BuildSettingsFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BuildSettingsFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BuildSettings"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"reminders"}}]}}]} as unknown as DocumentNode<BuildSettingsFieldsFragment, unknown>;
export const BuildSettingsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"BuildSettings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"buildSettings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BuildSettingsFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BuildSettingsFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BuildSettings"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"reminders"}}]}}]} as unknown as DocumentNode<BuildSettingsQuery, BuildSettingsQueryVariables>;
export const SaveBuildSettingsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SaveBuildSettings"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"BuildSettingsInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"saveBuildSettings"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BuildSettingsFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BuildSettingsFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BuildSettings"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"reminders"}}]}}]} as unknown as DocumentNode<SaveBuildSettingsMutation, SaveBuildSettingsMutationVariables>;