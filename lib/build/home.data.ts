import 'server-only';

import { type BuildHome, buildMinesOf } from './build-mine';
import { BuildHomeDocument } from './graphql/home.generated';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';

/** Build's home for the signed-in person: null on any failure. Never kept. */
export async function loadBuildHome(githubLogin: string): Promise<BuildHome | null> {
  try {
    const { buildHome } = await graphqlDirect(BuildHomeDocument, {}, { source: 'ssr', githubLogin });
    return buildHome ? { ...buildHome, builds: buildMinesOf(buildHome.builds) } : null;
  } catch {
    return null;
  }
}
