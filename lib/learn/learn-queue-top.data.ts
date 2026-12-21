import 'server-only';

import * as issuesGql from './graphql/issues.generated';
import { type LearnQueueTopAnswer, type LearnQueueTopRow, learnQueueTopOf } from './learn-queue-top';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import type DocumentNode from '@/types/typed-document-node';

export const LearnQueueTopDocument = issuesGql.LearnQueueTopDocument as unknown as DocumentNode<
  { learnQueue: { rows: LearnQueueTopAnswer[] } | null },
  Record<string, never>
>;

/** The top of the viewer's own Learn list; null when Learn is not open to them, or on any failure. */
export async function loadLearnQueueTop(githubLogin: string): Promise<LearnQueueTopRow[] | null> {
  try {
    const { learnQueue } = await graphqlDirect(LearnQueueTopDocument, {}, { source: 'client', githubLogin });
    return learnQueue ? learnQueueTopOf(learnQueue.rows) : null;
  } catch {
    return null;
  }
}
