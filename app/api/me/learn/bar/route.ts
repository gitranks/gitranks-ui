import { auth } from '@/auth';
import { noStoreJson } from '@/lib/api/respond';
import { type AuthRequest, viewerOf } from '@/lib/auth/route-viewer';
import { loadLearnBar } from '@/lib/learn/learn-bar.data';
import { loadLearnSign } from '@/lib/learn/learn-sign.data';

/**
 * Learn's bar for the signed-in person, read in the browser after the page is up: `{ bar }`, null signed out (without
 * asking the API), when Learn is not open to them, and on any failure. The bar carries the Learn sign (`onboarded`),
 * read apart so it fails alone: null then. Never kept: a review changes the count.
 */
export const GET = auth(async function GET(req: AuthRequest) {
  const viewer = viewerOf(req);
  const [read, onboarded] = viewer ? await Promise.all([loadLearnBar(viewer), loadLearnSign(viewer)]) : [null, null];
  const bar = read ? { ...read, onboarded } : null;
  return noStoreJson({ bar });
});
