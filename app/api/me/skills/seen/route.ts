import { auth } from '@/auth';
import { noStoreJson, signedOut } from '@/lib/api/respond';
import { type AuthRequest, viewerOf } from '@/lib/auth/route-viewer';
import { markSkillsSeen } from '@/lib/skills/skills.data';
import { SKILLS_SEEN_COOKIE, skillsSeenCookieOptions } from '@/lib/skills/skills-seen';

/**
 * The signed-in person opened their own Skills tab: its "New" mark goes. The API keeps it for someone with a GitRanks
 * row and never makes one; this browser keeps it in a cookie for everyone, so someone with no row loses the mark too.
 */
export const POST = auth(async function POST(req: AuthRequest) {
  const viewer = viewerOf(req);
  if (!viewer) return signedOut();
  const marked = await markSkillsSeen(viewer);
  const response = noStoreJson({ marked });
  response.cookies.set(SKILLS_SEEN_COOKIE, '1', skillsSeenCookieOptions(process.env.NODE_ENV === 'production'));
  return response;
});
