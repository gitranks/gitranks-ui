import 'server-only';

import { type NextRequest, NextResponse } from 'next/server';

import {
  answeredTouchOf,
  FIRST_TOUCH_COOKIE,
  firstTouchCookieOf,
  firstTouchCookieOptions,
  hasPrivacySignal,
  isFromEurope,
  type KeptTouch,
  keepsNoFirstTouch,
  keptTouchOf,
  OWN_BROWSER_COOKIE,
  replacesTouch,
} from './first-touch';
import { isLinkTag } from './link-tag';
import { AGENT_SIGN_IN_PAGE, reportedPathOf } from './reported-page';
import { rejectWrongOrigin } from '@/lib/api/reject-wrong-origin';
import { NO_STORE } from '@/lib/api/respond';
import { SESSION_COOKIE, SESSION_HINT_COOKIE } from '@/lib/auth/session-hint';
import { ownBrowserKey } from '@/lib/env';
import { signedFetch } from '@/lib/signed-fetch';

/** A report is a few short fields; anything larger is not one. */
const MAX_BODY = 2_000;
/** The API takes these headers up to these lengths. */
const MAX_ADDRESS = 128;
const MAX_BROWSER = 512;
const TIMEOUT_MS = 5_000;

const YEAR = 365 * 24 * 60 * 60;

const ADDRESS_MINUTE_CAP = 10;
/** The reports of each address in this minute, those with none together. In memory: a restart only forgets the minute. */
const minute = { at: 0, byAddress: new Map<string, number>() };

function isOverCap(address: string, now: number): boolean {
  const at = Math.floor(now / 60_000);
  if (minute.at !== at) {
    minute.at = at;
    minute.byAddress.clear();
  }
  const count = (minute.byAddress.get(address) ?? 0) + 1;
  minute.byAddress.set(address, count);
  return count > ADDRESS_MINUTE_CAP;
}

const textOf = (value: unknown) => (typeof value === 'string' && value ? value : undefined);

async function reportOf(req: NextRequest): Promise<Record<string, unknown> | null> {
  if (Number(req.headers.get('content-length')) > MAX_BODY) return null;
  try {
    const text = await req.text();
    const report: unknown = text.length <= MAX_BODY ? JSON.parse(text) : null;
    return report && typeof report === 'object' ? (report as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** The visitor's address, from the header a sender cannot choose; the forwarded one where that header is absent. */
const addressOf = (headers: Headers) =>
  (headers.get('cf-connecting-ip') || headers.get('x-forwarded-for')?.split(',')[0] || '').trim().slice(0, MAX_ADDRESS);

/** Sent by a page of another site, in its reader's name. */
export const isFromAnotherSite = (req: NextRequest) =>
  (req.headers.get('sec-fetch-site') ?? 'same-origin') !== 'same-origin' || rejectWrongOrigin(req) === true;

/** The page the report is about, as far as it may be named: its path, and its address, which has no query either. */
function pageOf(headers: Headers, reported: string | undefined): { path?: string; referer?: string } {
  const sender = headers.get('referer');
  const page = sender && URL.canParse(sender) ? new URL(sender) : null;
  const given = reported ?? page?.pathname;
  const path = given && reportedPathOf(given);
  return { path: path || undefined, referer: page ? `${page.origin}${path || ''}` : undefined };
}

/** Back from GitHub's sign-in, not a visit from GitHub. */
const isSignInReturn = (req: NextRequest, referrerHost: string | undefined) =>
  referrerHost === 'github.com' &&
  req.cookies.getAll().some(({ name }) => name === SESSION_HINT_COOKIE || SESSION_COOKIE.test(name));

/**
 * How a visit began, reported by the page (`components/infra/visit-tracker.tsx`): passed on with the visitor's address,
 * its country and the browser; with a privacy signal the address goes as `addressOnce`. The answer sets the first-touch
 * cookie from what the API kept of the report, never from the browser's own text; a browser in Europe or with a privacy
 * signal gets none, and in Europe one set elsewhere goes. A report from another site's page is not taken, and an agent
 * that opens its sign-in is no visit. `?own=` marks the browser as ours for a year (`0` ends it), and its reports say
 * so. Always 204: nothing here is the page's concern.
 */
export async function answerVisitReport(req: NextRequest, now: Date): Promise<NextResponse> {
  const done = new NextResponse(null, { status: 204, headers: NO_STORE });
  const address = addressOf(req.headers);
  const report = isFromAnotherSite(req) ? null : await reportOf(req);
  if (!report || isOverCap(address, now.getTime())) return done;

  const secure = process.env.NODE_ENV === 'production';
  let own = req.cookies.has(OWN_BROWSER_COOKIE);
  if (report.own === '0') {
    own = false;
    done.cookies.set(OWN_BROWSER_COOKIE, '', { path: '/', maxAge: 0 });
  } else if (ownBrowserKey() && report.own === ownBrowserKey()) {
    own = true;
    done.cookies.set(OWN_BROWSER_COOKIE, '1', { httpOnly: true, secure, sameSite: 'lax', path: '/', maxAge: YEAR });
  }

  // `shortId`: a page kept from before this form sends its tag under that name.
  const tag = textOf(report.t) ?? textOf(report.shortId);
  const page = pageOf(req.headers, textOf(report.path));
  const isArrival = page.path !== AGENT_SIGN_IN_PAGE;
  const host = isArrival ? textOf(report.referrerHost) : undefined;
  const referrerHost = isSignInReturn(req, host) ? undefined : host;
  const source = isArrival ? textOf(report.source) : undefined;
  const badge = report.badge === true || undefined;
  if (!tag && !referrerHost && !source && !badge) return done;

  let answered: KeptTouch | 'unanswered' | null = 'unanswered';
  try {
    const response = await signedFetch(
      '/insight/cta/log',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shortId: tag,
          referrerHost,
          source,
          badge,
          ...page,
          own: own || undefined,
          webdriver: report.webdriver === true || undefined,
          // Under this name the address is counted by and never stored; it is sent under one of the two.
          [hasPrivacySignal(req.headers) ? 'addressOnce' : 'ip']: address || undefined,
          country: req.headers.get('cf-ipcountry') || undefined,
          userAgent: req.headers.get('user-agent')?.slice(0, MAX_BROWSER) || undefined,
        }),
        cache: 'no-store',
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
      'client',
    );
    if (response.ok) answered = answeredTouchOf(await response.json(), now);
  } catch {
    // The visit is not counted; its tag is still kept below.
  }
  if (keepsNoFirstTouch(req.headers)) {
    if (isFromEurope(req.headers) && req.cookies.has(FIRST_TOUCH_COOKIE)) {
      done.cookies.set(FIRST_TOUCH_COOKIE, '', { path: '/', maxAge: 0 });
    }
    return done;
  }

  const tagAlone: KeptTouch | null = isLinkTag(tag)
    ? { touch: { tag, landedAt: now.toISOString() }, strength: 3 }
    : null;
  const next = answered === 'unanswered' ? tagAlone : answered;
  if (next && replacesTouch(keptTouchOf(req.cookies.get(FIRST_TOUCH_COOKIE)?.value), next)) {
    done.cookies.set(FIRST_TOUCH_COOKIE, firstTouchCookieOf(next), firstTouchCookieOptions(secure));
  }
  return done;
}
