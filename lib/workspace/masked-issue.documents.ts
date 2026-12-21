import * as issuePageGql from './graphql/issue-page.generated';
import * as startPageGql from './graphql/start-page.generated';
import type { IssueStart } from './issue-start';
import type { IssueLooked, IssueLooksToday, IssueNumbers, IssuePage, MaskedIssue } from './masked-issue.types';
import type { StartPageIssue } from './start/start-page.types';
import type { IssueOutReason } from '@/types/generated/graphql';
import type DocumentNode from '@/types/typed-document-node';

/** The page of one issue and a look at it. */

const doc = <TData, TVariables extends Record<string, unknown> = Record<string, never>>(document: unknown) =>
  document as DocumentNode<TData, TVariables>;

type Id = { id: string };

export const IssuePageDocument = doc<{ issuePage: IssuePage | null }, Id>(issuePageGql.IssuePageDocument);

export const IssueLooksTodayDocument = doc<{ issueLooksToday: IssueLooksToday | null }>(
  issuePageGql.IssueLooksTodayDocument,
);

export const SkipMaskedIssueDocument = doc<
  { skipMaskedIssue: MaskedIssue | null },
  { id: string; surface: 'LEARN' | 'CONTRIBUTE' | 'PROFILE'; reason: IssueOutReason | null; shown: string[] }
>(issuePageGql.SkipMaskedIssueDocument);

export const IssueNumbersDocument = doc<{ issueNumbers: IssueNumbers }>(issuePageGql.IssueNumbersDocument);

export const LookAtIssueDocument = doc<
  { lookAtIssue: IssueLooked },
  { id: string; surface: 'LEARN' | 'CONTRIBUTE' | 'PROFILE'; channel: 'WEB' | 'SIGN_IN' }
>(issuePageGql.LookAtIssueDocument);

export const SkipIssueOutDocument = doc<{ skipIssueOut: IssuePage }, { id: string; reason: IssueOutReason | null }>(
  issuePageGql.SkipIssueOutDocument,
);

export const SetIssueOutReasonDocument = doc<
  { setIssueOutReason: IssuePage },
  { id: string; reason: IssueOutReason; on: boolean }
>(issuePageGql.SetIssueOutReasonDocument);

export const SaveIssueOutNoteDocument = doc<{ saveIssueOutNote: IssuePage }, { id: string; note: string }>(
  issuePageGql.SaveIssueOutNoteDocument,
);

export const ExtendIssueLookDocument = doc<{ extendIssueLook: IssuePage }, Id>(issuePageGql.ExtendIssueLookDocument);

export const StartMaskedIssueDocument = doc<{ startContributeIssue: IssueStart }, { maskId: string }>(
  issuePageGql.StartMaskedIssueDocument,
);

export const StartPageMaskDocument = doc<
  { startPageIssue: StartPageIssue & { masked: { id: string } | null } },
  { repo: string; number: number; mode: 'FIX' | 'LEARN' }
>(startPageGql.StartPageMaskDocument);
