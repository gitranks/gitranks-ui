import type { Route } from 'next';

import { isWorkingPhase, stepNameOf } from './run-steps';
import { relativeLabel, usd } from '@/lib/workspace/format';
import type {
  ContributeActivityFieldsFragment,
  ContributeAgentRunFieldsFragment,
} from '@/lib/workspace/graphql/activity.generated';
import { pullRequestByAttemptPath } from '@/lib/workspace/paths';
import { detailText, EVENT_LABELS } from '@/lib/workspace/session/attempt-format';
import type { ContributeAgentRunPhase } from '@/types/generated/graphql';

/**
 * The user's agent runs as the activity read lists them (`runs`): the Agent tab's count, Right now's lanes, the runs
 * page's Working now, My contributions' live phase. Live runs come first, oldest first; settled ones (ready, done, stopped) stay ten
 * minutes, then the API leaves them out.
 */

type SettledPhase = Extract<ContributeAgentRunPhase, 'READY' | 'DONE' | 'STOPPED'>;

export const SETTLED_PHASES: readonly SettledPhase[] = ['READY', 'DONE', 'STOPPED'];

export const isSettled = (run: Pick<ContributeAgentRunFieldsFragment, 'phase'>) =>
  (SETTLED_PHASES as readonly ContributeAgentRunPhase[]).includes(run.phase);

export const runsOf = (
  activity: ContributeActivityFieldsFragment | null | undefined,
): ContributeAgentRunFieldsFragment[] => activity?.runs ?? [];

/** Whether an agent works on one of them now: the poll goes fast, the header's dot moves. */
export const anyActive = (runs: readonly ContributeAgentRunFieldsFragment[]) => runs.some(({ active }) => active);

/** The header's few words: what works, else what waits, else how the latest one ended; '' with no runs. */
export function indicatorLabelOf(runs: readonly ContributeAgentRunFieldsFragment[]): string {
  const working = runs.filter(({ active }) => active).length;
  if (working) return `${working} ${working === 1 ? 'agent' : 'agents'} working`;
  const live = runs.filter((run) => !isSettled(run));
  const yours = live.filter(({ phase }) => phase === 'WAITING_FOR_YOU').length;
  if (yours) return yours === 1 ? 'Waiting for you' : `${yours} waiting for you`;
  if (live.length)
    return live.every(({ phase }) => phase === 'QUEUED') ? `${live.length} queued` : `${live.length} in progress`;
  const settled = runs.filter(isSettled);
  const latest = [...settled].sort((a, b) => (b.settledAt ?? '').localeCompare(a.settledAt ?? ''))[0];
  return latest ? SETTLED_TEXT[latest.phase as SettledPhase] : '';
}

/**
 * How many agents work (the Agent tab's spinner), else how many runs are live but not working (queued, the user's own
 * agent gone quiet, waiting for the user), and the words for both. Settled runs count for nothing.
 */
export function runsTabMarkOf(runs: readonly ContributeAgentRunFieldsFragment[]): {
  working: number;
  waiting: number;
  label: string;
} {
  const live = runs.filter((run) => !isSettled(run));
  const working = live.filter(({ active }) => active).length;
  return { working, waiting: working ? 0 : live.length, label: live.length ? indicatorLabelOf(live) : '' };
}

/**
 * Right now's runs: each lane's live ones (the agent run on the user's key, the user's own agent) and the ones that
 * ended (done, stopped). A run that waits for the user (a review ready, the autopilot about to submit) is Needs
 * you's alone, so it is never in both.
 */
export function laneRunsOf(runs: readonly ContributeAgentRunFieldsFragment[]): {
  hosted: ContributeAgentRunFieldsFragment[];
  own: ContributeAgentRunFieldsFragment[];
  finished: ContributeAgentRunFieldsFragment[];
} {
  const live = runs.filter((run) => !isSettled(run) && run.phase !== 'WAITING_FOR_YOU');
  return {
    hosted: live.filter(({ runner }) => runner !== 'MCP'),
    own: live.filter(({ runner }) => runner === 'MCP'),
    finished: runs.filter(({ phase }) => phase === 'DONE' || phase === 'STOPPED'),
  };
}

const SETTLED_TEXT: Record<SettledPhase, string> = {
  READY: 'Ready for you',
  DONE: 'Done',
  STOPPED: 'Stopped',
};

