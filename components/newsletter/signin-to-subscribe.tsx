'use client';

import { signIn } from 'next-auth/react';

import { NewsletterConsent } from './newsletter-consent';
import { Button } from '@/components/ui/button';
import { IDENTITY_PROVIDER } from '@/lib/auth/auth-providers';

/** For a visitor while the weekly email is for signed-in people: the sign-in, which comes back to this page. */
export const SigninToSubscribe = () => (
  <div className="flex flex-col items-start gap-2">
    <Button type="button" className="max-sm:min-h-11" onClick={() => signIn(IDENTITY_PROVIDER)}>
      Sign in with GitHub to subscribe
    </Button>
    <NewsletterConsent />
  </div>
);
