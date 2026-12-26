import type { Metadata } from 'next';
import { Suspense } from 'react';

import {
  AuthorizeScreen,
  type AuthorizeState,
  authorizeSignInAgainOf,
  authorizeStateFor,
  authorizeWithSetup,
} from '@/components/contribute/screens/authorize-view';
import { viewerLogin } from '@/lib/auth/viewer';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import type { ViewerIdentity } from '@/lib/workspace/action-run';
import { ContributeOAuthRequestDocument } from '@/lib/workspace/graphql/agent.generated';
import { REVIEW_SIGN_IN_SHOWN, requestIdOf } from '@/lib/workspace/mcp/oauth-consent';
import { viewerSignIn } from '@/lib/workspace/mcp/viewer-sign-in';
import { loadContributeSetupState } from '@/lib/workspace/setup/setup.data';

export const metadata: Metadata = {
  title: 'Connect your agent',
  robots: { index: false, follow: false },
};

/**
 * Where an agent's sign-in to the MCP server asks the user to allow it (`?request=<id>`). Open to every visitor (the
 * proxy lets it through) and never framed (next.config's headers); rendered per request, for the session and the
 * request read now.
 */
export default function AuthorizePage({ searchParams }: PageProps<'/contribute/authorize'>) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col px-4 pt-10 pb-16">
      <Suspense fallback={<div className="h-96 w-full animate-pulse rounded-2xl bg-muted/50" />}>
        <Authorize searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Authorize({ searchParams }: Pick<PageProps<'/contribute/authorize'>, 'searchParams'>) {
  const params = await searchParams;
  const marks = { review: params.review === '1', again: params.again === '1' };
  return <AuthorizeScreen state={await authorizeStateOf(params.request, marks)} />;
}

/** What the page shows for the request in its query, for the session's user. */
async function authorizeStateOf(
  value: string | string[] | undefined,
  { review, again }: { review: boolean; again: boolean },
): Promise<AuthorizeState> {
  const requestId = requestIdOf(value);
  if (!requestId) return { kind: 'expired' };
  const login = await viewerLogin();
  // The directory reviewers' sign-in (`&review=1`): signed out only; a signed-in user allows as themselves.
  if (!login) return { kind: review && REVIEW_SIGN_IN_SHOWN ? 'review-sign-in' : 'signed-out', requestId };
  const { identity, authMode } = await viewerSignIn();
  let read: Awaited<ReturnType<typeof readRequest>>;
  try {
    read = await readRequest(requestId, login, identity);
  } catch {
    return { kind: 'unavailable', requestId };
  }
  const hasNodeId = !!identity.accountGithubNodeId;
  const signInAgain = authorizeSignInAgainOf(read, requestId, { login, hasNodeId, authMode, again });
  if (signInAgain) return signInAgain;
  const state = authorizeStateFor(read, requestId, login);
  // Still hidden: where the account's setup stands now, read apart (its first read is asked here when none was).
  return state.kind === 'no-profile' || state.kind === 'not-open'
    ? authorizeWithSetup(state, await loadContributeSetupState())
    : state;
}

/**
 * The request, asked as the person GitHub named at the sign-in: an account GitRanks has never read is asked to allow in
 * the page's first render. Nothing here waits for a profile.
 */
const readRequest = async (requestId: string, githubLogin: string, identity: ViewerIdentity) =>
  graphqlDirect(ContributeOAuthRequestDocument, { requestId }, { source: 'ssr', githubLogin, ...identity });
