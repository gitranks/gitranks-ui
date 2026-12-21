import * as interviewsGql from './graphql/interviews.generated';
import type { InterviewAddress, InterviewsBar } from './types';
import type DocumentNode from '@/types/typed-document-node';

export const doc = <TData, TVariables extends Record<string, unknown> = Record<string, never>>(document: unknown) =>
  document as DocumentNode<TData, TVariables>;

export const InterviewsOpenDocument = doc<{ interviewsOpen: boolean | null }>(interviewsGql.InterviewsOpenDocument);

export const InterviewsOpenToEveryoneDocument = doc<{ interviewsOpenToEveryone: boolean | null }>(
  interviewsGql.InterviewsOpenToEveryoneDocument,
);

export const InterviewsBarDocument = doc<{ interviewsBar: InterviewsBar | null }>(interviewsGql.InterviewsBarDocument);

export const InterviewLogoDocument = doc<{ interviewLogo: string | null }, { company: string; size: number }>(
  interviewsGql.InterviewLogoDocument,
);

export const InterviewAddressDocument = doc<
  { interviewAddress: InterviewAddress | null },
  { company: string; plan: string | null }
>(interviewsGql.InterviewAddressDocument);
