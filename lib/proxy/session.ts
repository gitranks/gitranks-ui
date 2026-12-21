import type { NextRequest } from 'next/server';

import { SESSION_COOKIE, SESSION_HINT_COOKIE } from '@/lib/auth/session-hint';

/** What a request's cookies say of its session: one (valid or not), only the hint that there was one, or nothing. */
export type SessionState = 'none' | 'hint-only' | 'cookie';

/** Whether the request carries a session cookie, in any of its names (valid or not: the page decides). */
export const hasSession = (request: NextRequest): boolean =>
  request.cookies.getAll().some(({ name }) => SESSION_COOKIE.test(name));

export const sessionStateOf = (request: NextRequest): SessionState =>
  hasSession(request) ? 'cookie' : request.cookies.has(SESSION_HINT_COOKIE) ? 'hint-only' : 'none';
