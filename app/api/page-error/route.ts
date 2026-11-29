import { NextResponse } from 'next/server';

import type { AuthRequest } from '@/app/api/profile/[login]/route';
import { auth } from '@/auth';

/** The longest path, digest, error name and message a log line keeps. */
const PATH_LENGTH = 200;
const DIGEST_LENGTH = 40;
const NAME_LENGTH = 60;
const MESSAGE_LENGTH = 200;

/** A field of the report as one plain line, cut to its length; empty when it is not text. */
const lineOf = (value: unknown, length: number) =>
  typeof value === 'string'
    ? value
        .replace(/[\r\n\t]+/g, ' ')
        .trim()
        .slice(0, length)
    : '';

/**
 * A "try again" page reports what it caught (`components/workspace/try-again.tsx`): logged as one line with the
 * signed-in login, so a person who writes that a page did not load can be traced. A server error comes with its
 * digest, the key to Next's own log line of it; a browser error with its name and message. Signed out, nothing is
 * logged. Always 204: the page never waits on it.
 */
export const POST = auth(async function POST(req: AuthRequest) {
  const githubLogin = req.auth?.user.githubLogin;
  if (!githubLogin || !req.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    return new NextResponse(null, { status: 204 });
  }
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const path = lineOf(body?.path, PATH_LENGTH);
  if (path.startsWith('/')) {
    const digest = lineOf(body?.digest, DIGEST_LENGTH);
    const name = lineOf(body?.name, NAME_LENGTH) || 'Error';
    const message = lineOf(body?.message, MESSAGE_LENGTH);
    console.warn(
      `Page did not load for ${githubLogin}: ${path}${digest ? ` [digest ${digest}]` : ''} ${name}${message ? `: ${message}` : ''}`,
    );
  }
  return new NextResponse(null, { status: 204 });
});
