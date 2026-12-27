import { withBlockedWalkthroughs } from '@/lib/workspace/pull-request/blocked-walkthrough';
import { maybeOwnOpened } from '@/lib/workspace/pull-request/own-opened';
import {
  loadBlockedWalkthroughs,
  loadOwnOpened,
  loadPullRequestListWithMerged,
  markOwnOpened,
} from '@/lib/workspace/pull-request/pull-request.data';
import type { PullRequestListWithMerged } from '@/lib/workspace/pull-request/pull-request-page.types';

/**
 * The list of pull requests, with the walkthroughs that wait for another pass and the pull requests the person's own
 * agent opened marked.
 */
export async function loadHomeList(): Promise<PullRequestListWithMerged | undefined> {
  // Beside the list: a list with no such row does not wait for it.
  const ownOpened = loadOwnOpened();
  const list = await loadPullRequestListWithMerged();
  if (!list) return list;
  const live = list.rows.filter((row) => row.group !== 'ENDED');
  const [blocked, { rows }] = await Promise.all([
    live.some((row) => row.group === 'NEEDS_YOU' && row.box === 'WALKTHROUGH') ? loadBlockedWalkthroughs() : null,
    // One in progress may need the person too: a conflict is known only to that read.
    live.some(maybeOwnOpened) ? markOwnOpened(list, ownOpened) : list,
  ]);
  return { ...withBlockedWalkthroughs({ ...list, rows }, blocked), merged: list.merged };
}
