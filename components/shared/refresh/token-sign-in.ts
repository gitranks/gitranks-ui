import { signIn } from 'next-auth/react';
import { toast } from 'sonner';

import { keepDealSignIn } from './deal-sign-in';
import { REFRESH_TOASTS } from './refresh-messages';
import { TOKEN_PROVIDER } from '@/lib/auth/auth-providers';

/**
 * Says the sign-in ended and offers the token sign-in: for a visitor whose page still holds one. The light sign-in
 * would swap their token session for one without a token. One at a time, and it stays until closed. With `page`
 * (`dealPageOf`), the press that found it out goes on by itself on that page after the sign-in.
 */
export const offerTokenSignIn = (page?: string) =>
  toast.error(REFRESH_TOASTS.signInAgain, {
    id: 'token-sign-in',
    duration: Infinity,
    closeButton: true,
    action: {
      label: 'Sign in',
      onClick: () => {
        if (page) keepDealSignIn(page, Date.now());
        void signIn(TOKEN_PROVIDER);
      },
    },
  });
