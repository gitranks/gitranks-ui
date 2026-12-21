'use client';

import { type LaneNote, LiveRunsLabel, RightNowLanes, useLiveActivity } from './agent-runs';
import { HEADING } from '@/components/workspace/ui/primitives';
import { laneRunsOf, runsOf } from '@/lib/workspace/agent/agent-runs';
import type { ContributeActivityFieldsFragment } from '@/lib/workspace/graphql/activity.generated';

/**
 * The Agent tab's "Right now": the runs an agent works on, a lane for each agent that has one, and the runs that ended
 * in the last ten minutes. Live from the poll. With no such run it is not on the page at all, which then starts at the
 * runs; an agent without a run gets no lane. A run that waits for the user is not counted: it is Needs you's.
 */
export function AgentNow({
  activity,
  notes,
}: {
  activity: ContributeActivityFieldsFragment | null | undefined;
  /** Each lane header's words, as the page read them: the model and the cycle's spend, the connections and the last call. */
  notes: { hosted?: LaneNote; own?: LaneNote };
}) {
  const live = useLiveActivity(activity);
  const { hosted, own, finished } = laneRunsOf(runsOf(live));
  if (!hosted.length && !own.length && !finished.length) return null;
  return (
    <section id="now" aria-labelledby="now-title" className="flex scroll-mt-20 flex-col gap-3" data-agent-now>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h2 id="now-title" className={HEADING.section}>
          Right now
        </h2>
        <LiveRunsLabel activity={activity} />
      </div>
      <RightNowLanes activity={activity} notes={notes} />
    </section>
  );
}
