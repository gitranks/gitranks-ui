import type { NewsletterSource, NewsletterView, SubscribeState, UnsubscribeState } from './newsletter.types';
import { readTabTouch } from '@/lib/tracking/tab-tags';

// The browser's side of the weekly email's routes. Each answers null for a refusal, a network error or an answer of
// another shape: the page then asks to try later.

export const NEWSLETTER_ROUTES = {
  state: '/api/newsletter/state',
  subscribe: '/api/newsletter/subscribe',
  unsubscribe: '/api/newsletter/unsubscribe',
} as const;

async function call<T extends { state: string }>(path: string, init: RequestInit): Promise<T | null> {
  try {
    const response = await fetch(path, { cache: 'no-store', ...init });
    if (!response.ok) return null;
    const body = (await response.json()) as T | null;
    return typeof body?.state === 'string' ? body : null;
  } catch {
    return null;
  }
}

const post = (body: unknown): RequestInit => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

export const readNewsletterView = () => call<NewsletterView>(NEWSLETTER_ROUTES.state, {});

/** The press itself; the tab's tag goes with it for a browser that keeps no cookie of what brought it. */
export const pressSubscribe = async (source: NewsletterSource, email?: string) =>
  (await call<{ state: SubscribeState }>(NEWSLETTER_ROUTES.subscribe, post({ source, email, touch: readTabTouch() })))
    ?.state ?? null;

export const pressUnsubscribe = async () =>
  (await call<{ state: UnsubscribeState }>(NEWSLETTER_ROUTES.unsubscribe, post({})))?.state ?? null;
