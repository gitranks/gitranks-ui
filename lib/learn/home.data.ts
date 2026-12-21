import 'server-only';

import { LearnHomeDocument } from './graphql/home.generated';
import { type LearnHomeRead, learnHomeReadOf } from './home';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';

/**
 * The signed-in person's Learn home, read for them alone and never kept: null when Learn is not open to them, and on
 * any failure, which the page shows as an error, never as a crash.
 */
export async function loadLearnHome(githubLogin: string): Promise<LearnHomeRead | null> {
  try {
    const { learnHome } = await graphqlDirect(LearnHomeDocument, {}, { source: 'ssr', githubLogin });
    return learnHomeReadOf(learnHome);
  } catch {
    return null;
  }
}
