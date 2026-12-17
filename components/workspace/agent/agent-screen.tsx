import { AgentFirst } from './agent-first';
import { HostedAgentBlock } from './hosted-agent-block';
import { OwnAgentBlock } from './own-agent-block';
import { RunsPreview } from './runs-preview';
import { ContributeNotices } from '@/components/workspace/contribute-notices';
import { PageTitle } from '@/components/workspace/primitives';
import { isSettled } from '@/lib/workspace/agent-runs';
import { audienceOf } from '@/lib/workspace/audience';
import type {
  ContributeActivity,
  ContributeComingSoonProvider,
  ContributeScheduleCounts,
  ContributeView,
} from '@/lib/workspace/contribute.types';
import {
  type ContributeNotice,
  contributeNoticesOf,
  hasContributeSignIn,
  hasEitherSignIn,
  hasNoAgent,
  isSuspended,
} from '@/lib/workspace/contribute-state';
import { MCP_CLIENT_NAMES } from '@/lib/workspace/mcp/clients';
import type { ContributeRunsPage } from '@/lib/workspace/runs';
import { learnStartConnectionOf } from '@/lib/workspace/start/start-page';

/** The key's trouble: shown above the hosted block, where it is fixed. */
const KEY_NOTICES: readonly ContributeNotice['kind'][] = ['key-invalid', 'exhausted', 'limit-reached'];

/** What the Agent tab shows, read on the server. */
export type AgentData = {
  view: ContributeView;
  /** The latest runs with the all-time totals; undefined when the read failed. */
  runs?: ContributeRunsPage;
  /** The work in progress, for the learner's "at work now". */
  activity?: ContributeActivity | null;
  /** The providers the user asked to hear about. */
  noted?: readonly ContributeComingSoonProvider[];
  /** The pull requests open or on their way, for when the hosted agent starts its next issue; undefined unread. */
  counts?: ContributeScheduleCounts;
  now: Date;
};

/** The own agent's name in running text when one is connected ("Claude", "your agent"); null when none is. */
function ownAgentInTextOf(view: AgentData['view']): string | null {
  const connection = learnStartConnectionOf(view.ownAgent?.tokens);
  if (!connection) return null;
  return connection.client ? MCP_CLIENT_NAMES[connection.client] : 'your agent';
}

/**
 * The Agent tab (W1 §9): who does the work. The account's notices on top, then the user's own agent, the hosted agent
 * (the key's notices above it), and a preview of the runs. A learner (Learn alone) sees the hosted agent as one closed
 * line and no spend. With nothing connected (no key, no agent of their own, no token waiting), the two ways as cards
 * (`AgentFirst`) instead.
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

  return (
    <>
      <PageTitle
        title="Agent"
        text={
          learner
            ? 'Who does the work: your own agent, on your computer, with the plan you already pay for.'
            : 'Who does the work: your own agent on your computer, or the hosted agent on your Claude key.'
        }
      />
      <ContributeNotices notices={top} />
      <OwnAgentBlock ownAgent={view.ownAgent} now={now} />
      <HostedAgentBlock
        view={view}
        learner={learner}
        notices={notices.filter(({ kind }) => KEY_NOTICES.includes(kind))}
        noted={noted}
        counts={counts}
        now={now}
      />
      <RunsPreview
        page={runs}
        learner={learner}
        atWork={atWork}
        ownAgent={learner || isSuspended(view) ? null : ownAgentInTextOf(view)}
      />
    </>
  );
}
