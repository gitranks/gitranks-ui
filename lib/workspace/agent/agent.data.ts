import 'server-only';

import { cache } from 'react';

import { viewerLogin } from '@/lib/auth/viewer';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import type { ContributeOwnAgent } from '@/lib/workspace/contribute.types';
import {
  type ContributeMcpConnectionFieldsFragment,
  ContributeMcpConnectionsDocument,
  ContributeOwnAgentDocument,
  type ContributeOwnAgentQuery,
} from '@/lib/workspace/graphql/agent.generated';

/**
 * The user's own agent as the API answered it; `undefined` when it does not answer it (yet). Each connection's kind,
 * the product it opens and where its agent goes back come from their own read (`connections`): a connection it does not name is a token.
 */
export function ownAgentOf(
  contribute: ContributeOwnAgentQuery['contribute'],
  connections?: ContributeMcpConnectionFieldsFragment[] | null,
  signIn = false,
): ContributeOwnAgent | undefined {
  if (!contribute || !Array.isArray(contribute.mcpTokens)) return undefined;
  const byId = new Map((Array.isArray(connections) ? connections : []).map((each) => [each.id, each]));
  return {
    paths: contribute.contributor?.paths ?? { hosted: false, mcp: contribute.mcpTokens.length > 0 },
    tokens: contribute.mcpTokens.map((token) => {
      const known = byId.get(token.id);
      if (!known) return token;
      const { kind, clientWhere, audience, serverName } = known;
      return { ...token, kind, clientWhere: clientWhere ?? null, audience, serverName };
    }),
    signIn,
  };
}

/**
 * The viewer's own agent, as Contribute reads it (its connections and their last calls), read alone, not with the rest
 * of Contribute: the Start page. Undefined signed out or when the API does not answer it.
 */
export const loadOwnAgent = cache(async (): Promise<ContributeOwnAgent | undefined> => {
  const githubLogin = await viewerLogin();
  if (!githubLogin) return undefined;
  const options = { source: 'ssr' as const, githubLogin };
  const [agent, connections] = await Promise.allSettled([
    graphqlDirect(ContributeOwnAgentDocument, undefined, options),
    graphqlDirect(ContributeMcpConnectionsDocument, undefined, options),
  ]);
  if (agent.status === 'rejected') return undefined;
  return ownAgentOf(
    agent.value.contribute,
    connections.status === 'fulfilled' ? connections.value.contribute?.mcpTokens : null,
  );
});
