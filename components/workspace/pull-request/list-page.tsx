import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { PullRequestListPageView } from './list-view';
import { Unavailable } from './page-read';
import { LEARN_HOME_PATH } from '@/lib/learn/learn-links';
import { audienceOf } from '@/lib/workspace/audience';
import { closedPageTargetOf } from '@/lib/workspace/gate';
import { loadContribute } from '@/lib/workspace/overview.data';
import { searchParamsOf } from '@/lib/workspace/path-matchers';
import { PICK_ISSUE_PATHS, WORKSPACE_PATHS } from '@/lib/workspace/paths';
import { withBlockedWalkthroughs } from '@/lib/workspace/pull-request/blocked-walkthrough';
import {
  loadBlockedWalkthroughs,
  loadOwnOpened,
  loadPullRequestList,
  markOwnOpened,
} from '@/lib/workspace/pull-request/pull-request.data';
import { LAST_BAR_COOKIE, lastBarOf, settingsBarOf } from '@/lib/workspace/settings/settings-bar';
import { isContributePageOpen } from '@/lib/workspace/setup/contribute-state';
import { contributeHidden } from '@/lib/workspace/setup/setting-up';
import { loadContributeSetupState } from '@/lib/workspace/setup/setup.data';

type Search = Record<string, string | string[] | undefined>;

/**
 * The Pull requests tab: the person's fixes in Learn and Contribute, by who has to act. Its old filters (`state`,
 * `made`, `page`) are left as they are in the address: the list is the same whatever they say. The empty page leads to
 * the issues of the product the person came from. A walkthrough of an older version that waits for another pass is read
 * apart and marked on its row, and so is a pull request the person's own agent opened; without those reads a row is as
 * the list says.
 */
export async function PullRequestListPage({ searchParams }: { searchParams: Promise<Search> }) {
  // Beside the list: a list with no such row does not wait for it.
  const ownOpened = loadOwnOpened();
  const [view, read, query, jar] = await Promise.all([
    loadContribute(),
    loadPullRequestList(),
    searchParams,
    cookies(),
  ]);
  if (!view) contributeHidden(await loadContributeSetupState());
  if (!isContributePageOpen(view, 'me'))
    redirect(closedPageTargetOf(WORKSPACE_PATHS.pullRequests, searchParamsOf(query)));
  if (!read) return <Unavailable />;
  // Only a Learn fix on its walkthrough can wait for another pass: the list asks only then.
  const walkthrough = read.rows.some((row) => row.made === 'LEARN' && row.box === 'WALKTHROUGH');
  const [blocked, marked] = await Promise.all([
    walkthrough ? loadBlockedWalkthroughs() : null,
    markOwnOpened(read, ownOpened),
  ]);
  const list = withBlockedWalkthroughs(marked, blocked);
  const side = settingsBarOf({
    from: query.from,
    lastBar: lastBarOf(jar.get(LAST_BAR_COOKIE)?.value),
    audience: audienceOf(view.sides),
  });
  return (
    <PullRequestListPageView
      list={list}
      now={new Date()}
      side={side}
      issuesHref={side === 'learn' ? LEARN_HOME_PATH : PICK_ISSUE_PATHS.fix}
    />
  );
}
