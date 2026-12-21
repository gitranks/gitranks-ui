import type { LearnLessonLinkFieldsFragment } from './graphql/lesson-page.generated';
import * as reviewGql from './graphql/review.generated';
import type { LearnReview, LearnReviewAnswered } from './review';
import type DocumentNode from '@/types/typed-document-node';

const doc = <TData, TVariables extends Record<string, unknown> = Record<string, never>>(document: unknown) =>
  document as DocumentNode<TData, TVariables>;

export const LearnReviewDocument = doc<{ learnReview: LearnReview | null }, { course?: string | null }>(
  reviewGql.LearnReviewDocument,
);

export const AnswerLearnReviewDocument = doc<
  { answerLearnReview: LearnReviewAnswered | null },
  { item: string; picked?: unknown; forgot?: boolean; language?: string | null }
>(reviewGql.AnswerLearnReviewDocument);

export const LearnSetupMainLanguageDocument = doc<{ learnSetupOfMine: { mainLanguage: string | null } | null }>(
  reviewGql.LearnSetupMainLanguageDocument,
);

export const LearnHomeNextDocument = doc<{
  learnHome: { next: LearnLessonLinkFieldsFragment | null; nextCourse: LearnLessonLinkFieldsFragment | null } | null;
}>(reviewGql.LearnHomeNextDocument);

export const LearnCourseNextDocument = doc<
  { learnCourseMine: { slug: string; next: LearnLessonLinkFieldsFragment | null } | null },
  { slug: string }
>(reviewGql.LearnCourseNextDocument);
