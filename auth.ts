import { MongoDBAdapter } from '@auth/mongodb-adapter';
import NextAuth from 'next-auth';
import type { Adapter, AdapterAccount } from 'next-auth/adapters';

import authConfig from './auth.config';
import { httpAdapter } from './lib/auth/http-adapter';
import { createAuthCallbacks } from './lib/auth-callbacks';
import { IDENTITY_PROVIDER, TOKEN_PROVIDER } from './lib/auth-providers';
import { authStore } from './lib/env';
import { askFirstFetch } from './lib/workspace/first-fetch';
import { type RemoveOtherGrants, withContributeGrant } from './lib/workspace/grant-adapter';
import { currentSessionToken } from './lib/workspace/session-token';

/**
 * Where sign-ins are kept (`AUTH_STORE`, read once at start): `http`, the sign-in store's routes
 * (`lib/auth/http-adapter.ts`), which apply the account rules below themselves; `mongo` (the default), the database.
 */
const store = authStore();

// Loaded only on the `mongo` path, so the `http` one never opens a database connection.
const mongoClient = () => import('./lib/mongo-client').then((module) => module.default);

// The identity sign-in's token is never used, so none of it is stored.
const withoutTokens = ({ access_token, refresh_token, id_token, expires_at, ...account }: AdapterAccount) => account;

const mongoAdapter = (): Adapter => {
  const baseAdapter = MongoDBAdapter(mongoClient);
  return {
    ...baseAdapter,
    // Both sign-ins are the same GitHub account, with the same id. Someone who once gave us a token is that user when
    // they come back through the light sign-in, so their session, and a later token sign-in, stay on one user.
    getUserByAccount: async (account) =>
      (await baseAdapter.getUserByAccount?.(account)) ??
      (account.provider === IDENTITY_PROVIDER
        ? ((await baseAdapter.getUserByAccount?.({ ...account, provider: TOKEN_PROVIDER })) ?? null)
        : null),
    linkAccount: (account) =>
      baseAdapter.linkAccount?.(account.provider === IDENTITY_PROVIDER ? withoutTokens(account) : account),
  };
};

const accounts = async () => (await mongoClient()).db('auth').collection('accounts');

// A grant given again: the user's other grant rows go once the new one is in (`withContributeGrant`).
const removeOtherGrants: RemoveOtherGrants = async ({ provider, userId, keep }) => {
  await (await accounts()).deleteMany({ provider, userId, _id: { $ne: keep } } as Record<string, unknown>);
};

// database but jwt ¯\_(ツ)_/¯
// https://authjs.dev/guides/edge-compatibility#middleware

export const { handlers, signIn, signOut, auth } = NextAuth({
  // Pull request access for Contribute: linked to the signed-in user, its token sealed (`lib/contribute`).
  adapter:
    store === 'http'
      ? withContributeGrant(httpAdapter(), currentSessionToken, { kind: 'http' })
      : withContributeGrant(mongoAdapter(), currentSessionToken, { kind: 'mongo', removeOtherGrants }),
  session: { strategy: 'jwt' },
  ...authConfig,
  // Never on, in any environment: Auth.js's debug log prints every adapter call's arguments, and linking the GitHub
  // grant passes its token to the adapter in the clear (it is sealed there, after the log).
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

      // Only the token sign-in's account row carries what refreshes run on. With `http` the `jwt` callback sends it
      // (`lib/auth-callbacks.ts`), where a failure fails the sign-in.
      if (store === 'mongo' && account?.provider === TOKEN_PROVIDER) {
        const db = await accounts();

        const { expires_in, refresh_token_expires_in, ...accountData } = account;

        await db.updateOne(
          { provider: TOKEN_PROVIDER, providerAccountId: account.providerAccountId },
          { $set: { ...accountData, githubId: profile?.node_id, githubLogin: profile?.login } },
        );
      }
    },
  },
  callbacks: createAuthCallbacks(store === 'http' ? { kind: 'http' } : { kind: 'mongo', accounts }),
});
