import 'server-only';

import * as issuePageGql from './graphql/issue-page.generated';
import { type IssuePageLearn, issuePageLearnOf } from './issue-page-learn';
import { viewerLogin } from '@/lib/auth/viewer';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import type DocumentNode from '@/types/typed-document-node';

/** How long the page waits for Learn's parts: a slower answer draws the page without them, as a failed one does. */
export const ISSUE_PAGE_LEARN_TIMEOUT_MS = 3_000;

export const IssuePageLearnDocument = issuePageGql.IssuePageLearnDocument as unknown as DocumentNode<
  { issuePage: unknown },
  { id: string }
>;

/**
 * Learn's parts for the viewer, by the issue's mask id. Null signed out, for an id no issue has, and whenever the read
 * fails or answers what the page cannot draw: the page then draws what it draws without them.
 */
export async function loadIssuePageLearn(id: string): Promise<IssuePageLearn | null> {
  const githubLogin = await viewerLogin();
  if (!githubLogin) return null;
  try {
    const { issuePage } = await graphqlDirect(
      IssuePageLearnDocument,
      { id },
      {
        source: 'ssr',
        githubLogin,
        signal: AbortSignal.timeout(ISSUE_PAGE_LEARN_TIMEOUT_MS),
      },
    );
    return issuePageLearnOf(issuePage);
  } catch {
    return null;
  }
}
