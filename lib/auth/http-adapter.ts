import 'server-only';

import type { Account, Profile } from 'next-auth';
import type { Adapter, AdapterAccount, AdapterUser } from 'next-auth/adapters';

import { authFetch, SIGN_IN_TIMEOUT_MS, type SignInSurface } from './auth-fetch';
import { CONTRIBUTE_PROVIDER, IDENTITY_PROVIDER, TOKEN_PROVIDER } from './auth-providers';

/**
 * Auth.js's adapter over the sign-in store's routes (`authFetch`), where users and accounts are kept. Ids are the
 * 24-character hex strings the store answers, dates ISO strings on the wire (revived here). The store applies the
 * site's account rules itself: a light sign-in with no row of its own finds the token sign-in's user, the GitHub grant
 * never finds a user, and the light sign-in keeps no token. No answer carries a token. Session and verification token
 * methods are left out: sessions are JWTs and there is no email sign-in.
 */

const SIGN_IN_PROVIDERS: readonly string[] = [IDENTITY_PROVIDER, TOKEN_PROVIDER, CONTRIBUTE_PROVIDER];
const USER_ID = /^[a-f\d]{24}$/i;
const GITHUB_ACCOUNT_ID = /^\d{1,20}$/;

/** A user as the store answers it: every field of the row, `emailVerified` an ISO string or null. */
type WireUser = { id: string; emailVerified?: string | null } & Record<string, unknown>;

/**
 * A deletion waits longer than a call inside a sign-in: the store may have to revoke a GitHub grant first, which can
 * take tens of seconds.
 */
const DELETE_TIMEOUT_MS = 45_000;

/** Asked while a person waits for their press to start: a store slower than this is not waited for. */
const TOKEN_STATE_TIMEOUT_MS = 3_000;

type CallOptions = { body?: unknown; surface?: SignInSurface; timeoutMs?: number };

/**
 * One call to the store; its JSON answer, nothing for a 204. Any other status throws, naming the route's shape and the
 * status, never an id or an email.
 */
async function call<T>(
  method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE',
  route: string,
  path: string,
  { body, surface = 'ssr', timeoutMs = SIGN_IN_TIMEOUT_MS }: CallOptions = {},
): Promise<T> {
  const init: RequestInit =
    body === undefined
      ? { method }
      : { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
  const response = await authFetch(path, init, surface, timeoutMs);
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(`sign-in store: ${method} ${route} answered ${response.status}`);
  }
  return (response.status === 204 ? undefined : await response.json()) as T;
}

const segment = (value: string) => encodeURIComponent(value);

const reviveUser = (user: WireUser): AdapterUser =>
  ({ ...user, emailVerified: user.emailVerified ? new Date(user.emailVerified) : null }) as AdapterUser;

const revivedOrNull = ({ user }: { user: WireUser | null }) => (user ? reviveUser(user) : null);

/** The fields of a user the store writes: those given (a left-out field is not written), `emailVerified` as ISO. */
function userBody(user: Partial<AdapterUser>) {
  const body: Record<string, unknown> = {};
  for (const key of ['name', 'email', 'image'] as const) if (user[key] !== undefined) body[key] = user[key];
  if (user.emailVerified !== undefined) {
    body.emailVerified = user.emailVerified === null ? null : new Date(user.emailVerified).toISOString();
  }
  return body;
}

const isEpochSeconds = (value: unknown): value is number => Number.isInteger(value) && (value as number) > 0;

/** The token fields of a sign-in the store takes: the tokens, their expiry (whole epoch seconds), type and scope. */
function tokenFields(account: Pick<Account, 'refresh_token' | 'expires_at' | 'token_type' | 'scope'>) {
  return {
    ...(account.refresh_token ? { refresh_token: account.refresh_token } : {}),
    ...(isEpochSeconds(account.expires_at) ? { expires_at: account.expires_at } : {}),
    ...(account.token_type ? { token_type: account.token_type } : {}),
    ...(account.scope ? { scope: account.scope } : {}),
  };
}

/**
 * The account row `linkAccount` sends: Auth.js's fields the store keeps, nothing else it passes (`id_token`,
 * `expires_in`, ...). The light sign-in's tokens are never sent. The grant carries the signed-in person's GitHub
 * login, added by `withContributeGrant`.
 */
