import type { Adapter } from 'next-auth/adapters';
import type { JWT } from 'next-auth/jwt';

import { isGrantAvailable } from './grant-availability';
import { CONTRIBUTE_PROVIDER } from '@/lib/auth-providers';

/** Where GitHub's consent lands when it came from another GitHub account than the signed-in one. */
export const GRANT_REFUSED_PATH = '/my/settings/github?grant=refused';
/** Where it lands when a grant cannot be stored (the app is not configured here, or the sign-in store cannot keep it). */
export const GRANT_UNAVAILABLE_PATH = '/my/settings/github?grant=unavailable';

type ReadSession = () => Promise<JWT | null>;

/**
 * The adapter with the GitHub grant's rows. The grant never finds a user, so each time it is given it is linked to
 * the signed-in user (the session's own, never another): the row goes to the sign-in store as Auth.js gave it, with
 * the signed-in person's GitHub login.
 */
export function withContributeGrant(adapter: Adapter, readSession: ReadSession): Adapter {
  return {
    ...adapter,
    getUserByAccount: async (account) =>
      account.provider === CONTRIBUTE_PROVIDER ? null : ((await adapter.getUserByAccount?.(account)) ?? null),
    linkAccount: async (account) => {
      if (account.provider !== CONTRIBUTE_PROVIDER) {
        await adapter.linkAccount?.(account);
        return;
      }
      const session = await readSession();
      // Only to the signed-in user: a user lookup that failed reads as signed out, and Auth.js would then link the grant
      // to a user it just made.
      if (!session?.sub || account.userId !== session.sub) {
        throw new Error('The GitHub grant is linked to the signed-in user only');
      }
      const githubLogin = session.githubLogin;
      await adapter.linkAccount?.({ ...account, ...(githubLogin ? { githubLogin } : {}) });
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