/**
 * A run's few words of state: settled ones as the user acts on them; one an agent works on by its step's name (the
 * name its bars say to a screen reader); queued, waiting and submitting ones as the API says.
 */
export const phaseTextOf = (run: Pick<ContributeAgentRunFieldsFragment, 'phase' | 'label' | 'kind' | 'mode'>) =>
  isSettled(run)
    ? SETTLED_TEXT[run.phase as SettledPhase]
    : isWorkingPhase(run)
      ? (stepNameOf(run) ?? run.label)
      : run.label;

/** `42 s`, `12 min`, `1 h 05 min`. */
export function durationLabel(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  if (total < 60) return `${total} s`;
  const minutes = Math.floor(total / 60);
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')} min`;
}

/**
 * The user's own agent gone quiet (no call in the last 10 minutes, so not counted as working): when it last called, as
 * of the read. Null for a hosted run, a working agent, or a settled run.
 */
export function quietAgentOf(
  run: Pick<ContributeAgentRunFieldsFragment, 'runner' | 'active' | 'phase' | 'lastCallAt'>,
  readAt: string,
): string | null {
  if (run.runner !== 'MCP' || run.active || isSettled(run) || run.phase === 'QUEUED') return null;
  return run.lastCallAt ? `last call ${relativeLabel(run.lastCallAt, new Date(readAt))}` : 'no call yet';
}

/** `$0.42 of $2`; null for the user's own agent, and while queued (nothing spent yet). */
export const spendLabelOf = ({
  spendUsd,
  budgetUsd,
  phase,
}: Pick<ContributeAgentRunFieldsFragment, 'spendUsd' | 'budgetUsd' | 'phase'>) =>
  typeof spendUsd !== 'number' || typeof budgetUsd !== 'number' || phase === 'QUEUED'
    ? null
    : `${usd(Math.round(spendUsd * 100) / 100)} of ${usd(budgetUsd)}`;

/** Who queued it, as the API notes it on the first event: the scheduler, the user, or a follow-up's starter. */
const QUEUED_BY: Record<string, string> = {
  scheduler: 'Picked for you',
  user: 'Queued by you',
  'follow_up: user': 'Follow-up you started',
  'follow_up: autopilot': 'Follow-up started by autopilot',
};

/** The latest line of its timeline, as the attempt's page words it; who queued it while queued. */
export function eventLineOf({ latestEvent }: Pick<ContributeAgentRunFieldsFragment, 'latestEvent'>): string | null {
  if (!latestEvent) return null;
  const detail = latestEvent.detail?.trim() ?? '';
  if (latestEvent.state === 'QUEUED') return QUEUED_BY[detail] ?? EVENT_LABELS.QUEUED;
  // A session's id says nothing to the user: "session s_1: go/no-go on $0.20" reads "go/no-go on $0.20".
  return detailText(detail.replace(/^session \S+: /, '')) || EVENT_LABELS[latestEvent.state] || null;
}

/** Where a run's row leads, and what its link says. */
export function runLinkOf(run: Pick<ContributeAgentRunFieldsFragment, 'attemptId' | 'phase'>): {
  href: Route;
  label: string;
} {
  const href = pullRequestByAttemptPath(run.attemptId);
  if (run.phase === 'READY' || run.phase === 'WAITING_FOR_YOU') return { href, label: 'Review' };
  return { href, label: run.phase === 'DONE' ? 'See it' : 'Details' };
}

/** `acme/widgets#42`. */
export const runRefOf = ({
  nameWithOwner,
  number,
}: Pick<ContributeAgentRunFieldsFragment, 'nameWithOwner' | 'number'>) => `${nameWithOwner ?? 'a repo'}#${number}`;

/** A run's title, as a heading falls back to it. */
export const runTitleOf = ({ title, number }: Pick<ContributeAgentRunFieldsFragment, 'title' | 'number'>) =>
  title?.trim() || `Issue #${number}`;

/**
 * The newer of two reads of the runs: the page's (server-rendered) or the poll's. The poll's once it read at or after
 * the page's. A poll that answered none (the API hid it) leaves the page's: the next page read says the same.
 */
export function newerActivity(
  page: ContributeActivityFieldsFragment | null | undefined,
  polled: ContributeActivityFieldsFragment | null | undefined,
): ContributeActivityFieldsFragment | null {
  if (!polled) return page ?? null;
  if (!page) return polled;
  return polled.readAt >= page.readAt ? polled : page;
}
