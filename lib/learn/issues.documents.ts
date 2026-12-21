import * as issuesGql from './graphql/issues.generated';
import type { IssuesEmailCover, LearnFixes, LearnIssuesEmail } from './issues.types';
import type { LearnLessonIssuesEmail } from './lesson-issues-email';
import type DocumentNode from '@/types/typed-document-node';

const doc = <TData, TVariables extends Record<string, unknown> = Record<string, never>>(document: unknown) =>
  document as DocumentNode<TData, TVariables>;

type View = {
  lesson: string | null;
  course: string | null;
  language: string | null;
  repo?: string | null;
  org?: string | null;
};

export const IssuesListPublicDocument = doc<{ list: unknown }, { input: View }>(issuesGql.IssuesListPublicDocument);

export const IssuesListDocument = doc<
  { list: unknown },
  { input: View & { forYou: boolean; learned: boolean }; issuesPage: boolean }
>(issuesGql.IssuesListDocument);

export const LearnFixesDocument = doc<{ learnFixes: LearnFixes | null }, { input: View & { after: string | null } }>(
  issuesGql.LearnFixesDocument,
);

export const SetLearnIssuesEmailDocument = doc<
  { setLearnIssuesEmail: LearnIssuesEmail | null },
  { on: boolean; cover: IssuesEmailCover | null }
>(issuesGql.SetLearnIssuesEmailDocument);

export const SetLearnLessonIssuesEmailDocument = doc<
  { setLearnLessonIssuesEmail: LearnLessonIssuesEmail | null },
  { on: boolean; lesson: string | null }
>(issuesGql.SetLearnLessonIssuesEmailDocument);
