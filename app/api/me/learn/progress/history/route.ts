import { auth } from '@/auth';
import { noStoreJson } from '@/lib/api/respond';
import { type AuthRequest, viewerOf } from '@/lib/auth/route-viewer';
import { isLearnDay } from '@/lib/learn/my-progress';
import { loadLearnHistory } from '@/lib/learn/my-progress.data';

/**
 * A page of the signed-in person's History, read in the browser: `{ history, signedOut }`, the days before `?before=`
 * (a date such as `2026-11-20`; none, the newest). A `before` that is not a date is refused with 400, without asking the
 * API. Null when Learn is not open to them and on any failure; null with `signedOut` when there is no session or it
 * needs a new sign-in. Never kept.
 */
export const GET = auth(async function GET(req: AuthRequest) {
  const before = req.nextUrl.searchParams.get('before') || null;
  if (before !== null && !isLearnDay(before)) {
    return noStoreJson({ history: null, signedOut: false }, 400);
  }
  const viewer = viewerOf(req);
  const history = viewer ? await loadLearnHistory(viewer, before) : null;
  return noStoreJson({ history, signedOut: !viewer });
});
