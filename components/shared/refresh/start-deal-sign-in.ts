import { signIn } from 'next-auth/react';

import { dealReturnPathOf, keepDealSignIn } from './deal-sign-in';
import type { IDENTITY_PROVIDER, TOKEN_PROVIDER } from '@/lib/auth/auth-providers';

/** Starts a sign-in after which `page` (`dealPageOf`) takes the next step by itself, once the sign-in went through. */
export function startDealSignIn(page: string, provider: typeof IDENTITY_PROVIDER | typeof TOKEN_PROVIDER) {
  const now = Date.now();
  keepDealSignIn(page, now);
  return signIn(provider, { redirectTo: dealReturnPathOf(window.location.href, now) });
}
