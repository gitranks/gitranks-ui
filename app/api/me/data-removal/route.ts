import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';

import { auth } from '@/auth';
import { refusedStatus, signedOut } from '@/lib/api/respond';
import { deleteSignInUser } from '@/lib/auth/http-adapter';
import { type AuthRequest, viewerOf } from '@/lib/auth/route-viewer';
import { sessionTokenOf } from '@/lib/auth/session-token';
import type { DataRemovalResult, DataRemovalStatus } from '@/lib/profile/data-removal.types';
import { profileCacheTag } from '@/lib/profile/profile-refresh';
import { signedFetch } from '@/lib/signed-fetch';

/** A user id as the sign-in store makes them. */
const USER_ID = /^[a-f\d]{24}$/i;

/** Whether the signed-in user's data was removed. Only ever about the user who asks. */
export const GET = auth(async function GET(req: AuthRequest) {
  const githubLogin = viewerOf(req);
  if (!githubLogin) {
    return signedOut();
  }

  const response = await signedFetch('/user-removal/status', {}, 'client', githubLogin);
  if (!response.ok) {
    return NextResponse.json(
      { message: 'Failed to load the removal status' },
      { status: refusedStatus(response.status) },
    );
  }

  return NextResponse.json((await response.json()) as DataRemovalStatus);
});

/**
 * Removes the signed-in user's GitRanks data, confirmed by their login typed into the dialog. Only the session's own
 * account: the login sent on is the session's, never the body's. Then this sign-in's own rows go, and the client
 * signs out.
 */
export const POST = auth(async function POST(req: AuthRequest) {
  const githubLogin = viewerOf(req);
  if (!githubLogin) {
    return signedOut();
  }

  // JSON only: a cross-site form can't send it, so this irreversible step can't be posted from another page.
  if (!req.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    return NextResponse.json({ message: 'Expected JSON' }, { status: 415 });
  }

  const body = await req.json().catch(() => null);
  const confirm: unknown = body?.confirm;
  if (typeof confirm !== 'string' || confirm.trim().toLowerCase() !== githubLogin.toLowerCase()) {
    return NextResponse.json({ message: 'Type your GitHub username to confirm' }, { status: 400 });
  }

  // With the node id GitHub gave at the sign-in: an account GitRanks has no profile of may have allowed an agent.
  const token = await sessionTokenOf(req);
  const response = await signedFetch(
    '/user-removal',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirm: confirm.trim() }),
    },
    'client',
    githubLogin,
    undefined,
    undefined,
    token?.githubNodeId,
  );
  if (!response.ok) {
    return NextResponse.json({ message: 'The removal failed' }, { status: refusedStatus(response.status) });
  }
  // The removal went through: what follows only tidies up, so its own failure never reports the removal as failed.
  const result = (await response.json().catch(() => null)) as { profile?: boolean; login?: string } | null;

  const logins = [githubLogin, result?.login].filter(Boolean) as string[];
  for (const tag of new Set(logins.map(profileCacheTag))) {
    revalidateTag(tag, { expire: 0 });
  }

  // The server removes the sign-in rows it can find by GitHub id and login; this session's own row goes here too,
  // so it is gone even when GitRanks never held a profile to tell the id from.
  const userId = req.auth?.user.id;
  if (userId && USER_ID.test(userId)) {
    try {
      await deleteSignInUser(userId, 'client');
    } catch (error) {
      console.error('data removal: this sign-in was not deleted here; the server removes it too', error);
    }
  }

  return NextResponse.json({ status: 'removed', profile: result?.profile ?? false } satisfies DataRemovalResult);
});
