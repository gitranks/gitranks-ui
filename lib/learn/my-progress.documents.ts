import * as myProgressGql from './graphql/my-progress.generated';
import type { LearnHistory, LearnMyProgress } from './my-progress';
import type DocumentNode from '@/types/typed-document-node';

const doc = <TData, TVariables extends Record<string, unknown> = Record<string, never>>(document: unknown) =>
  document as DocumentNode<TData, TVariables>;

export const LearnMyProgressDocument = doc<{ learnMyProgress: LearnMyProgress | null }>(
  myProgressGql.LearnMyProgressDocument,
);

export const LearnHistoryDocument = doc<{ learnHistory: LearnHistory | null }, { before: string | null }>(
  myProgressGql.LearnHistoryDocument,
);

export const LearnMyProgressFixesDocument = doc<{ learnMyProgress: { days?: unknown } | null }>(
  myProgressGql.LearnMyProgressFixesDocument,
);

export const LearnHistoryFixesDocument = doc<{ learnHistory: { days?: unknown } | null }, { before: string | null }>(
  myProgressGql.LearnHistoryFixesDocument,
);

export const LearnMyFixesDocument = doc<{ learnMyFixes: unknown }>(myProgressGql.LearnMyFixesDocument);

export const LearnMyWalkthroughsDocument = doc<{ learnMyWalkthroughs: unknown }>(
  myProgressGql.LearnMyWalkthroughsDocument,
);

export const LearnProgressIssuesDocument = doc<{
  learnHome: {
    thirdBox?: { openIssues?: unknown } | null;
    issues?: { emailOn?: unknown; emailTo?: unknown } | null;
  } | null;
}>(myProgressGql.LearnProgressIssuesDocument);
