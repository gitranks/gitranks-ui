import { auth } from '@/auth';
import { noStoreJson } from '@/lib/api/respond';
import { type AuthRequest, viewerOf } from '@/lib/auth/route-viewer';
import { fixRefOf } from '@/lib/learn/fix-ref';
import { loadFixMine } from '@/lib/learn/walkthrough.data';
import { sameLogin } from '@/lib/learn/walkthrough-answers';

const NONE = { mine: null, answers: null };

/**
 * The signed-in person's side of a fix, read in the browser after a walkthrough's or an answers page is up: `{ mine,
 * answers }` (whether they made the fix, its walkthrough held, their pass, the first similar issue of their list; with
 * `?answers=<login>` naming the person themselves, their own answers, shared or not: never asked for anyone else's page). Each null signed out (without asking the API), for an address
 * that names no pull request, when Learn is not open to them, when the API does not answer it yet, and on any failure.
 * Never kept: a pass and the sharing switch change it.
 */
export const GET = auth(async function GET(req: AuthRequest, { params }) {
  const { owner, repo, number } = (await params) as { owner: string; repo: string; number: string };
  const viewer = viewerOf(req);
  const pr = fixRefOf(owner, repo, number);
  const answers = sameLogin(req.nextUrl.searchParams.get('answers'), viewer);
  const answer = viewer && pr ? await loadFixMine(pr, viewer, { answers }).catch(() => NONE) : NONE;
  return noStoreJson(answer);
});
