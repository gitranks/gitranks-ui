import { signIn } from 'next-auth/react';
import { toast } from 'sonner';

import { REFRESH_TOASTS } from './refresh-messages';
import { TOKEN_PROVIDER } from '@/lib/auth/auth-providers';

/**
 * Says the sign-in ended and offers the token sign-in: for a visitor whose page still holds one. The light sign-in
 * would swap their token session for one without a token.
 */
export const offerTokenSignIn = () =>
  toast.error(REFRESH_TOASTS.signInAgain, {
    action: { label: 'Sign in', onClick: () => signIn(TOKEN_PROVIDER) },
  });
