import 'server-only';

import { currentMaintainerToken } from '@/lib/auth/light-sign-in';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import { type MaintainerErrorCode, maintainerErrorOf } from '@/lib/workspace/errors';
import {
  MaintainerReposDocument,
  MaintainerReposWithRulesDocument,
} from '@/lib/workspace/graphql/maintainer.generated';
import type { MaintainerRepo } from '@/lib/workspace/maintainers/maintainers-format';

/** What the maintainers page shows below its explanation. */
export type MaintainerReposView =
  | { state: 'signed-out' }
  | { state: 'listed'; data: { login: string; truncated: boolean; repos: MaintainerRepo[] } }
  | { state: 'failed'; error: MaintainerErrorCode };

/**
 * The visitor's repositories with each one's keys and rules, read with the GitHub token of the page's sign-in: passed to the API as a variable,
 * never returned, logged or put in an error. Asks nothing without that sign-in.
 */
export async function loadMaintainerRepos(): Promise<MaintainerReposView> {
  const token = await currentMaintainerToken();
  if (!token) return { state: 'signed-out' };

  try {
    const { maintainerRepos } = await graphqlDirect(MaintainerReposWithRulesDocument, { token }, { source: 'ssr' });
    return { state: 'listed', data: maintainerRepos };
  } catch (failure) {
    const error = maintainerErrorOf(failure);
    // An API without the repos' keys and rules: the list as it was.
    if (error !== 'NOT_AVAILABLE_YET') return { state: 'failed', error };
  }
  try {
    const { maintainerRepos } = await graphqlDirect(MaintainerReposDocument, { token }, { source: 'ssr' });
    return { state: 'listed', data: maintainerRepos };
  } catch (failure) {
    return { state: 'failed', error: maintainerErrorOf(failure) };
  }
}
