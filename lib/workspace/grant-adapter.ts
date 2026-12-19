import type { Adapter } from 'next-auth/adapters';
import type { JWT } from 'next-auth/jwt';

import { sealedGrantAccount } from './grant-account';
import { isGrantAvailable } from './grant-availability';
import { CONTRIBUTE_PROVIDER } from '@/lib/auth-providers';

/** Where GitHub's consent lands when it came from another GitHub account than the signed-in one. */
export const GRANT_REFUSED_PATH = '/my/settings/github?grant=refused';
/** Where it lands when a grant cannot be stored here (the app or its key ring is not configured). */
export const GRANT_UNAVAILABLE_PATH = '/my/settings/github?grant=unavailable';

type ReadSession = () => Promise<JWT | null>;

/** The row the adapter just inserted, as it answers it: its own id and the user's, in the stored form. */
type InsertedRow = { _id?: unknown; userId?: unknown };

/**
 * Deletes the user's rows of `provider` other than `keep`. Ids are passed in their stored form, as the adapter
 * answered them.
 */
export type RemoveOtherGrants = (rows: { provider: string; userId: unknown; keep: unknown }) => Promise<void>;

/**
 * Where the grant row goes. `http`: to the sign-in store as Auth.js gave it, with the signed-in person's login; the
 * store replaces the user's older grant rows in the same call. `mongo`: sealed here, then the older rows removed
 * through `removeOtherGrants`.
 */
export type GrantStore = { kind: 'http' } | { kind: 'mongo'; removeOtherGrants: RemoveOtherGrants };

/**
 * The adapter with the GitHub grant's rows. The grant never finds a user, so each time it is given it is linked to
 * the signed-in user (the session's own, never another): the new row is inserted first, then the user's older grant
 * rows go, so a grant given again (after a revoke on GitHub, say) keeps the new token, and a failed insert keeps the
 * old row. The row carries the signed-in user's GitHub login. On the `mongo` path its token is sealed here, never
 * written in the clear (sealing throws before anything is written).
 */
export function withContributeGrant(adapter: Adapter, readSession: ReadSession, store: GrantStore): Adapter {
  const made = madeUsers();

  /**
   * A refused grant's user: Auth.js made it just before (`createUser`, then `linkAccount`), so it would be left with no
   * account. Deleted only when this adapter made it in this sign-in, so it holds nothing else; any other is kept, its
   * id logged.
   */
  const dropRefusedUser = async (userId: string) => {
    if (!made.take(userId)) {
      console.error(`grant refused: user ${userId} was not made by this sign-in, so it is kept`);
      return;
    }
    try {
      await adapter.deleteUser?.(userId);
    } catch (error) {
      console.error(`grant refused: the user made for it (${userId}) was not deleted: ${(error as Error)?.message}`);
    }
  };

  return {
    ...adapter,
    ...(adapter.createUser
      ? {
          createUser: async (user) => {
            const created = await adapter.createUser!(user);
            made.add(created.id);
            return created;
          },
        }
      : {}),
    getUserByAccount: async (account) =>
      account.provider === CONTRIBUTE_PROVIDER ? null : ((await adapter.getUserByAccount?.(account)) ?? null),
    linkAccount: async (account) => {
      if (account.provider !== CONTRIBUTE_PROVIDER) {
        made.take(account.userId);
        await adapter.linkAccount?.(account);
        return;
      }
      const session = await readSession();
      // Only to the signed-in user: a user lookup that failed reads as signed out, and Auth.js would then link the grant
      // to a user it just made.
      if (!session?.sub || account.userId !== session.sub) {
        await dropRefusedUser(account.userId);
        throw new Error('The GitHub grant is linked to the signed-in user only');
      }
      made.take(account.userId);
      const githubLogin = session.githubLogin;
      if (store.kind === 'http') {
        await adapter.linkAccount?.({ ...account, ...(githubLogin ? { githubLogin } : {}) });
        return;
      }
      const row = sealedGrantAccount(account, { githubLogin });
      const inserted = (await adapter.linkAccount?.(row)) as InsertedRow | null | undefined;
      if (inserted?._id && inserted.userId) {
        await store.removeOtherGrants({ provider: CONTRIBUTE_PROVIDER, userId: inserted.userId, keep: inserted._id });
      }
    },
  };
}

/** How long a user made by `createUser` counts as made by this sign-in, waiting for its first link. */
const MADE_TTL_MS = 60_000;

/** The ids `createUser` made and no link has taken yet, each for `MADE_TTL_MS` at most. */
function madeUsers(now: () => number = Date.now) {
  const until = new Map<string, number>();
  const prune = () => {
    const at = now();
    for (const [id, end] of until) if (end <= at) until.delete(id);
  };
  return {
    add(id: string) {
      prune();
      until.set(id, now() + MADE_TTL_MS);
    },
    /** Whether `id` was made here and is still waiting; it waits no more either way. */
    take(id: string): boolean {
      prune();
      return until.delete(id);
    },
  };
}

const sameLogin = (a: unknown, b: unknown) =>
  typeof a === 'string' && typeof b === 'string' && !!a && a.toLowerCase() === b.toLowerCase();

/**
 * Whether GitHub's consent may be linked: only when it can be stored, from a signed-in session, and for the GitHub
 * account it is signed in with. Anything else goes back to Settings with a note; the grant is never a way to sign in.
 */
export async function grantSignInAllowed(
  profile: Record<string, unknown> | undefined,
  readSession: ReadSession,
  available: () => boolean | Promise<boolean> = isGrantAvailable,
): Promise<true | string> {
  if (!(await available())) return GRANT_UNAVAILABLE_PATH;
  const session = await readSession();
  return sameLogin(session?.githubLogin, profile?.login) || GRANT_REFUSED_PATH;
}
