import 'server-only';

import { cache } from 'react';

import type { AgentPage } from './agent-page.types';
import { ContributeAgentPageDocument } from './graphql/agent-page.generated';
import { viewerEmail, viewerLogin } from '@/lib/auth/viewer';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import { contributeOpen } from '@/lib/workspace/preview-gate';

/**
 * The page for AI agents' data, or null when the API hides Contribute from this visitor (the preview's list) or the
 * read failed: every reader then leaves its part out. Asked with the signed-in viewer's login only while
 * Contribute is not open to everyone, so a preview viewer sees it; else with none, as a shared cache keeps the pages
 * drawn from it. Read once per request.
 */
export const loadAgentPage = cache(async (): Promise<AgentPage | null> => {
  try {
    const login = await viewerLogin();
    const githubLogin = login && !(await contributeOpen(Date.now())) ? login : null;
    const accountEmail = githubLogin ? await viewerEmail() : undefined;
    const { contributeAgentPage } = await graphqlDirect(ContributeAgentPageDocument, undefined, {
      source: 'ssr',
      ...(githubLogin ? { githubLogin } : {}),
      ...(accountEmail ? { accountEmail } : {}),
    });
    return contributeAgentPage ?? null;
  } catch {
    return null;
  }
});
