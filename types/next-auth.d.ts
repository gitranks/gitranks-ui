import { DefaultSession } from 'next-auth';

import type { AuthMode } from './auth-mode.types';

declare module 'next-auth' {
  interface User {
    githubLogin?: string;
  }

  interface Session extends DefaultSession {
    error?: string;
    /** Set for the first minutes after the person's first sign-in (`lib/auth/new-here.ts`). */
    newHere?: true;
    user: {
      githubLogin?: string;
      authMode?: AuthMode;
    } & DefaultSession['user'];
  }
}

declare module 'next-auth/jwt' {
  interface JWT extends DefaultJWT {
    error?: string;
    access_token?: string;
    expires_at?: number;
    refresh_token?: string;
    githubLogin?: string;
    authMode?: AuthMode;
    /** The session's email in lower case, when GitHub marked it verified at the sign-in; absent otherwise. */
    verifiedEmail?: string;
    /** The GitHub account's node id, as GitHub's own answer gave it at the sign-in; absent on a session from before. */
    githubNodeId?: string;
    /** The light sign-in's GitHub token, kept for the maintainers page alone and never put in the session it shows. */
    maintainerToken?: string;
    /** When `maintainerToken` stops being used, in milliseconds. */
    maintainerTokenExpiresAt?: number;
    /** A sign-up reported with no touch, by its random id and time: kept for minutes (`lib/tracking/sign-up-report.ts`). */
    signUp?: { id: string; at: number };
    /** When the person first signed in, in milliseconds: only while the weekly email is offered (`lib/auth/new-here.ts`). */
    newHereAt?: number;
  }
}
