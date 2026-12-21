import * as realIssuesGql from './graphql/real-issues.generated';
import type DocumentNode from '@/types/typed-document-node';

const doc = <TData, TVariables extends Record<string, unknown> = Record<string, never>>(document: unknown) =>
  document as DocumentNode<TData, TVariables>;

export const LessonRealDocument = doc<{ learnLessonMine: unknown }, { slug: string }>(realIssuesGql.LessonRealDocument);

export const RealIssuesListDocument = doc<{ learnQueue: unknown }, { lesson: string | null; course: string | null }>(
  realIssuesGql.RealIssuesListDocument,
);

export const HomeIssuesDocument = doc<{ learnHome: unknown }>(realIssuesGql.HomeIssuesDocument);

export const HomeFixesDocument = doc<{ learnHome: unknown }>(realIssuesGql.HomeFixesDocument);

export const HomeMergedDocument = doc<{ learnHome: unknown }>(realIssuesGql.HomeMergedDocument);

export const CourseOpenIssuesDocument = doc<{ learnCourseMine: { openIssues?: unknown } | null }, { slug: string }>(
  realIssuesGql.CourseOpenIssuesDocument,
);
