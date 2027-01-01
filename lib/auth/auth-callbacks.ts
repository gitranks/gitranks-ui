import type { NextAuthConfig } from 'next-auth';
import type { JWT } from 'next-auth/jwt';

import { authModeOf, CONTRIBUTE_PROVIDER, IDENTITY_PROVIDER, TOKEN_PROVIDER } from './auth-providers';
import { githubSignedIn } from './http-adapter';
import { dropExpiredMaintainerToken, lightSignInSession } from './light-sign-in';
import { isNewHere, newHereOf } from './new-here';
import { currentSessionToken } from './session-token';
import { verifiedEmailOf } from '@/lib/follow/verified-email';
import { dropExpiredSignUp, reportSignUp } from '@/lib/tracking/sign-up-report';
import { grantSignInAllowed } from '@/lib/workspace/grant/grant-adapter';

/** The GitHub tokens a token sign-in's session held, left out: the sign-in store keeps them, the session none. */
const withoutGithubTokens = (token: JWT): JWT => ({
  ...token,
  access_token: undefined,
  expires_at: undefined,
  refresh_token: undefined,
});

/** The account's node id in GitHub's answer at a sign-in, exactly as GitHub wrote it. */
const nodeIdOf = (profile: Record<string, unknown>): string | undefined =>
  typeof profile.node_id === 'string' && profile.node_id ? profile.node_id : undefined;

/** A new user is reported here and not in an event: what the report leaves for the session has to go into the token. */
const signUpOf = async (isNewUser: boolean | undefined, githubLogin: unknown): Promise<Pick<JWT, 'signUp'>> => {
  const signUp = isNewUser ? await reportSignUp(new Date(), githubLogin) : undefined;
  return signUp ? { signUp } : {};
};

/**
 * Auth.js's callbacks for `auth.ts`: who may sign in, what the session token keeps, and what the browser is given.
 * Kept here, apart from the adapter and its store, so they can be tested on their own.
 */
export const createAuthCallbacks = (): NonNullable<NextAuthConfig['callbacks']> => ({
  // Pull request access is linked to the signed-in user, never a way in.
  signIn: ({ account, profile }) =>
    account?.provider === CONTRIBUTE_PROVIDER ? grantSignInAllowed(profile, currentSessionToken) : true,

  async jwt({ token, profile, account, isNewUser }) {
    // token:   the existing token (an object you can modify)
    // user:    only present on first sign-in (the returned user object)
    // account: only on first sign-in (OAuth/account info)
    // profile: only on first sign-in (OAuth profile)
    // isNewUser: boolean flag on first sign-in

    if (account?.provider === CONTRIBUTE_PROVIDER) {
      // Linking the grant hands this callback a fresh token: the session stays what it was, without the grant's.
      return await currentSessionToken();
    }

    token.error = undefined;
    dropExpiredMaintainerToken(token, Date.now());
    dropExpiredSignUp(token, Date.now());

    if (account && profile) {
      // First: the user is there by now, and is new only this once, also when what follows fails the sign-in.
      const signUp = await signUpOf(isNewUser, profile.login);
      // At every sign-in, whether GitHub marks the session's email verified now (the scope both sign-ins ask for). Kept
      // as that address, so a session whose email changes later never counts as verified; unset when it is not.
      const verifiedEmail = await verifiedEmailOf(token.email, account.access_token);
      const githubNodeId = nodeIdOf(profile);

      if (account.provider === IDENTITY_PROVIDER) {
        // Who the user is, nothing to refresh: refreshes run on our token, once a day
        const identity: JWT = {
          ...token,
          verifiedEmail,
          githubNodeId,
          access_token: undefined,
          expires_at: undefined,
          refresh_token: undefined,
          githubLogin: profile.login as string,
          authMode: 'identity',
        };
        // Started on the maintainers page, it keeps its GitHub token for that page alone, never in `session` below.
        // That sign-in may keep the session the person already had: this sign-in's read of the email and the node id
        // replaces its own.
        const signedIn = await lightSignInSession(identity, account);
        return {
          ...signedIn,
          verifiedEmail,
          githubNodeId,
          ...signUp,
          ...newHereOf(isNewUser, Date.now()),
        };
      }

      // The sign-in store keeps the tokens; the session holds none, as the light one. Sent here, not in an event:
      // Auth.js only logs an event's failure, and a throw here fails the sign-in instead of leaving the row stale.
      if (account.provider === TOKEN_PROVIDER) await githubSignedIn(account, profile);
      return withoutGithubTokens({
        ...token,
        verifiedEmail,
        githubNodeId,
        githubLogin: profile.login as string,
        authMode: 'token',
        ...signUp,
        ...newHereOf(isNewUser, Date.now()),
      });
    }
    if (authModeOf(token) === 'identity') return token;
    // A session from before keeps its token sign-in: the mode is stamped before the tokens go, since a session with
    // neither reads as the light sign-in (`authModeOf`). Nothing is refreshed here: the sign-in store refreshes.
    return withoutGithubTokens({ ...token, authMode: 'token' });
  },

  async session({ session, token }) {
    // session: what will be returned to the client
    // token:   the latest JWT (as returned by your jwt() callback)
    // user:    database user (if you’re using a database session strategy)

    session.error = token.error as string | undefined;
    session.user.githubLogin = token.githubLogin as string;
    // The sign-in's own user row, which a data removal deletes (`app/api/me/data-removal`).
    session.user.id = token.sub as string;
    session.user.authMode = authModeOf(token);
    if (isNewHere(token, Date.now())) session.newHere = true;
    return session;
  },
});
