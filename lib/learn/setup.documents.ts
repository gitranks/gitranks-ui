import * as setupGql from './graphql/setup.generated';
import type { LearnSetupRead, LearnSetupState, SetupInput } from './setup';
import type DocumentNode from '@/types/typed-document-node';

const doc = <TData, TVariables extends Record<string, unknown> = Record<string, never>>(document: unknown) =>
  document as DocumentNode<TData, TVariables>;

export const LearnSetupOfMineDocument = doc<{ learnSetupOfMine: LearnSetupRead | null }>(
  setupGql.LearnSetupOfMineDocument,
);

export const StartLearnSetupGuessDocument = doc<{ startLearnSetupGuess: LearnSetupState | null }>(
  setupGql.StartLearnSetupGuessDocument,
);

export const SaveLearnSetupDocument = doc<
  { saveLearnSetup: LearnSetupRead | null },
  { setup: SetupInput; onboarding?: boolean }
>(setupGql.SaveLearnSetupDocument);
