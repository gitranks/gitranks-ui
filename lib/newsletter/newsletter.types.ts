import type {
  NewsletterFormSource,
  NewsletterSubscribeState,
  NewsletterUnsubscribeState,
  NewsletterViewerState,
} from '@/types/generated/graphql';

/** The part of the site a form stands in. */
export type NewsletterSource = Lowercase<NewsletterFormSource>;

/** What became of a press of Subscribe. */
export type SubscribeState = Lowercase<NewsletterSubscribeState>;
export type UnsubscribeState = Lowercase<NewsletterUnsubscribeState>;

/** Whether the signed-in viewer gets the weekly email, and the address with its middle hidden, when we know one. */
export type NewsletterView = { state: Lowercase<NewsletterViewerState>; address: string | null };

/** What the browser sends with a press: `email` only when one was typed, `touch` what the open tab remembers. */
export type SubscribeBody = { source: NewsletterSource; email?: string; touch?: unknown };
