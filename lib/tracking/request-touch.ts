import 'server-only';

import { FIRST_TOUCH_COOKIE, type FirstTouch, hasPrivacySignal, keptTouchOf, OWN_BROWSER_COOKIE } from './first-touch';
import { isLinkTag } from './link-tag';

/** A request's cookies, read the same from a route's request and from `next/headers`. */
type Cookies = { get(name: string): { value: string } | undefined };

/** The touch a page sends from its tab (`readTabTouch`), if it is one: a tag and when it was reported, never ahead of now. */
export function tabTouchOf(sent: unknown, now: Date): FirstTouch | undefined {
  const { tag, landedAt } = (sent ?? {}) as { tag?: unknown; landedAt?: unknown };
  const at = typeof landedAt === 'string' ? Date.parse(landedAt) : Number.NaN;
  if (!isLinkTag(tag) || Number.isNaN(at)) return undefined;
  return { tag, landedAt: new Date(Math.min(at, now.getTime())).toISOString() };
}

/**
 * What first brought the browser behind a request: the cookie's touch. A browser that sends a privacy signal has no
 * such cookie, and what its tab remembers is taken instead; from any other browser that is ignored.
 */
export function requestTouchOf(
  { cookies, headers }: { cookies: Cookies; headers: Headers },
  tabTouch: FirstTouch | undefined,
): { touch?: FirstTouch; own?: true } {
  const kept = keptTouchOf(cookies.get(FIRST_TOUCH_COOKIE)?.value)?.touch;
  const touch = kept ?? (hasPrivacySignal(headers) ? tabTouch : undefined);
  return { ...(touch ? { touch } : {}), ...(cookies.get(OWN_BROWSER_COOKIE) ? { own: true } : {}) };
}
