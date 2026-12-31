import type { NextRequest } from 'next/server';

import { noStoreJson, signedOut } from '@/lib/api/respond';
import { newsletterAudience } from '@/lib/env.public';
import { followCallerOf } from '@/lib/follow/follow-route';
import { readNewsletter } from '@/lib/newsletter/newsletter-api';

/** Whether the signed-in viewer gets the weekly email: `{ state, address }`, the address with its middle hidden. */
export async function GET(req: NextRequest) {
  if (newsletterAudience() === 'off') return noStoreJson({ error: 'not_found' }, 404);
  const caller = await followCallerOf(req);
  if (!caller.githubLogin) return signedOut();
  const view = await readNewsletter(caller);
  return view ? noStoreJson(view) : noStoreJson({ error: 'unavailable' }, 503);
}
