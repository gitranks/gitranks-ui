import 'server-only';

import {
  NewsletterStateDocument,
  NewsletterSubscribeDocument,
  NewsletterUnsubscribeDocument,
} from './graphql/newsletter.generated';
import type { NewsletterSource, NewsletterView, SubscribeState, UnsubscribeState } from './newsletter.types';
import type { FollowCaller } from '@/lib/follow/follow-api';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import type { FirstTouch } from '@/lib/tracking/first-touch';

// The weekly email's list, asked for one person. Each answers null when the API did not: the page then asks to try later.

/** The longest a call waits for the API. */
const TIMEOUT_MS = 15_000;

const lower = <T extends string>(value: T) => value.toLowerCase() as Lowercase<T>;

const signedAs = ({ githubLogin, accountEmail, accountEmailVerified }: FollowCaller) =>
  ({
    source: 'client',
    githubLogin,
    accountEmail,
    accountEmailVerified,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  }) as const;

/** Whether the signed-in viewer gets the weekly email, and at which address. */
export async function readNewsletter(caller: FollowCaller): Promise<NewsletterView | null> {
  try {
    const { newsletterState } = await graphqlDirect(NewsletterStateDocument, {}, signedAs(caller));
    return newsletterState ? { state: lower(newsletterState.state), address: newsletterState.address ?? null } : null;
  } catch {
    return null;
  }
}

/**
 * One press of Subscribe. A signed-in person's verified address is read from the signed call, never from what was
 * typed; the visit is named only by the tag of the post that brought it.
 */
export async function subscribeToNewsletter(
  caller: FollowCaller,
  { source, email, touch, own }: { source: NewsletterSource; email?: string; touch?: FirstTouch; own?: true },
): Promise<SubscribeState | null> {
  const input = {
    source: source.toUpperCase() as Uppercase<NewsletterSource>,
    email,
    ...(touch?.tag ? { tag: touch.tag, landedAt: touch.landedAt } : {}),
    own,
    visitorAddress: caller.visitorAddress,
  };
  try {
    const { newsletterSubscribe } = await graphqlDirect(NewsletterSubscribeDocument, { input }, signedAs(caller));
    return newsletterSubscribe ? lower(newsletterSubscribe.state) : null;
  } catch {
    return null;
  }
}

/** Takes the signed-in viewer off the list. */
export async function unsubscribeFromNewsletter(caller: FollowCaller): Promise<UnsubscribeState | null> {
  try {
    const { newsletterUnsubscribe } = await graphqlDirect(NewsletterUnsubscribeDocument, {}, signedAs(caller));
    return newsletterUnsubscribe ? lower(newsletterUnsubscribe.state) : null;
  } catch {
    return null;
  }
}
