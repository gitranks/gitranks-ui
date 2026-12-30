import { type NextRequest, NextResponse } from 'next/server';

import { NO_STORE } from '@/lib/api/respond';
import { reportSignUpTouch } from '@/lib/tracking/sign-up-report';
import { isFromAnotherSite } from '@/lib/tracking/visit-route';

/** A tag and a time; anything larger is not one. */
const MAX_BODY = 500;

const done = () => new NextResponse(null, { status: 204, headers: NO_STORE });

/**
 * Sent once by a tab that followed one of our posts and then signed in (`components/infra/visit-tracker.tsx`): the
 * post's tag, for a sign-up made minutes ago in a browser that keeps no first-touch cookie. Always 204, and sets
 * nothing: nothing here is the page's concern.
 */
export async function POST(req: NextRequest) {
  try {
    if (isFromAnotherSite(req)) return done();
    const text = Number(req.headers.get('content-length')) > MAX_BODY ? '' : await req.text();
    if (text && text.length <= MAX_BODY) await reportSignUpTouch(req, JSON.parse(text), new Date());
  } catch {
    // Not a report.
  }
  return done();
}
