import { auth } from '@/auth';
import { noStoreJson } from '@/lib/api/respond';
import { type AuthRequest, viewerOf } from '@/lib/auth/route-viewer';
import { loadLearnQueueTop } from '@/lib/learn/learn-queue-top.data';
import { isProfileOwner } from '@/lib/profile/profile-owner';
import { NO_SKILLS_PROFILE, ownBlockOf, ownerBoxCaseOf, type SkillsProfileAnswer } from '@/lib/skills/skills-overview';
import { loadSkillsOverview } from '@/lib/skills/skills-overview.data';

/**
 * What the signed-in owner's own profile overview shows them of Skills (`?login=`): which products they use, their
 * own block when their page is theirs alone, and the top of their Learn list when that is what their box holds. The
 * same empty answer for anyone else, without asking the API, and when the view cannot be read. Never kept.
 */
export const GET = auth(async function GET(req: AuthRequest) {
  const viewer = viewerOf(req);
  if (!viewer || !isProfileOwner(viewer, req.nextUrl.searchParams.get('login'))) {
    return noStoreJson(NO_SKILLS_PROFILE);
  }
  const mine = await loadSkillsOverview(viewer);
  if (!mine) return noStoreJson(NO_SKILLS_PROFILE);
  const sides = { usesContribute: mine.usesContribute, usesLearn: mine.usesLearn };
  const learnRows = ownerBoxCaseOf(sides) === 'learns' ? await loadLearnQueueTop(viewer) : null;
  return noStoreJson({ sides, block: ownBlockOf(mine), learnRows } satisfies SkillsProfileAnswer);
});
