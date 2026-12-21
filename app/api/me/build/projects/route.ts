import { auth } from '@/auth';
import { type AuthRequest, viewerOf } from '@/lib/auth/route-viewer';
import { buildReadResponse } from '@/lib/build/build-route';
import { loadBuildProjectsMine } from '@/lib/build/projects.data';

/**
 * The signed-in person's builds of every project they touched, for their place on each card: `{ builds }`. Null signed
 * out (without asking the API), and on any failure. Never kept.
 */
export const GET = auth(async function GET(req: AuthRequest) {
  const viewer = viewerOf(req);
  return buildReadResponse('builds', viewer ? await loadBuildProjectsMine(viewer) : null);
});
