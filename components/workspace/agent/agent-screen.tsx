import { AgentFirst } from './agent-first';
import { AgentNow } from './agent-now';
import type { LaneNote } from './agent-runs';
import { ContributeNotices } from './contribute-notices';
import { HostedAgentBlock } from './hosted-agent-block';
import { OwnAgentBlock } from './own-agent-block';
import { RunsPreview } from './runs-preview';
import { SettingsAnchors } from '@/components/workspace/settings/settings-anchors';
import { PageTitle } from '@/components/workspace/ui/primitives';
import { isSettled } from '@/lib/workspace/agent/agent-runs';
import { HOSTED_LEVELS } from '@/lib/workspace/agent/hosted-level';
import type { ContributeRunsPage } from '@/lib/workspace/agent/runs';
import { audienceOf } from '@/lib/workspace/audience';
import type { ContributeView } from '@/lib/workspace/contribute.types';
import { relativeLabel, usd } from '@/lib/workspace/format';
import type { ContributeActivityFieldsFragment } from '@/lib/workspace/graphql/activity.generated';
import type { ContributeScheduleCountsFieldsFragment } from '@/lib/workspace/graphql/overview.generated';
import { MCP_CLIENT_NAMES } from '@/lib/workspace/mcp/clients';
import { reachesContribute } from '@/lib/workspace/mcp/oauth-consent';
import { modelSummaryOf } from '@/lib/workspace/settings/settings-summary';
import {
  type ContributeNotice,
  claudeKeyOf,
  contributeNoticesOf,
  hasContributeSignIn,
  hasEitherSignIn,
  hasNoAgent,
  isSuspended,
  settingsOf,
} from '@/lib/workspace/setup/contribute-state';
import { learnStartConnectionOf } from '@/lib/workspace/start/start-page';
import type { ContributeComingSoonProvider } from '@/types/generated/graphql';

/** The key's trouble: shown above the hosted block, where it is fixed. */
const KEY_NOTICES: readonly ContributeNotice['kind'][] = ['key-invalid', 'exhausted', 'limit-reached'];

/** What the Agent tab shows, read on the server. */
export type AgentData = {
  view: ContributeView;
  /** The latest runs with the all-time totals; undefined when the read failed. */
  runs?: ContributeRunsPage;
  /** The work in progress, for the learner's "at work now". */
  activity?: ContributeActivityFieldsFragment | null;
  /** The providers the user asked to hear about. */
  noted?: readonly ContributeComingSoonProvider[];
  /** The pull requests open or on their way, for when the hosted agent starts its next issue; undefined unread. */
  counts?: ContributeScheduleCountsFieldsFragment;
  now: Date;
};

/** The own agent's name in running text when one is connected ("Claude", "your agent"); null when none is. */
function ownAgentInTextOf(view: AgentData['view']): string | null {
  const connection = learnStartConnectionOf(view.ownAgent?.tokens);
  if (!connection) return null;
  return connection.client ? MCP_CLIENT_NAMES[connection.client] : 'your agent';
}

/** The level and the Autopilot card were on this tab: a link to either goes on to the level's own page. */
const MOVED_ANCHORS = ['hosted-level', 'autopilot'] as const;

/**
 * The words of each lane of Right now, as the page read them: the hosted agent's model, its level and the cycle's spend;
 * the own agent's connection (or how many) and its last call.
 */
function laneNotesOf(view: AgentData['view'], now: Date): { hosted?: LaneNote; own?: LaneNote } {
  const settings = settingsOf(view);
  const spend = view.contributor?.spend;
  const level = HOSTED_LEVELS.find((card) => card.level === settings?.hostedLevel);
  const tokens = (view.ownAgent?.tokens ?? []).filter(reachesContribute);
  const lastCall = tokens
    .map((token) => token.lastUsedAt)
    .filter((at): at is string => !!at)
    .sort()
    .at(-1);
  return {
    hosted: settings
      ? {
          note: level ? `${modelSummaryOf(settings)} · ${level.title}` : modelSummaryOf(settings),
          aside: spend ? `${usd(spend.cycleUsd)} of ${usd(settings.cycleCapUsd)} this cycle` : null,
        }
      : undefined,
    own: tokens.length
      ? {
          note: tokens.length === 1 ? tokens[0].name : `${tokens.length} connected`,
          aside: lastCall ? `Last call ${relativeLabel(lastCall, now)}` : null,
        }
      : undefined,
  };
}

/**
 * The Agent tab (W1 §9): what the agents do, what they did, then how each is set up. The account's notices on top, then
 * Right now (only while a run is live or just ended), a preview of the runs, and the two agents: the hosted agent first
 * for someone with a key (the key's notices above it), their own agent first otherwise. A learner (Learn alone) sees the
 * hosted agent as one closed line and no spend. With nothing connected (no key, no agent of their own, no token
 * waiting), the two ways as cards (`AgentFirst`) instead.
 */
export function AgentScreen({ view, runs, activity, noted = [], counts, now }: AgentData) {
  const learner = audienceOf(view.sides) === 'learner';
  const notices = contributeNoticesOf(view);
  // The key's notices are said in the hosted agent's block.
  const top = notices.filter(({ kind }) => !KEY_NOTICES.includes(kind));
  const atWork = (activity?.runs ?? []).filter((run) => !isSettled(run)).length;

  if (hasNoAgent(view)) {
    // Nothing connected: the two ways and what comes next. Above them the access notices; no key's notices, since a
    // key is one of the two ways. The runs only when there are some.
    return (
      <>
        <PageTitle
          title="Agent"
          text="Who does the work: your own agent on your computer, or the hosted agent on your Claude key. Neither is set up yet."
        />
        <ContributeNotices notices={notices.filter(({ kind }) => kind !== 'no-key' && !KEY_NOTICES.includes(kind))} />
        <AgentFirst signs={{ either: hasEitherSignIn(view), contribute: hasContributeSignIn(view) }} />
        {runs?.items.length ? <RunsPreview page={runs} learner={learner} atWork={atWork} /> : null}
      </>
    );
  }

  const own = <OwnAgentBlock key="own" ownAgent={view.ownAgent} now={now} />;
  const hosted = (
    <HostedAgentBlock
      key="hosted"
      view={view}
      learner={learner}
      notices={notices.filter(({ kind }) => KEY_NOTICES.includes(kind))}
      noted={noted}
      counts={counts}
      now={now}
    />
  );

  return (
    <>
      <SettingsAnchors only={MOVED_ANCHORS} />
      <PageTitle
        title="Agent"
        text={
          learner
            ? 'What your agent is doing now, what it did, and how it is set up.'
            : 'What your agents are doing now, what they did, and how each is set up.'
        }
      />
      <ContributeNotices notices={top} />
      <AgentNow activity={activity} notes={laneNotesOf(view, now)} />
      <RunsPreview
        page={runs}
        learner={learner}
        atWork={atWork}
        ownAgent={learner || isSuspended(view) ? null : ownAgentInTextOf(view)}
      />
      {claudeKeyOf(view) && !learner ? [hosted, own] : [own, hosted]}
    </>
  );
}
