import * as lessonRunGql from './graphql/lesson-run.generated';
import type { LearnAttemptLesson, LessonAnswerResult, LessonRun, LessonWarmupAnswer } from './learn.types';
import type DocumentNode from '@/types/typed-document-node';

const doc = <TData, TVariables extends Record<string, unknown> = Record<string, never>>(document: unknown) =>
  document as DocumentNode<TData, TVariables>;

export const LearnSideDocument = doc<{ skillsMine: { usesLearn: boolean } | null }>(lessonRunGql.LearnSideDocument);

export const LearnAttemptLessonDocument = doc<{ learnAttemptLesson: LearnAttemptLesson | null }, { attemptId: string }>(
  lessonRunGql.LearnAttemptLessonDocument,
);

export const StartLessonRunDocument = doc<{ startLessonRun: LessonRun }, { attemptId: string }>(
  lessonRunGql.StartLessonRunDocument,
);

export const AnswerWarmupDocument = doc<{ answerWarmup: LessonRun }, { runId: string; answers: LessonWarmupAnswer[] }>(
  lessonRunGql.AnswerWarmupDocument,
);

export const MarkStepShownDocument = doc<{ markStepShown: boolean }, { runId: string; stepId: string }>(
  lessonRunGql.MarkStepShownDocument,
);

export const AnswerLessonQuestionDocument = doc<
  { answerLessonQuestion: LessonAnswerResult },
  { runId: string; questionId: string; picked: string[] }
>(lessonRunGql.AnswerLessonQuestionDocument);

export const RemoveLessonDocument = doc<{ removeLesson: boolean }, { slug: string }>(lessonRunGql.RemoveLessonDocument);
