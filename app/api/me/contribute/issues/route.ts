import { auth } from '@/auth';
import { noStoreJson } from '@/lib/api/respond';
import { type AuthRequest, viewerOf } from '@/lib/auth/route-viewer';
import { namedIssueOf } from '@/lib/contribute/masked-feed';
import { PROFILE_ISSUES_MAX, type ProfileIssuesAnswer } from '@/lib/contribute/profile-issues';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import type { ContributeIssue } from '@/lib/workspace/contribute.types';
import { IssuesForProfileDocument } from '@/lib/workspace/graphql/issues.generated';
import { isProfileOwner } from '@/utils/profile-owner';

/**
 * The profile block "Issues for you": the best few issues picked for the signed-in viewer, on their own profile only
 * (`?login=`). Empty for anyone else, without asking the API, and on any failure: the profile never shows the block
 * then.
 */
export const GET = auth(async function GET(req: AuthRequest) {
  const viewer = viewerOf(req);
  const login = req.nextUrl.searchParams.get('login');
  let issues: ContributeIssue[] = [];

  if (viewer && isProfileOwner(viewer, login)) {
    try {
      const { issuesForProfile } = await graphqlDirect(
        IssuesForProfileDocument,
        { login: viewer },
        { source: 'client', githubLogin: viewer },
      );
      // A row the API leaves unnamed (a masked issue) has nothing to show here.
      issues = (issuesForProfile ?? [])
        .filter(({ issueId, nameWithOwner }) => issueId && nameWithOwner)
        .slice(0, PROFILE_ISSUES_MAX)
        .map(namedIssueOf);
    } catch {
      issues = [];
    }
  }

  return noStoreJson({ issues } satisfies ProfileIssuesAnswer);
});
