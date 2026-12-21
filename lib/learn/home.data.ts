import 'server-only';

import * as homeGql from './graphql/home.generated';
import { type LearnHomeRead, learnHomeReadOf } from './home';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import type DocumentNode from '@/types/typed-document-node';

const LearnHomeDocument = homeGql.LearnHomeDocument as unknown as DocumentNode<{ learnHome: unknown }>;

/**
 * The signed-in person's Learn home, read for them alone and never kept: null when Learn is not open to them, and on
 * any failure (an API without the field yet among them), which the page shows as an error, never as a crash.
 */
export async function loadLearnHome(githubLogin: string): Promise<LearnHomeRead | null> {
  try {
    const { learnHome } = await graphqlDirect(LearnHomeDocument, undefined, { source: 'ssr', githubLogin });
    return learnHomeReadOf(learnHome);
  } catch {
    return null;
  }
}
