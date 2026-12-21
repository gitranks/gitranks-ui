import { revalidateTag } from 'next/cache';

import { bodyOf, callDailyUpdates, callerOf, tooLarge } from './api-call';
import { auth } from '@/auth';
import { noStoreJson, signedOut } from '@/lib/api/respond';
import type { AuthRequest } from '@/lib/auth/route-viewer';
import type { DailyUpdatesStartResult, DailyUpdatesViewer } from '@/lib/daily-updates/daily-updates.types';
import { isGithubLogin, profileCacheTag } from '@/lib/profile/profile-refresh';

/** The signed-in visitor's daily updates: whether they are open to them, on, and their picks. */
export const GET = auth(async function GET(req: AuthRequest) {
  const viewer = callerOf(req);
  if (!viewer) {
    return signedOut();
  }

  const answer = await callDailyUpdates<DailyUpdatesViewer>(viewer, '/daily-updates/me', 'GET');
  return answer.ok ? noStoreJson(answer.body) : noStoreJson({ message: 'Failed to load daily updates' }, answer.status);
});

/** Starts daily updates of the visitor's own profile: the API checks the star and refreshes it when it can. */
export const POST = auth(async function POST(req: AuthRequest) {
  const viewer = callerOf(req);
  if (!viewer) {
    return signedOut();
  }

  const body = await bodyOf(req);
  if (body === 'too-large') {
    return tooLarge();
  }
  const login = body?.login;
  if (!isGithubLogin(login)) {
    return noStoreJson({ message: 'Bad login' }, 400);
  }

  const answer = await callDailyUpdates<DailyUpdatesStartResult>(viewer, '/daily-updates/start', 'POST', {
    login,
  });
  if (!answer.ok) {
    return noStoreJson({ message: 'Daily updates could not start' }, answer.status);
  }

  // The profile may be fetching now and is on daily updates: a reload shows both instead of the cached page.
  if (answer.body.status === 'started') {
    revalidateTag(profileCacheTag(login), { expire: 0 });
  }

  return noStoreJson(answer.body);
});
