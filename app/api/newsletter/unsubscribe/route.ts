import type { NextRequest } from 'next/server';

import { noStoreJson, signedOut } from '@/lib/api/respond';
import { newsletterAudience } from '@/lib/env.public';
import { followCallerOf, followRefusalOf } from '@/lib/follow/follow-route';
import { unsubscribeFromNewsletter } from '@/lib/newsletter/newsletter-api';

/** Takes the signed-in viewer off the weekly email's list: `{ state }`. */
export async function POST(req: NextRequest) {
  if (newsletterAudience() === 'off') return noStoreJson({ error: 'not_found' }, 404);
  const refusal = followRefusalOf(req, { change: true });
  if (refusal) return refusal;
  const caller = await followCallerOf(req);
  if (!caller.githubLogin) return signedOut();
  const state = await unsubscribeFromNewsletter(caller);
  return state ? noStoreJson({ state }) : noStoreJson({ error: 'unavailable' }, 503);
}
