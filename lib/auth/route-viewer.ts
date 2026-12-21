import type { NextRequest } from 'next/server';
import type { Session } from 'next-auth';

/** A route handler's request under `auth()`: with the session it carries, null without one. */
export type AuthRequest = NextRequest & { auth: Session | null };
