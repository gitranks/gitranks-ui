/*
 * The first touch: which of our posts, or which site, first brought this browser. Kept for 30 days in a cookie only the
 * server reads. It holds a post's tag, a site's host or a campaign, a page (`reported-page.ts`) and a time.
 */

import { isOutsideEuropeCode } from '@/lib/visitor-region/europe';

export const FIRST_TOUCH_COOKIE = 'gr_ft';
/** Marks a browser of ours, whose visits and actions are told apart. */
export const OWN_BROWSER_COOKIE = 'gr_own';

const FIELDS = ['tag', 'referrerHost', 'source', 'path'] as const;
type TouchFields = Partial<Record<(typeof FIELDS)[number], string>>;

/** `landedAt`: when the visit began, an ISO time. */
export type FirstTouch = TouchFields & { landedAt: string };
/** 3: a post's tag, or a campaign of a site we post on. 2: such a site. 1: any other. The API says which. */
export type TouchStrength = 1 | 2 | 3;
export type KeptTouch = { touch: FirstTouch; strength: TouchStrength };

export const firstTouchCookieOptions = (secure: boolean) =>
  ({ httpOnly: true, secure, sameSite: 'lax', path: '/', maxAge: 30 * 24 * 60 * 60 }) as const;

const isStrength = (value: unknown): value is TouchStrength => value === 1 || value === 2 || value === 3;

/** The touch's fields that are text; of any shape before, so each is looked at. */
function fieldsOf(value: unknown): TouchFields {
  const given = (value ?? {}) as Record<string, unknown>;
  return Object.fromEntries(
    FIELDS.filter((name) => typeof given[name] === 'string' && given[name]).map((name) => [name, given[name]]),
  );
}

/** Whether a touch says what brought the visit; the page alone does not. */
const namesOrigin = ({ tag, referrerHost, source }: TouchFields) => Boolean(tag || referrerHost || source);

/** The API's answer to a report as a touch to keep; null when it names no origin, or is not such an answer. */
export function answeredTouchOf(answer: unknown, now: Date): KeptTouch | 'unanswered' | null {
  const { touch, strength } = (answer ?? {}) as { touch?: unknown; strength?: unknown };
  if (!isStrength(strength) || !touch || typeof touch !== 'object') return 'unanswered';
  const fields = fieldsOf(touch);
  return namesOrigin(fields) ? { touch: { ...fields, landedAt: now.toISOString() }, strength } : null;
}

/** The cookie's touch; null when there is none or it is not whole. */
export function keptTouchOf(cookie: string | undefined): KeptTouch | null {
  if (!cookie) return null;
  try {
    const { strength, landedAt, ...rest } = JSON.parse(cookie) as Record<string, unknown>;
    if (!isStrength(strength) || typeof landedAt !== 'string' || Number.isNaN(Date.parse(landedAt))) return null;
    const fields = fieldsOf(rest);
    return namesOrigin(fields) ? { touch: { ...fields, landedAt }, strength } : null;
  } catch {
    return null;
  }
}

export const firstTouchCookieOf = ({ touch, strength }: KeptTouch): string => JSON.stringify({ ...touch, strength });

/** A stored touch gives way only to a stronger one: between equals the first stays. */
export const replacesTouch = (stored: KeptTouch | null, next: KeptTouch) => !stored || next.strength > stored.strength;

/** Global Privacy Control, or Do Not Track. */
export const hasPrivacySignal = (headers: Headers) => headers.get('sec-gpc') === '1' || headers.get('dnt') === '1';

/** Whether a request comes from Europe, or from a country the edge in front of the site did not name. */
export const isFromEurope = (headers: Headers) => !isOutsideEuropeCode(headers.get('cf-ipcountry'));

/** Whether a browser gets no first-touch cookie: one that sends a privacy signal, and any in Europe. */
export const keepsNoFirstTouch = (headers: Headers) => hasPrivacySignal(headers) || isFromEurope(headers);
