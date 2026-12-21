import type { ContributeFairUseNotice, ContributeFairUseNotices } from './contribute.types';
import * as fairUseGql from './graphql/fair-use.generated';
import type { FairUseAppeal } from './masked-issue.types';
import type DocumentNode from '@/types/typed-document-node';

const doc = <TData, TVariables extends Record<string, unknown> = Record<string, never>>(document: unknown) =>
  document as DocumentNode<TData, TVariables>;

export const ContributeFairUseNoticesDocument = doc<{ contributeFairUseNotices: ContributeFairUseNotices | null }>(
  fairUseGql.ContributeFairUseNoticesDocument,
);

export const ContributeFairUseNoticeDocument = doc<
  { contributeFairUseNotice: ContributeFairUseNotice | null },
  { id: string }
>(fairUseGql.ContributeFairUseNoticeDocument);

export const DismissContributeNoticeDocument = doc<
  { dismissContributeNotice: boolean },
  { noticeId?: string; rules?: boolean }
>(fairUseGql.DismissContributeNoticeDocument);

export const AnswerContributeNoticeDocument = doc<
  { answerContributeNotice: ContributeFairUseNotice },
  { noticeId: string; choice: string | null; text: string }
>(fairUseGql.AnswerContributeNoticeDocument);

export const AppealFairUseDocument = doc<{ appealFairUse: FairUseAppeal }, { text: string }>(
  fairUseGql.AppealFairUseDocument,
);
