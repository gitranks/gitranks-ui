import type { LearnCheck, LearnKnownSaved } from './check';
import * as checkGql from './graphql/check.generated';
import type DocumentNode from '@/types/typed-document-node';

const doc = <TData, TVariables extends Record<string, unknown> = Record<string, never>>(document: unknown) =>
  document as DocumentNode<TData, TVariables>;

export const LearnCheckDocument = doc<{ learnCheck: LearnCheck | null }, { course: string }>(
  checkGql.LearnCheckDocument,
);

export const AnswerLearnCheckDocument = doc<
  { answerLearnCheck: boolean | null },
  { course: string; group: string; picked?: unknown; dontKnow?: boolean; language?: string | null }
>(checkGql.AnswerLearnCheckDocument);

export const StopLearnCheckDocument = doc<{ stopLearnCheck: LearnCheck | null }, { course: string }>(
  checkGql.StopLearnCheckDocument,
);

export const SaveLearnKnownDocument = doc<
  { saveLearnKnown: LearnKnownSaved | null },
  { course: string; known: string[]; check?: string | null }
>(checkGql.SaveLearnKnownDocument);
