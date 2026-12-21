import type { LearnFixCard } from './fix-share-card';
import * as fixPageGql from './graphql/fix-page.generated';
import type DocumentNode from '@/types/typed-document-node';

export const LearnFixCardDocument = fixPageGql.LearnFixCardDocument as unknown as DocumentNode<
  { learnFix: LearnFixCard | null },
  { ref: { owner: string; repo: string; number: number } }
>;
