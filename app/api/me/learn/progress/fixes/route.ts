import { auth } from '@/auth';
import { noStoreJson } from '@/lib/api/respond';
import { type AuthRequest, viewerOf } from '@/lib/auth/route-viewer';
import { loadLearnMyFixes } from '@/lib/learn/my-progress.data';

/**
 * The signed-in person's fixes made with Learn, read in the browser when My progress opens "Your fixes":
 * `{ fixes, end, signedOut }`. With none, `end` has the open issues that fit them and their list's email. Fixes are
 * null when Learn is not open to them and on any failure; null with `signedOut` when there is no session or it needs a
 * new sign-in (without asking the API). Never kept.
 */
export const GET = auth(async function GET(req: AuthRequest) {
  const viewer = viewerOf(req);
  if (!viewer) return noStoreJson({ fixes: null, end: null, signedOut: true });
  const { fixes, end } = await loadLearnMyFixes(viewer);
  return noStoreJson({ fixes, end, signedOut: false });
});
