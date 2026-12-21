import { auth } from '@/auth';
import { noStoreJson } from '@/lib/api/respond';
import { type AuthRequest, viewerOf } from '@/lib/auth/route-viewer';
import { loadIssuesList } from '@/lib/learn/issues.data';
import { issuesViewOf } from '@/lib/learn/issues-view';
import { loadLearnSign } from '@/lib/learn/learn-sign.data';
import { loadMaskedListReads } from '@/lib/workspace/issue/masked-issue.data';
import { loadContributeSetupState } from '@/lib/workspace/setup/setup.data';

/**
 * The signed-in person's five on Issues, read in the browser after the visitor's five are up, by the view in the
 * query (`for-you`, `learned`, `lesson`, `course`, `language`, as the page's address writes them). The Issues page is
 * the only caller, so the read says it comes from there. Answers `{ state }`:
 * - `ok`, with `list` and the masked list's `reads` (the day's full issues, the numbers of a night); on a view of one
 *   lesson also `learnOnboarded`, the Learn sign, for the box's "Email me issues for my lessons": true or false, null
 *   when it cannot be read (read beside the list, so it fails alone);
 * - `unavailable`: the API answers no list, or does not know the read yet;
 * - `managed`: no list, for a company-managed GitHub account, which can't be used;
 * - `failed`: anything else;
 * - `signed-out`, without asking the API.
 * Never kept: every press changes it.
 */
export const GET = auth(async function GET(req: AuthRequest) {
  const viewer = viewerOf(req);
  if (!viewer) return noStoreJson({ state: 'signed-out' });
  const view = issuesViewOf(Object.fromEntries(req.nextUrl.searchParams));
  const [read, reads, learnOnboarded] = await Promise.all([
    loadIssuesList(viewer, view),
    loadMaskedListReads(),
    view.lesson ? loadLearnSign(viewer) : null,
  ]);
  if (read.kind === 'unavailable' && (await loadContributeSetupState()) === 'managed')
    return noStoreJson({ state: 'managed' });
  if (read.kind !== 'ok') return noStoreJson({ state: read.kind });
  const sign = view.lesson ? { learnOnboarded } : {};
  return noStoreJson({ state: 'ok', list: read.data, reads, ...sign });
});
