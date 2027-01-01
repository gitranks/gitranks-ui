'use client';

import { useSession } from 'next-auth/react';

import { NewsletterField } from './newsletter-field';
import { NewsletterMine } from './newsletter-mine';
import { SigninToSubscribe } from './signin-to-subscribe';
import { Skeleton } from '@/components/ui/skeleton';
import { newsletterAudience } from '@/lib/env.public';
import type { NewsletterSource } from '@/lib/newsletter/newsletter.types';

type Props = {
  source: NewsletterSource;
  /**
   * The weekly email's own page: a visitor it is not open to is asked to sign in, and a subscriber may unsubscribe.
   * Elsewhere that visitor sees nothing.
   */
  page?: boolean;
};

/** The form of the weekly email, on every page that has one. Nothing while the site does not offer it. */
export function NewsletterForm(props: Props) {
  const audience = newsletterAudience();
  return audience === 'off' ? null : <OfferedForm {...props} visitors={audience === 'all'} />;
}

function OfferedForm({ source, page = false, visitors }: Props & { visitors: boolean }) {
  const { status } = useSession();
  if (status === 'authenticated') return <NewsletterMine source={source} page={page} />;
  if (visitors && status === 'unauthenticated') return <NewsletterField source={source} />;
  if (visitors || page)
    return status === 'loading' ? <Skeleton className="h-24 w-full max-w-md" /> : <SigninToSubscribe />;
  return null;
}
