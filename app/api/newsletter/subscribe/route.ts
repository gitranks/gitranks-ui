import type { NextRequest } from 'next/server';

import { noStoreJson, signedOut } from '@/lib/api/respond';
import { newsletterAudience } from '@/lib/env.public';
import { followBodyOf, followCallerOf, followRefusalOf } from '@/lib/follow/follow-route';
import { subscribeToNewsletter } from '@/lib/newsletter/newsletter-api';
import { subscribeBodyOf } from '@/lib/newsletter/newsletter-request';
import { requestTouchOf, tabTouchOf } from '@/lib/tracking/request-touch';

/**
 * One press of Subscribe: `{ state }`, what became of it. The browser says which form was pressed and the address typed,
 * if one was; the person, their verified email, the visitor's network address and what brought the visit come from the
 * request.
 */
export async function POST(req: NextRequest) {
  const audience = newsletterAudience();
  if (audience === 'off') return noStoreJson({ error: 'not_found' }, 404);
  const refusal = followRefusalOf(req, { change: true });
  if (refusal) return refusal;

  const body = subscribeBodyOf(await followBodyOf(req));
  if (!body) return noStoreJson({ error: 'invalid' }, 400);
  const caller = await followCallerOf(req);
  if (audience === 'signed_in' && !caller.githubLogin) return signedOut();

  const { source, email } = body;
  const { touch, own } = requestTouchOf(req, tabTouchOf(body.touch, new Date()));
  const state = await subscribeToNewsletter(caller, { source, email, touch, own });
  return state ? noStoreJson({ state }) : noStoreJson({ error: 'unavailable' }, 503);
}
