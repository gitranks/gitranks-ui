import { auth } from '@/auth';
import { noStoreJson } from '@/lib/api/respond';
import { type AuthRequest, viewerOf } from '@/lib/auth/route-viewer';
import { loadLearnSetup } from '@/lib/learn/setup.data';

/**
 * The signed-in person's setup, read in the browser once the page is up, and again while our guess runs:
 * `{ setup, signedOut }`. Null when Learn is not open to them and on any failure; null with `signedOut` when there is
 * no session or it needs a new sign-in (without asking the API), so the page asks to sign in rather than to try again.
 * Never kept: our guess and a save change it.
 */
export const GET = auth(async function GET(req: AuthRequest) {
  const viewer = viewerOf(req);
  const setup = viewer ? await loadLearnSetup(viewer) : null;
  return noStoreJson({ setup, signedOut: !viewer });
});
