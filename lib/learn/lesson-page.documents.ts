import type { LearnAddress } from './address.types';
import type { LearnCourseMine } from './course.types';
import * as lessonPageGql from './graphql/lesson-page.generated';
import type {
  LearnCourseGroup,
  LearnDepth,
  LearnLesson,
  LearnLessonLink,
  LearnLessonMine,
  LearnLessonProject,
} from './lesson-page';
import type DocumentNode from '@/types/typed-document-node';

const doc = <TData, TVariables extends Record<string, unknown> = Record<string, never>>(document: unknown) =>
  document as DocumentNode<TData, TVariables>;

/** The person's side of a lesson as the API answers it, with the language of the last answer kept. */
export type LearnLessonMineRead = LearnLessonMine;

export const LearnLessonDocument = doc<{ learnLesson: LearnLesson | null }, { slug: string }>(
  lessonPageGql.LearnLessonDocument,
);

export const LearnCourseGroupsDocument = doc<
  { learnCourse: { slug: string; groups: LearnCourseGroup[]; project?: LearnLessonProject | null } | null },
  { slug: string }
>(lessonPageGql.LearnCourseGroupsDocument);

export const LearnAddressDocument = doc<{ learnAddress: LearnAddress | null }, { kind: string; slug: string }>(
  lessonPageGql.LearnAddressDocument,
);

export const LearnLessonMineDocument = doc<{ learnLessonMine: LearnLessonMineRead | null }, { slug: string }>(
  lessonPageGql.LearnLessonMineDocument,
);

/** A lesson of the signed-in person's side of a course: its depth, for the squares. */
export type LearnCourseLessonMine = { slug: string; depth: LearnDepth; known: boolean; due: boolean };

export const LearnCourseMineDocument = doc<{ learnCourseMine: LearnCourseMine | null }, { slug: string }>(
  lessonPageGql.LearnCourseMineDocument,
);

/** What the API answers to a lesson's answer: its own verdict, the person's side as it is now, and what is next. */
export type LearnLessonAnswered = { right: boolean; mine: LearnLessonMineRead; next: LearnLessonLink | null };

export const AnswerLearnLessonDocument = doc<
  { answerLearnLesson: LearnLessonAnswered | null },
  { slug: string; question: string; picked: unknown; tries: number; language: string | null }
>(lessonPageGql.AnswerLearnLessonDocument);

export const AnswerLearnLessonInPlanDocument = doc<
  { answerLearnLesson: LearnLessonAnswered | null },
  { slug: string; question: string; picked: unknown; tries: number; language: string | null; plan: string }
>(lessonPageGql.AnswerLearnLessonInPlanDocument);

export const SendLearnFeedbackDocument = doc<
  { sendLearnFeedback: boolean | null },
  { good: boolean; lesson: string; comment: string | null }
>(lessonPageGql.SendLearnFeedbackDocument);
