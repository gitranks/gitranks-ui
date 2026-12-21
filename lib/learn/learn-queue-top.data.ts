import 'server-only';

import { LearnQueueTopDocument } from './graphql/issues.generated';
import { type LearnQueueTopRow, learnQueueTopOf } from './learn-queue-top';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';

/** The top of the viewer's own Learn list; null when Learn is not open to them, or on any failure. */
export async function loadLearnQueueTop(githubLogin: string): Promise<LearnQueueTopRow[] | null> {
  try {
    const { learnQueue } = await graphqlDirect(LearnQueueTopDocument, {}, { source: 'client', githubLogin });
    return learnQueue ? learnQueueTopOf(learnQueue.rows) : null;
  } catch {
    return null;
  }
}
