import type { Route } from 'next';
import { signIn } from 'next-auth/react';

import { IDENTITY_PROVIDER } from '@/lib/auth/auth-providers';

/** Where the sign-in brings the visitor back: Contribute's landing, where they asked for it. */
export const SIGN_IN_ROUTE: Route = '/contribute';

/** The identity sign-in (read-only profile and email), back to the landing. */
export const startSignIn = () => signIn(IDENTITY_PROVIDER, { redirectTo: SIGN_IN_ROUTE });
