import type { NextRequest } from 'next/server';
import type { Session } from 'next-auth';

/** A route handler's request under `auth()`: with the session it carries, null without one. */
export type AuthRequest = NextRequest & { auth: Session | null };

/**
 * The signed-in person's GitHub login, for a route handler; undefined signed out, and for a session that carries an
 * error, which needs a new sign-in. The one way a handler asks who is there: never `req.auth` alone.
 */
export const viewerOf = (req: { auth: Session | null }): string | undefined =>
  req.auth && !req.auth.error ? req.auth.user.githubLogin : undefined;
