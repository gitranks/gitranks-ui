import { auth } from '@/auth';
import { type AuthRequest, viewerOf } from '@/lib/auth/route-viewer';
import { loadBuildBar } from '@/lib/build/build-bar.data';
import { buildReadResponse } from '@/lib/build/build-route';

/**
 * Build's bar for the signed-in person, read in the browser after the page is up: `{ bar }`, null signed out (without
 * asking the API), and on any failure. Never kept: a test taken changes it.
 */
export const GET = auth(async function GET(req: AuthRequest) {
  const viewer = viewerOf(req);
  return buildReadResponse('bar', viewer ? await loadBuildBar(viewer) : null);
});
