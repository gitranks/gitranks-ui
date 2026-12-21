import { callDailyUpdates, callerOf } from '../api-call';
import { auth } from '@/auth';
import { noStoreJson, signedOut } from '@/lib/api/respond';
import type { AuthRequest } from '@/lib/auth/route-viewer';
import type { DailyUpdatesVisitResult } from '@/lib/daily-updates/daily-updates.types';

/** A signed-in visit: it keeps the visitor's daily updates on for 7 more days, or starts them again. */
export const POST = auth(async function POST(req: AuthRequest) {
  const viewer = callerOf(req);
  if (!viewer) {
    return signedOut();
  }

  const answer = await callDailyUpdates<DailyUpdatesVisitResult>(viewer, '/daily-updates/visit', 'POST');
  return answer.ok ? noStoreJson(answer.body) : noStoreJson({ message: 'The visit was not counted' }, answer.status);
});
