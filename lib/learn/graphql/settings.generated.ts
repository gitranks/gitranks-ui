import type * as Types from '@/types/generated/graphql';

import type DocumentNode from '@/types/typed-document-node';
export type LearnEmailSettingsFieldsFragment = { __typename?: 'LearnEmailSettings', lessonsToRepeat: boolean, timeZone: string, timeZoneBy: Types.LearnTimeZoneBy };

export type LearnEmailSettingsQueryVariables = Types.Exact<{ [key: string]: never; }>;


export type LearnEmailSettingsQuery = { __typename?: 'Query', learnEmailSettings?: { __typename?: 'LearnEmailSettings', lessonsToRepeat: boolean, timeZone: string, timeZoneBy: Types.LearnTimeZoneBy } | null };

export type SaveLearnEmailSettingsMutationVariables = Types.Exact<{
  settings: Types.LearnEmailSettingsInput;
}>;


export type SaveLearnEmailSettingsMutation = { __typename?: 'Mutation', saveLearnEmailSettings?: { __typename?: 'LearnEmailSettings', lessonsToRepeat: boolean, timeZone: string, timeZoneBy: Types.LearnTimeZoneBy } | null };

export type LearnIssuesEmailSettingsQueryVariables = Types.Exact<{ [key: string]: never; }>;


export type LearnIssuesEmailSettingsQuery = { __typename?: 'Query', learnEmailSettings?: { __typename?: 'LearnEmailSettings', newIssues: boolean, newIssuesCover?: Types.LearnQueueCover | null } | null };

export type LearnLessonIssuesEmailSettingsQueryVariables = Types.Exact<{ [key: string]: never; }>;


export type LearnLessonIssuesEmailSettingsQuery = { __typename?: 'Query', learnEmailSettings?: { __typename?: 'LearnEmailSettings', lessonIssues?: boolean | null, lessonIssuesAsked?: Array<string> | null } | null };

export const LearnEmailSettingsFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"LearnEmailSettingsFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"LearnEmailSettings"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"lessonsToRepeat"}},{"kind":"Field","name":{"kind":"Name","value":"timeZone"}},{"kind":"Field","name":{"kind":"Name","value":"timeZoneBy"}}]}}]} as unknown as DocumentNode<LearnEmailSettingsFieldsFragment, unknown>;
export const LearnEmailSettingsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"LearnEmailSettings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"learnEmailSettings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"LearnEmailSettingsFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"LearnEmailSettingsFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"LearnEmailSettings"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"lessonsToRepeat"}},{"kind":"Field","name":{"kind":"Name","value":"timeZone"}},{"kind":"Field","name":{"kind":"Name","value":"timeZoneBy"}}]}}]} as unknown as DocumentNode<LearnEmailSettingsQuery, LearnEmailSettingsQueryVariables>;
export const SaveLearnEmailSettingsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SaveLearnEmailSettings"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"settings"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LearnEmailSettingsInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"saveLearnEmailSettings"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"settings"},"value":{"kind":"Variable","name":{"kind":"Name","value":"settings"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"LearnEmailSettingsFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"LearnEmailSettingsFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"LearnEmailSettings"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"lessonsToRepeat"}},{"kind":"Field","name":{"kind":"Name","value":"timeZone"}},{"kind":"Field","name":{"kind":"Name","value":"timeZoneBy"}}]}}]} as unknown as DocumentNode<SaveLearnEmailSettingsMutation, SaveLearnEmailSettingsMutationVariables>;
export const LearnIssuesEmailSettingsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"LearnIssuesEmailSettings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"learnEmailSettings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"newIssues"}},{"kind":"Field","name":{"kind":"Name","value":"newIssuesCover"}}]}}]}}]} as unknown as DocumentNode<LearnIssuesEmailSettingsQuery, LearnIssuesEmailSettingsQueryVariables>;
export const LearnLessonIssuesEmailSettingsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"LearnLessonIssuesEmailSettings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"learnEmailSettings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"lessonIssues"}},{"kind":"Field","name":{"kind":"Name","value":"lessonIssuesAsked"}}]}}]}}]} as unknown as DocumentNode<LearnLessonIssuesEmailSettingsQuery, LearnLessonIssuesEmailSettingsQueryVariables>;