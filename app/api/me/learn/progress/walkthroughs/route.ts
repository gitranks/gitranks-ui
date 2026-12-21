import { auth } from '@/auth';
import { noStoreJson } from '@/lib/api/respond';
import { type AuthRequest, viewerOf } from '@/lib/auth/route-viewer';
import { loadLearnMyWalkthroughs } from '@/lib/learn/my-progress.data';

/**
 * The walkthroughs of other people's fixes the signed-in person passed, read in the browser when My progress opens
 * "Walkthroughs": `{ walkthroughs, fixes, signedOut }`. With none, `fixes` is how many merged fixes have one.
 * Walkthroughs are null when Learn is not open to them and on any failure; null with `signedOut` when there is no
 * session or it needs a new sign-in (without asking the API). Never kept.
 */
export const GET = auth(async function GET(req: AuthRequest) {
  const viewer = viewerOf(req);
  if (!viewer) return noStoreJson({ walkthroughs: null, fixes: null, signedOut: true });
  const { walkthroughs, fixes } = await loadLearnMyWalkthroughs(viewer);
  return noStoreJson({ walkthroughs, fixes, signedOut: false });
});
