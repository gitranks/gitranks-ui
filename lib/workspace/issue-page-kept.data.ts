import 'server-only';

import * as issuePageGql from './graphql/issue-page.generated';
import { type IssueKeptForLearners, issueKeptOf } from './issue-page-kept';
import { viewerLogin } from '@/lib/auth/viewer';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import type { RequestSource } from '@/lib/signed-fetch';
import type DocumentNode from '@/types/typed-document-node';

/** How long the page waits for the read: a slower answer draws the page without it, as a failed one does. */
export const ISSUE_PAGE_KEPT_TIMEOUT_MS = 3_000;

export const IssuePageKeptDocument = issuePageGql.IssuePageKeptDocument as unknown as DocumentNode<
  { issuePage: unknown },
  { id: string }
>;

/** A read that worked: `kept` is null when the issue is not kept for learners from the viewer (or no issue has the id). */
export type IssueKeptRead = { kept: IssueKeptForLearners | null };

/**
 * Whether the issue is kept for learners from the viewer, by its mask id: from the page's render (`ssr`), or again
 * after a press Contribute refused (`client`). Null when it could not be read: signed out, a failed or slow read (an
 * API that does not answer the field yet among them), so a caller keeps what it showed.
 */
export async function readIssuePageKept(
  id: string,
  source: Extract<RequestSource, 'ssr' | 'client'>,
): Promise<IssueKeptRead | null> {
  const githubLogin = await viewerLogin();
  if (!githubLogin) return null;
  try {
    const { issuePage } = await graphqlDirect(
      IssuePageKeptDocument,
      { id },
      { source, githubLogin, signal: AbortSignal.timeout(ISSUE_PAGE_KEPT_TIMEOUT_MS) },
    );
    return { kept: issueKeptOf(issuePage) };
  } catch {
    return null;
  }
}

/**
 * Whether the issue is kept for learners, for the page's render. Null when it is not, and whenever it cannot be read
 * or answers what the page cannot draw: the page then draws what it draws without it.
 */
export async function loadIssuePageKept(id: string): Promise<IssueKeptForLearners | null> {
  return (await readIssuePageKept(id, 'ssr'))?.kept ?? null;
}
