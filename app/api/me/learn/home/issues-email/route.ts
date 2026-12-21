import { auth } from '@/auth';
import { noStoreJson } from '@/lib/api/respond';
import { type AuthRequest, viewerOf } from '@/lib/auth/route-viewer';
import { loadHomeIssuesEmail } from '@/lib/learn/real-issues.data';

/**
 * Learn home's list email for the signed-in person: `{ email: { emailOn, emailTo } }`, read again in the browser while
 * the quiet box says the email is on with no address. Null signed out (without asking the API), when the API does not
 * answer it, and on any failure. Never kept.
 */
export const GET = auth(async function GET(req: AuthRequest) {
  const viewer = viewerOf(req);
  const email = viewer ? await loadHomeIssuesEmail(viewer).catch(() => null) : null;
  return noStoreJson({ email });
});
