import * as realIssuesGql from './graphql/real-issues.generated';
import type DocumentNode from '@/types/typed-document-node';

const doc = <TData, TVariables extends Record<string, unknown>>(document: unknown) =>
  document as DocumentNode<TData, TVariables>;

type Narrowing = { input: { lesson: string | null; course: string | null } };

export const RealProjectsFixesTotalDocument = doc<{ learnFixes: { total: number | null } | null }, Narrowing>(
  realIssuesGql.RealProjectsFixesTotalDocument,
);

export const RealProjectsOpenDocument = doc<
  { learnQueuePublic: { rows: { issue: { id: string } | null }[] | null } | null },
  Narrowing
>(realIssuesGql.RealProjectsOpenDocument);
