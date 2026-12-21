import * as entityCardGql from './graphql/entity-card.generated';
import type { LearnProject } from './project-paths';
import type DocumentNode from '@/types/typed-document-node';

export const LearnEntityCardDocument = entityCardGql.LearnEntityCardDocument as unknown as DocumentNode<
  { learnEntityCard: unknown },
  LearnProject
>;
