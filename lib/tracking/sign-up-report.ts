import 'server-only';

import { cookies, headers } from 'next/headers';
import type { NextRequest } from 'next/server';
import type { JWT } from 'next-auth/jwt';

import { FIRST_TOUCH_COOKIE, hasPrivacySignal } from './first-touch';
import { requestTouchOf, tabTouchOf } from './request-touch';
import { sessionTokenOf } from '@/lib/auth/session-token';
import { visitReportsOn } from '@/lib/env.public';
import { signedFetch } from '@/lib/signed-fetch';

/** How long after the sign-up the tab may still say which post brought it. */
export const SIGN_UP_MARK_TTL_MS = 10 * 60 * 1000;
const TIMEOUT_MS = 5_000;

type SignUpMark = NonNullable<JWT['signUp']>;

/** One try: a count lost is logged, never the visitor's concern. */
async function send(report: { eventId: string } & Record<string, unknown>): Promise<void> {
  try {
    const response = await signedFetch(
      '/insight/cta/acted',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'gitranks_signup', ...report }),
        cache: 'no-store',
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
      'ssr',
    );
    if (!response.ok) throw new Error(`answered ${response.status}`);
  } catch (error) {
    console.warn(`a sign-up was not reported: ${(error as Error)?.message ?? error}`);
  }
}

/**
 * Whether this person had their data removed before: the sign-in rows went with it, so they look new, and were counted
 * when they were. An API that does not say is taken for a no.
 */
async function isBack(githubLogin: unknown): Promise<boolean> {
  if (typeof githubLogin !== 'string' || !githubLogin) return false;
  try {
    const init = { cache: 'no-store', signal: AbortSignal.timeout(TIMEOUT_MS) } as const;
    const response = await signedFetch('/user-removal/status', init, 'ssr', githubLogin);
    return response.ok && ((await response.json()) as { removed?: unknown }).removed === true;
  } catch {
    return false;
  }
}

/**
 * Reports a new user with what first brought their browser: a random id, and nothing that names the person. Not waited
 * for, and not sent for someone who had their data removed before. A browser that sends a privacy signal has no
 * first-touch cookie, and its tab cannot be read here: the mark this answers goes into the session, so the tab can add
 * its tag to the same report (`reportSignUpTouch`).
 */
export async function reportSignUp(now: Date, githubLogin: unknown): Promise<SignUpMark | undefined> {
  if (!visitReportsOn('actions')) return undefined;
  const eventId = crypto.randomUUID();
  try {
    const request = { cookies: await cookies(), headers: await headers() };
    const { touch, own } = requestTouchOf(request, undefined);
    void isBack(githubLogin).then((back) => (back ? undefined : send({ eventId, touch: touch ?? null, own })));
    return !touch && hasPrivacySignal(request.headers) ? { id: eventId, at: now.getTime() } : undefined;
  } catch (error) {
    console.warn(`a sign-up was not reported: ${(error as Error)?.message ?? error}`);
    return undefined;
  }
}

const isFresh = ({ at }: SignUpMark, now: number) => now - at < SIGN_UP_MARK_TTL_MS;

/** Drops the sign-up's mark from `token` once its time is over. */
export function dropExpiredSignUp(token: JWT, now: number): void {
  if (token.signUp && !isFresh(token.signUp, now)) delete token.signUp;
}

/**
 * Adds the tab's tag to the sign-up just reported. The report's id comes from the session alone: a request without a
 * fresh mark, from a browser that sends no privacy signal, or that holds the cookie after all, sends nothing.
 */
export async function reportSignUpTouch(req: NextRequest, sent: unknown, now: Date): Promise<void> {
  if (!visitReportsOn('actions')) return;
  const touch = tabTouchOf(sent, now);
  if (!touch || !hasPrivacySignal(req.headers) || req.cookies.has(FIRST_TOUCH_COOKIE)) return;
  const session = await sessionTokenOf(req);
  const mark = session?.signUp;
  if (!mark || !isFresh(mark, now.getTime()) || (await isBack(session.githubLogin))) return;
  await send({ eventId: mark.id, touchOnly: true, touch });
}
