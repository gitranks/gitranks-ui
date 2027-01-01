import type { NewsletterSource, SubscribeBody } from './newsletter.types';
import { NewsletterFormSource } from '@/types/generated/graphql';

// What the subscribe route takes from the browser, checked before anything is asked. Who is asking is never read from it.

/** The longest address there is. */
const EMAIL_MAX = 254;

const SOURCES: ReadonlySet<unknown> = new Set(Object.values(NewsletterFormSource).map((name) => name.toLowerCase()));
const isSource = (value: unknown): value is NewsletterSource => SOURCES.has(value);

/** The body of a press, or null for one of another shape. Whether `email` is an address is the API's to say. */
export function subscribeBodyOf(body: unknown): SubscribeBody | null {
  if (typeof body !== 'object' || body === null) return null;
  const { source, email, touch } = body as Record<string, unknown>;
  if (!isSource(source)) return null;
  if (email === undefined) return { source, touch };
  if (typeof email !== 'string') return null;
  const typed = email.trim();
  return typed && typed.length <= EMAIL_MAX ? { source, email: typed, touch } : null;
}
