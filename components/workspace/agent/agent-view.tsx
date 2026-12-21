import { redirect } from 'next/navigation';

import { AgentScreen } from './agent-screen';
import { RUNS_PREVIEW_SIZE } from '@/lib/workspace/agent/runs';
import { loadRuns } from '@/lib/workspace/agent/runs.data';
import { loadContribute, loadContributeActivity, loadScheduleCounts } from '@/lib/workspace/overview.data';
import { WORKSPACE_PATHS } from '@/lib/workspace/paths';
import { loadProviderInterests } from '@/lib/workspace/settings/settings.data';
import { isContributePageOpen } from '@/lib/workspace/setup/contribute-state';
import { contributeHidden } from '@/lib/workspace/setup/setting-up';
import { loadContributeSetupState } from '@/lib/workspace/setup/setup.data';

/**
 * The Agent tab's reads: the user, the latest runs (all time), the runs at work, the providers
 * noted, and the pull requests against the limit (when the hosted agent starts its next issue).
 */
export async function AgentView() {
  const [view, runs, activity, noted, counts] = await Promise.all([
    loadContribute(),
    loadRuns({}, { size: RUNS_PREVIEW_SIZE }),
    loadContributeActivity().catch(() => null),
    loadProviderInterests(),
    loadScheduleCounts(),
  ]);
  if (!view) contributeHidden(await loadContributeSetupState());
  if (!isContributePageOpen(view, 'settings')) redirect(WORKSPACE_PATHS.contribute);
  return <AgentScreen view={view} runs={runs} activity={activity} noted={noted} counts={counts} now={new Date()} />;
}
