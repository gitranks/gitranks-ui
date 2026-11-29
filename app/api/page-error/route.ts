import { NextResponse } from 'next/server';

import type { AuthRequest } from '@/app/api/profile/[login]/route';
import { auth } from '@/auth';
import { logTextOf } from '@/lib/graphql/read-fault';

/** The longest path, digest, error name and message a log line keeps, and the largest report read at all. */
const PATH_LENGTH = 200;
const DIGEST_LENGTH = 40;
const NAME_LENGTH = 60;
const MESSAGE_LENGTH = 120;
const BODY_LENGTH = 4096;

/** The report's fields, or null for a body that is too large or not JSON. */
async function reportOf(req: Request): Promise<Record<string, unknown> | null> {
  if (Number(req.headers.get('content-length') ?? 0) > BODY_LENGTH) return null;
  const text = await req.text().catch(() => '');
  if (!text || text.length > BODY_LENGTH) return null;
  try {
    const body: unknown = JSON.parse(text);
    return body && typeof body === 'object' ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/**
 * A "try again" page reports what it caught (`components/workspace/try-again.tsx`): logged as one line with the
 * signed-in login, so a person who writes that a page did not load can be traced. A server error comes with its
 * digest, the key to Next's own log line of it; a browser error with its name and message. Signed out, or a report
 * that is too large or not JSON, nothing is logged. Always 204: the page never waits on it.
 */
export const POST = auth(async function POST(req: AuthRequest) {
  const githubLogin = req.auth?.user.githubLogin;
  if (!githubLogin || !req.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    return new NextResponse(null, { status: 204 });
  }
  const body = await reportOf(req);
  const path = logTextOf(body?.path, PATH_LENGTH);
  if (path.startsWith('/')) {
    const digest = logTextOf(body?.digest, DIGEST_LENGTH);
    const name = logTextOf(body?.name, NAME_LENGTH) || 'Error';
    // A server error's message is Next's own words, its digest the key; only a browser error's message says more.
    const message = digest ? '' : logTextOf(body?.message, MESSAGE_LENGTH);
    console.warn(
      `Page did not load for ${githubLogin}: ${path}${digest ? ` [digest ${digest}]` : ''} ${name}${message ? `: ${message}` : ''}`,
    );
  }
  return new NextResponse(null, { status: 204 });
});
