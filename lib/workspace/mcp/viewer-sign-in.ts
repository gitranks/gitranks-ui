import 'server-only';

import { cache } from 'react';

import { accountEmailOf } from '@/lib/auth/account-email';
import { authModeOf } from '@/lib/auth/auth-providers';
import { currentSessionToken } from '@/lib/auth/session-token';
import { isVerifiedAccountEmail } from '@/lib/follow/verified-email';
import type { ViewerIdentity } from '@/lib/workspace/action-run';
import type { AuthMode } from '@/types/auth-mode.types';

/**
 * Who GitHub said the signed-in user is, at the sign-in: the node id and the email, from the session's own token (the
 * session the browser is given never carries the id), and how they signed in. Empty without a usable session. Read once
 * per request.
 */
export const viewerSignIn = cache(async (): Promise<{ identity: ViewerIdentity; authMode: AuthMode }> => {
  const token = await currentSessionToken();
  if (!token?.githubLogin || token.error) return { identity: {}, authMode: 'identity' };
  const accountEmail = accountEmailOf(token.email);
  return {
    identity: {
      ...(token.githubNodeId ? { accountGithubNodeId: token.githubNodeId } : {}),
      ...(accountEmail ? { accountEmail } : {}),
      ...(isVerifiedAccountEmail(token.verifiedEmail, accountEmail) ? { accountEmailVerified: true } : {}),
    },
    authMode: authModeOf(token),
  };
});
