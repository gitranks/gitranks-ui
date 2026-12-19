import NextAuth from 'next-auth';

import authConfig from './auth.config';
import { githubSignedIn, httpAdapter } from './lib/auth/http-adapter';
import { createAuthCallbacks } from './lib/auth-callbacks';
import { IDENTITY_PROVIDER, TOKEN_PROVIDER } from './lib/auth-providers';
import { askFirstFetch } from './lib/workspace/first-fetch';
import { withContributeGrant } from './lib/workspace/grant-adapter';
import { currentSessionToken } from './lib/workspace/session-token';

// database but jwt ¯\_(ツ)_/¯
// https://authjs.dev/guides/edge-compatibility#middleware

export const { handlers, signIn, signOut, auth } = NextAuth({
  // Users and accounts are kept by the sign-in store (`lib/auth/http-adapter.ts`), which applies the account rules
  // itself. Pull request access for Contribute is linked to the signed-in user (`withContributeGrant`).
  adapter: withContributeGrant(httpAdapter(), currentSessionToken),
  session: { strategy: 'jwt' },
  ...authConfig,
  // Never on, in any environment: Auth.js's debug log prints every adapter call's arguments, and linking the GitHub
  // grant passes its token to the adapter in the clear (the sign-in store seals it).
  debug: false,
  events: {
    signIn: async ({ account, profile }) => {
      // profile - user entity from github
      // user - user entity from the database
      // account - OAuth account information

      // A new GitHub account is read at once, so Contribute opens for it minutes later. Not awaited: the sign-in never
      // waits on it, and a page it lands on asks again.
      if (account?.provider === IDENTITY_PROVIDER || account?.provider === TOKEN_PROVIDER) {
        void askFirstFetch(profile?.login as string | undefined, profile?.email);
      }

      // Only the token sign-in's account row carries what refreshes run on: its fresh tokens go to the store.
      if (account?.provider === TOKEN_PROVIDER) {
        await githubSignedIn(account, profile);
      }
    },
  },
  callbacks: createAuthCallbacks(),
});
