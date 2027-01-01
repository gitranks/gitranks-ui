import { type ContributeTabData, ContributeTabScreen } from './contribute-tab';
import { loadHomeList } from './home-list';
import { loadContributeTab, loadIssues } from '@/lib/contribute/contribute.data';
import { homeBoxesReadOf } from '@/lib/contribute/home-read';
import { skillsPath } from '@/lib/skills/paths';
import { loadFairUseNotices } from '@/lib/workspace/fair-use/fair-use.data';
import { hasAnyAttempt } from '@/lib/workspace/getting-in/getting-in';
import { loadMaskedListReads } from '@/lib/workspace/issue/masked-issue.data';
import { loadContributeActivity, loadScheduleCounts } from '@/lib/workspace/overview.data';
import { loadAttempts } from '@/lib/workspace/pull-request/attempt.data';
import { loadContributeSet } from '@/lib/workspace/settings/settings.data';
import { isSuspended } from '@/lib/workspace/setup/contribute-state';

/**
 * Contribute home's reads, all at once beside the person's view (read by the page before): one that fails leaves its
 * part saying so, never something untrue.
 */
export async function ContributeTab({ view, agents }: Pick<ContributeTabData, 'view' | 'agents'>) {
  const [list, totals, attempts, page, set, activity, counts, fairUse, masked] = await Promise.all([
    loadHomeList(),
    loadContributeTab(),
    loadAttempts(undefined, 1),
    isSuspended(view) ? Promise.resolve(null) : loadIssues({}),
    loadContributeSet().catch(() => undefined),
    loadContributeActivity().catch(() => null),
    loadScheduleCounts(),
    loadFairUseNotices(),
    loadMaskedListReads(),
  ]);
  const now = new Date();
  const login = view.contributor?.login;
  const home = homeBoxesReadOf({
    view,
    list,
    totals,
    activity,
    firstDay: !hasAnyAttempt(attempts),
    skillsHref: login ? skillsPath(login) : null,
    now,
  });
  return (
    <ContributeTabScreen
      view={view}
      agents={agents}
      home={home}
      activity={activity}
      page={page}
      set={set}
      counts={counts}
      fairUse={fairUse}
      masked={masked}
      now={now}
    />
  );
}
