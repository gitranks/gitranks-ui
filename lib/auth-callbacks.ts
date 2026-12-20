import type { NextAuthConfig } from 'next-auth';
import type { JWT } from 'next-auth/jwt';

import { githubSignedIn } from './auth/http-adapter';
import { dropExpiredMaintainerToken, lightSignInSession } from './auth/light-sign-in';
import { authModeOf, CONTRIBUTE_PROVIDER, IDENTITY_PROVIDER, TOKEN_PROVIDER } from './auth-providers';
import { verifiedEmailOf } from './follow/verified-email';
import { grantSignInAllowed } from './workspace/grant-adapter';
import { currentSessionToken } from './workspace/session-token';

/** The GitHub tokens a token sign-in's session held, left out: the sign-in store keeps them, the session none. */
const withoutGithubTokens = (token: JWT): JWT => ({
  ...token,
  access_token: undefined,
  expires_at: undefined,
  refresh_token: undefined,
});

/**
 * Auth.js's callbacks for `auth.ts`: who may sign in, what the session token keeps, and what the browser is given.
 * Kept here, apart from the adapter and its store, so they can be tested on their own.
 */
export const createAuthCallbacks = (): NonNullable<NextAuthConfig['callbacks']> => ({
  // Pull request access is linked to the signed-in user, never a way in.
  signIn: ({ account, profile }) =>
    account?.provider === CONTRIBUTE_PROVIDER ? grantSignInAllowed(profile, currentSessionToken) : true,

  async jwt({ token, profile, account }) {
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

    if (account && profile) {
      // At every sign-in, whether GitHub marks the session's email verified now (the scope both sign-ins ask for). Kept
      // as that address, so a session whose email changes later never counts as verified; unset when it is not.
      const verifiedEmail = await verifiedEmailOf(token.email, account.access_token);

      if (account.provider === IDENTITY_PROVIDER) {
        // Who the user is, nothing to refresh: refreshes run on our token, once a day
        const identity: JWT = {
          ...token,
          verifiedEmail,
          access_token: undefined,
          expires_at: undefined,
          refresh_token: undefined,
          githubLogin: profile.login as string,
          authMode: 'identity',
        };
        // Started on the maintainers page, it keeps its GitHub token for that page alone, never in `session` below.
        // That sign-in may keep the session the person already had: this sign-in's read of the email replaces its own.
        const signedIn = await lightSignInSession(identity, account);
        return { ...signedIn, verifiedEmail };
      }

      // The sign-in store keeps the tokens; the session holds none, as the light one. Sent here, not in an event:
      // Auth.js only logs an event's failure, and a throw here fails the sign-in instead of leaving the row stale.
      if (account.provider === TOKEN_PROVIDER) await githubSignedIn(account, profile);
      return withoutGithubTokens({
        ...token,
        verifiedEmail,
        githubLogin: profile.login as string,
        authMode: 'token',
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
    return session;
  },
});
