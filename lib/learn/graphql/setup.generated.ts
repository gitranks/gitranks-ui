import type * as Types from '@/types/generated/graphql';

import type DocumentNode from '@/types/typed-document-node';
export type LearnSetupFieldsFragment = { __typename?: 'LearnSetup', state: Types.LearnSetupState, mainLanguage?: string | null, otherLanguages: Array<string>, level?: number | null, guessed: Array<string> };

export type LearnSetupOfMineQueryVariables = Types.Exact<{ [key: string]: never; }>;


export type LearnSetupOfMineQuery = { __typename?: 'Query', learnSetupOfMine?: { __typename?: 'LearnSetup', state: Types.LearnSetupState, mainLanguage?: string | null, otherLanguages: Array<string>, level?: number | null, guessed: Array<string> } | null };

export type StartLearnSetupGuessMutationVariables = Types.Exact<{ [key: string]: never; }>;


export type StartLearnSetupGuessMutation = { __typename?: 'Mutation', startLearnSetupGuess?: Types.LearnSetupState | null };

export type SaveLearnSetupMutationVariables = Types.Exact<{
  setup: Types.LearnSetupInput;
  onboarding?: Types.InputMaybe<Types.Scalars['Boolean']['input']>;
}>;


export type SaveLearnSetupMutation = { __typename?: 'Mutation', saveLearnSetup?: { __typename?: 'LearnSetup', state: Types.LearnSetupState, mainLanguage?: string | null, otherLanguages: Array<string>, level?: number | null, guessed: Array<string> } | null };

export const LearnSetupFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"LearnSetupFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"LearnSetup"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"mainLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"otherLanguages"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"guessed"}}]}}]} as unknown as DocumentNode<LearnSetupFieldsFragment, unknown>;
export const LearnSetupOfMineDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"LearnSetupOfMine"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"learnSetupOfMine"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"LearnSetupFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"LearnSetupFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"LearnSetup"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"mainLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"otherLanguages"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"guessed"}}]}}]} as unknown as DocumentNode<LearnSetupOfMineQuery, LearnSetupOfMineQueryVariables>;
export const StartLearnSetupGuessDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"StartLearnSetupGuess"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"startLearnSetupGuess"}}]}}]} as unknown as DocumentNode<StartLearnSetupGuessMutation, StartLearnSetupGuessMutationVariables>;
export const SaveLearnSetupDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SaveLearnSetup"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"setup"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LearnSetupInput"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"onboarding"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"saveLearnSetup"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"setup"},"value":{"kind":"Variable","name":{"kind":"Name","value":"setup"}}},{"kind":"Argument","name":{"kind":"Name","value":"onboarding"},"value":{"kind":"Variable","name":{"kind":"Name","value":"onboarding"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"LearnSetupFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"LearnSetupFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"LearnSetup"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"mainLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"otherLanguages"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"guessed"}}]}}]} as unknown as DocumentNode<SaveLearnSetupMutation, SaveLearnSetupMutationVariables>;