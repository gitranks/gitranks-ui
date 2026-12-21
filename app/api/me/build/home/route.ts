import { auth } from '@/auth';
import { type AuthRequest, viewerOf } from '@/lib/auth/route-viewer';
import { buildReadResponse } from '@/lib/build/build-route';
import { loadBuildHome } from '@/lib/build/home.data';

/**
 * Build's home for the signed-in person, read in the browser: `{ home }`, the builds in progress, the tests that wait
 * and the projects to build next. Null signed out (without asking the API), and on any
 * failure. Never kept.
 */
export const GET = auth(async function GET(req: AuthRequest) {
  const viewer = viewerOf(req);
  return buildReadResponse('home', viewer ? await loadBuildHome(viewer) : null);
});
