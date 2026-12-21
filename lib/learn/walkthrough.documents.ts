import * as walkthroughGql from './graphql/walkthrough.generated';
import type DocumentNode from '@/types/typed-document-node';

const doc = <TData, TVariables extends Record<string, unknown> = Record<string, never>>(document: unknown) =>
  document as DocumentNode<TData, TVariables>;

/** The pull request, as the API's `LearnFixRef` takes it. */
export type FixRefInput = { owner: string; repo: string; number: number };

export const LearnWalkthroughDocument = doc<{ learnWalkthrough: unknown }, { ref: FixRefInput }>(
  walkthroughGql.LearnWalkthroughDocument,
);

export const LearnWalkthroughAnswersDocument = doc<
  { learnWalkthroughAnswers: unknown },
  { ref: FixRefInput; login: string }
>(walkthroughGql.LearnWalkthroughAnswersDocument);

export const LearnMyWalkthroughAnswersDocument = doc<{ learnMyWalkthroughAnswers: unknown }, { ref: FixRefInput }>(
  walkthroughGql.LearnMyWalkthroughAnswersDocument,
);

export const LearnFixMineDocument = doc<{ learnFixMine: unknown }, { ref: FixRefInput }>(
  walkthroughGql.LearnFixMineDocument,
);

export const LearnFixAddressDocument = doc<{ learnFixAddress: unknown }, { ref: FixRefInput; login: string | null }>(
  walkthroughGql.LearnFixAddressDocument,
);

export const LearnFixAddressBySlugDocument = doc<{ learnFixAddress: unknown }, { slug: string; login: string | null }>(
  walkthroughGql.LearnFixAddressBySlugDocument,
);

export const LearnFixAddressByAttemptDocument = doc<{ learnFixAddress: unknown }, { attempt: string }>(
  walkthroughGql.LearnFixAddressByAttemptDocument,
);

export const PassLearnWalkthroughDocument = doc<
  { passLearnWalkthrough: boolean | null },
  { ref: FixRefInput; version: number }
>(walkthroughGql.PassLearnWalkthroughDocument);

export const ShareLearnWalkthroughAnswersDocument = doc<
  { shareLearnWalkthroughAnswers: unknown },
  { ref: FixRefInput; shared: boolean }
>(walkthroughGql.ShareLearnWalkthroughAnswersDocument);