function accountBody(account: AdapterAccount) {
  const base = {
    userId: account.userId,
    type: account.type,
    provider: account.provider,
    providerAccountId: String(account.providerAccountId),
  };
  if (account.provider === IDENTITY_PROVIDER) return base;
  const githubLogin = typeof account.githubLogin === 'string' && account.githubLogin ? account.githubLogin : undefined;
  return {
    ...base,
    ...(account.access_token ? { access_token: account.access_token } : {}),
    ...tokenFields(account),
    ...(githubLogin ? { githubLogin } : {}),
  };
}

/** Auth.js's adapter over the store. */
export function httpAdapter(): Adapter {
  return {
    createUser: async (user) =>
      reviveUser(await call<WireUser>('POST', '/signin/users', '/signin/users', { body: userBody(user) })),

    getUser: async (id) =>
      USER_ID.test(id) ? revivedOrNull(await call('GET', '/signin/users/:id', `/signin/users/${segment(id)}`)) : null,

    getUserByEmail: async (email) =>
      revivedOrNull(await call('POST', '/signin/users/by-email', '/signin/users/by-email', { body: { email } })),

    getUserByAccount: async ({ provider, providerAccountId }) => {
      const id = String(providerAccountId);
      if (!SIGN_IN_PROVIDERS.includes(provider) || !GITHUB_ACCOUNT_ID.test(id)) return null;
      return revivedOrNull(
        await call(
          'GET',
          '/signin/users/by-account/:provider/:providerAccountId',
          `/signin/users/by-account/${segment(provider)}/${segment(id)}`,
        ),
      );
    },

    updateUser: async ({ id, ...fields }) =>
      reviveUser(
        await call<WireUser>('PATCH', '/signin/users/:id', `/signin/users/${segment(id)}`, { body: userBody(fields) }),
      ),

    deleteUser: async (id) => {
      await deleteSignInUser(id, 'ssr');
    },

    linkAccount: async (account) => {
      await call('POST', '/signin/accounts', '/signin/accounts', { body: accountBody(account) });
    },

    unlinkAccount: async ({ provider, providerAccountId }) => {
      await call(
        'DELETE',
        '/signin/accounts/:provider/:providerAccountId',
        `/signin/accounts/${segment(provider)}/${segment(String(providerAccountId))}`,
        { timeoutMs: DELETE_TIMEOUT_MS },
      );
    },
  };
}

/**
 * After a token sign-in: its fresh tokens, and the GitHub account's node id and login, on that account's row. Throws
 * when the row is missing or the store does not answer, so the sign-in fails rather than leaving the row stale.
 */
export async function githubSignedIn(account: Account, profile?: Profile) {
  const id = String(account.providerAccountId);
  const githubId = typeof profile?.node_id === 'string' ? profile.node_id : undefined;
  const githubLogin = typeof profile?.login === 'string' ? profile.login : undefined;
  await call('PUT', '/signin/accounts/github/:providerAccountId', `/signin/accounts/github/${segment(id)}`, {
    body: {
      access_token: account.access_token,
      ...tokenFields(account),
      ...(githubId ? { githubId } : {}),
      ...(githubLogin ? { githubLogin } : {}),
    },
  });
}

/**
 * Deletes the user and every sign-in row of theirs. `client` when the person removes their data, `ssr` from Auth.js.
 * How many rows went.
 */
export async function deleteSignInUser(id: string, surface: SignInSurface) {
  return call<{ accounts: number; users: number }>('DELETE', '/signin/users/:id', `/signin/users/${segment(id)}`, {
    surface,
    timeoutMs: DELETE_TIMEOUT_MS,
  });
}

/**
 * Whether the person's token sign-in ended, so that only a new one gives a fetch on their own token. Asked once per
 * press, never on a page view. True only on the store's clear answer: one that fails, is late or says anything else is
 * no ended sign-in, and the fetch goes on.
 */
export async function tokenSignInEnded(githubLogin: string): Promise<boolean> {
  try {
    const answer = await call<{ state?: unknown } | null>(
      'GET',
      '/signin/token-state/:githubLogin',
      `/signin/token-state/${segment(githubLogin)}`,
      { surface: 'client', timeoutMs: TOKEN_STATE_TIMEOUT_MS },
    );
    return answer?.state === 'sign_in_again';
  } catch (error) {
    console.warn(`token sign-in state not known: ${(error as Error)?.message ?? error}`);
    return false;
  }
}

/** Whether the store can keep a GitHub grant. Throws when it does not answer. */
export async function storeGrantAvailability(): Promise<boolean> {
  const { available } = await call<{ available?: unknown }>(
    'GET',
    '/signin/grant-availability',
    '/signin/grant-availability',
  );
  return available === true;
}
