import 'server-only';

import { BuildBarDocument, type BuildBarFieldsFragment } from './graphql/home.generated';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';

/** Build's bar for a signed-in person: null on any failure. Never kept. */
export async function loadBuildBar(githubLogin: string): Promise<BuildBarFieldsFragment | null> {
  try {
    const { buildBar } = await graphqlDirect(BuildBarDocument, undefined, { source: 'ssr', githubLogin });
    return buildBar ?? null;
  } catch {
    return null;
  }
}
