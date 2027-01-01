import 'server-only';

import { FIRST_TOUCH_COOKIE, type FirstTouch, isFromEurope, keptTouchOf, OWN_BROWSER_COOKIE } from './first-touch';
import { isLinkTag } from './link-tag';

/** A request's cookies, read the same from a route's request and from `next/headers`. */
type Cookies = { get(name: string): { value: string } | undefined };
type Request = { cookies: Cookies; headers: Headers };

/** The touch a page sends from its tab (`readTabTouch`), if it is one: a tag and when it was reported, never ahead of now. */
export function tabTouchOf(sent: unknown, now: Date): FirstTouch | undefined {
  const { tag, landedAt } = (sent ?? {}) as { tag?: unknown; landedAt?: unknown };
  const at = typeof landedAt === 'string' ? Date.parse(landedAt) : Number.NaN;
  if (!isLinkTag(tag) || Number.isNaN(at)) return undefined;
  return { tag, landedAt: new Date(Math.min(at, now.getTime())).toISOString() };
}

/** The cookie's touch. In Europe a cookie set elsewhere is not read: its next visit there removes it. */
export const cookieTouchOf = ({ cookies, headers }: Request): FirstTouch | undefined =>
  isFromEurope(headers) ? undefined : keptTouchOf(cookies.get(FIRST_TOUCH_COOKIE)?.value)?.touch;

/**
 * What first brought the browser behind a request: the cookie's touch, else what its open tab remembers. In Europe and
 * with a privacy signal no cookie is set (`keepsNoFirstTouch`), so there only the tab can say it.
 */
export function requestTouchOf(request: Request, tabTouch: FirstTouch | undefined): { touch?: FirstTouch; own?: true } {
  const { cookies } = request;
  const touch = cookieTouchOf(request) ?? tabTouch;
  return { ...(touch ? { touch } : {}), ...(cookies.get(OWN_BROWSER_COOKIE) ? { own: true } : {}) };
}
