import 'server-only';

import { headers } from 'next/headers';

import type { NewsletterView } from './newsletter.types';
import { readNewsletter } from './newsletter-api';
import { newsletterAudience } from '@/lib/env.public';
import { followCallerOf } from '@/lib/follow/follow-route';

/**
 * What Settings' "Weekly email" row shows; null for no row: the email is not offered, the list takes nobody and the
 * person is not on it, or it did not load.
 */
export async function loadNewsletterRow(): Promise<NewsletterView | null> {
  if (newsletterAudience() === 'off') return null;
  const caller = await followCallerOf({ headers: await headers() });
  if (!caller.githubLogin) return null;
  const view = await readNewsletter(caller);
  return view && view.state !== 'off' && view.state !== 'full' ? view : null;
}
