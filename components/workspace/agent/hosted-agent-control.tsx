import { HostedLevelPicker } from './hosted-level-picker';
import { nextIssueLineOf } from '@/lib/workspace/agent/hosted-level';
import type { ContributeView } from '@/lib/workspace/contribute.types';
import type { ContributeScheduleCountsFieldsFragment } from '@/lib/workspace/graphql/overview.generated';
import { isPaused, settingsOf } from '@/lib/workspace/setup/contribute-state';

/**
 * The hosted agent's control, on its own page: how much it does by itself, one of three levels, with when it starts its
 * next issue by itself. Drawn with a key and its settings; nothing otherwise (the own agent alone has no autopilot: it
 * acts on the hosted agent's changes only).
 */
export function HostedAgentControl({
  view,
  counts,
  now,
}: {
  view: ContributeView;
  /** The pull requests open or on their way, against the limit; `undefined` when not answered. */
  counts?: ContributeScheduleCountsFieldsFragment;
  now: Date;
}) {
  const { contributor } = view;
  const settings = settingsOf(view);
  if (!contributor || !settings) return null;
  // Said under whichever card that starts issues by itself is selected, so a pick shows it before the page reads again.
  const nextIssue = nextIssueLineOf(
    'NEXT',
    {
      paused: isPaused(view),
      spend: contributor.spend,
      counts,
      settings,
      limits: contributor.limits,
    },
    now,
  );
  return (
    <div id="hosted-level" className="scroll-mt-20">
      <HostedLevelPicker
        level={settings.hostedLevel}
        autopilot={contributor.autopilot}
        login={contributor.login}
        nextIssue={nextIssue}
      />
    </div>
  );
}
