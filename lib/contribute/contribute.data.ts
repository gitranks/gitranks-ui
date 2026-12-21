import 'server-only';

import { ContributeTabTotalsDocument } from './graphql/contribute-tab.generated';
import type { ContributeHomeTotals } from './home-read';
import { ISSUES_PAGE_SIZE } from './live-issues';
import { keyedPageOf } from './masked-feed';
import { viewerLogin } from '@/lib/auth/viewer';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import type { ContributeIssuePage } from '@/lib/workspace/contribute.types';
import { ContributeIssuesMaskedDocument } from '@/lib/workspace/graphql/issues.generated';
import type { ContributeIssuesFilter } from '@/types/generated/graphql';

/**
 * The first page of issues for the signed-in user, each with its masked form and its repo's rules; `undefined` when the
 * API does not answer the feed.
 */
export async function loadIssues(filter: ContributeIssuesFilter): Promise<ContributeIssuePage | null | undefined> {
  const githubLogin = await viewerLogin();
  if (!githubLogin) return undefined;

  const variables = {
    first: ISSUES_PAGE_SIZE,
    ...(Object.keys(filter).length ? { filter } : {}),
  };
  const options = { source: 'ssr' as const, githubLogin };
  try {
    const { contributeIssues } = await graphqlDirect(ContributeIssuesMaskedDocument, variables, options);
    return keyedPageOf(contributeIssues);
  } catch {
    return undefined;
  }
}

/**
 * The totals Contribute home's "Merged" box reads: every pull request sent through GitRanks, merged and the projects
 * helped. Null when the API does not answer them, or answers them without a number: the box then says it could not read.
 */
export async function loadContributeTab(): Promise<ContributeHomeTotals | null> {
  const githubLogin = await viewerLogin();
  if (!githubLogin) return null;
  try {
    const { contributeContributions } = await graphqlDirect(ContributeTabTotalsDocument, undefined, {
      source: 'ssr',
      githubLogin,
    });
    const totals = contributeContributions?.totals;
    const { merged, reposHelped } = totals ?? {};
    return typeof merged === 'number' && typeof reposHelped === 'number' ? { merged, reposHelped } : null;
  } catch {
    return null;
  }
}
