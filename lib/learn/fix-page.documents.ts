import * as fixPageGql from './graphql/fix-page.generated';
import type { FixRefInput } from './walkthrough.documents';
import type DocumentNode from '@/types/typed-document-node';

const doc = <TData, TVariables extends Record<string, unknown> = Record<string, never>>(document: unknown) =>
  document as DocumentNode<TData, TVariables>;

export const LearnFixPageDocument = doc<{ learnFix: unknown }, { ref: FixRefInput }>(fixPageGql.LearnFixPageDocument);

export const LearnFixMarksDocument = doc<{ learnFixMine: unknown }, { ref: FixRefInput }>(
  fixPageGql.LearnFixMarksDocument,
);

export const LearnFixViewGateDocument = doc<
  {
    learnFixAddress: unknown;
    learnFix: { repo: string; number: number; made: string; state: string } | null;
    contributePrTimeline: { timeline: { number: number } | null } | null;
  },
  { ref: FixRefInput; owner: string; repo: string; number: number }
>(fixPageGql.LearnFixViewGateDocument);
