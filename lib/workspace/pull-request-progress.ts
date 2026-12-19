import { EFFORTS, MODELS, relativeLabel, timeLeftLabel, usd } from './format';
import { nonBlankText, recordOrNull } from '@/lib/parse/unknown';

/*
 * The run under way on a pull request's page: what the API tells of it, read tolerantly, and its words. While an agent
 * works the box shows where the run is, how long it has been at it, what a hosted run spent of the person's limit, and
 * what the agent is doing now.
 */

export type PullRequestProgressStep = 'QUEUED' | 'CHECKING_ISSUE' | 'DECIDING' | 'WORKING' | 'CHECKING_CHANGE';

export type PullRequestProgress = {
  /** The run's steps, in order; `QUEUED` is before the first and never among them. */
  steps: PullRequestProgressStep[];
  step: PullRequestProgressStep;
  startedAt: string;
  /** Hosted: spent so far, and the person's limit of one run. */
  spentUsd: number | null;
  limitUsd: number | null;
  /** Hosted: what deciding cost, once it decided. */
  decidingUsd: number | null;
  /** Hosted, while deciding: the most it may spend, and by when it must have decided. */
  decidingLimitUsd: number | null;
  decidingStopsAt: string | null;
  /** Hosted: when the run stops whatever it is doing. */
  stopsAt: string | null;
  model: string | null;
  effort: string | null;
  /** What the agent is doing now: one line, and when it was read. */
  doing: { text: string; at: string } | null;
  /** Hosted: why it decided it can fix the issue, in its own words. */
  plan: string | null;
  /** The person's own agent: its last call, and until when it holds the issue. */
  lastCallAt: string | null;
  holdsUntil: string | null;
  /** What happened so far, oldest first. */
  events: { kind: string; at: string }[];
};

const STEPS: readonly PullRequestProgressStep[] = [
  'QUEUED',
  'CHECKING_ISSUE',
  'DECIDING',
  'WORKING',
  'CHECKING_CHANGE',
];

const stepOf = (value: unknown): PullRequestProgressStep | null =>
  STEPS.includes(value as PullRequestProgressStep) ? (value as PullRequestProgressStep) : null;
const amountOf = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
const timeOf = (value: unknown): string | null => {
  const text = nonBlankText(value);
  return text && !Number.isNaN(new Date(text).getTime()) ? text : null;
};

/** The run under way as the API answers it; null when there is none, or it is not one. */
export function pullRequestProgressOf(value: unknown): PullRequestProgress | null {
  const progress = recordOrNull(value);
  const step = stepOf(progress?.step);
  const startedAt = timeOf(progress?.startedAt);
  if (!progress || !step || !startedAt) return null;
  const doing = recordOrNull(progress.doing);
  const doingText = nonBlankText(doing?.text);
  const doingAt = timeOf(doing?.at);
  return {
    steps: [...new Set((Array.isArray(progress.steps) ? progress.steps : []).map(stepOf))].filter(
      (each): each is PullRequestProgressStep => each !== null && each !== 'QUEUED',
    ),
    step,
    startedAt,
    spentUsd: amountOf(progress.spentUsd),
    limitUsd: amountOf(progress.limitUsd),
    decidingUsd: amountOf(progress.decidingUsd),
    decidingLimitUsd: amountOf(progress.decidingLimitUsd),
    decidingStopsAt: timeOf(progress.decidingStopsAt),
    stopsAt: timeOf(progress.stopsAt),
    model: nonBlankText(progress.model),
    effort: nonBlankText(progress.effort),
    doing: doingText && doingAt ? { text: doingText.trim(), at: doingAt } : null,
    plan: nonBlankText(progress.plan)?.trim() ?? null,
    lastCallAt: timeOf(progress.lastCallAt),
    holdsUntil: timeOf(progress.holdsUntil),
    events: (Array.isArray(progress.events) ? progress.events : []).flatMap((each) => {
      const event = recordOrNull(each);
      const kind = nonBlankText(event?.kind);
      const at = timeOf(event?.at);
      return kind && at ? [{ kind, at }] : [];
    }),
  };
}

/** What each step is, after "Step 2 of 4 ·": `round` for a round's run, which answers a review. */
const STEP_WORDS: Record<PullRequestProgressStep, (round: boolean) => string> = {
  QUEUED: () => 'waiting to start',
  CHECKING_ISSUE: () => 'checking that the issue is still free',
  DECIDING: (round) =>
    round ? 'reading what the review asks' : 'reading the issue and deciding whether it can fix it',
  WORKING: (round) => (round ? 'changing the code' : 'writing the fix'),
  CHECKING_CHANGE: () => 'GitRanks is checking the change',
};

/** The bar's parts and its one line: "Step 3 of 4 · writing the fix"; before the first step, "Waiting to start". */
export function progressStepOf(progress: PullRequestProgress, { round = false }: { round?: boolean } = {}) {
  const of = progress.steps.length;
  const at = progress.steps.indexOf(progress.step) + 1;
  const words = STEP_WORDS[progress.step](round);
  if (!at || !of) return { at: 0, of, line: `${words[0]?.toUpperCase()}${words.slice(1)}` };
  return { at, of, line: `Step ${at} of ${of} · ${words}` };
}

/** The box's title while the first fix is made, by step; null leaves the box's own. */
export function progressTitleOf(progress: PullRequestProgress, who: string): string | null {
  switch (progress.step) {
    case 'QUEUED':
      return `${who} starts on the issue soon`;
    case 'CHECKING_ISSUE':
      return 'Checking that the issue is still free';
    case 'DECIDING':
      return `${who} is reading the issue`;
    case 'WORKING':
      return `${who} is writing the fix`;
    case 'CHECKING_CHANGE':
      return 'The fix is written. GitRanks is checking it';
    default:
      return null;
  }
}

/** `42 s`, `24 min 13 s`, `1 h 05 min`: the time passed, for a clock that ticks. */
export function elapsedLabel(fromIso: string, now: Date): string {
  const seconds = Math.max(0, Math.floor((now.getTime() - new Date(fromIso).getTime()) / 1000));
  const minutes = Math.floor(seconds / 60);
  if (minutes < 1) return `${seconds} s`;
  if (minutes < 60) return `${minutes} min ${String(seconds % 60).padStart(2, '0')} s`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')} min`;
}

/** "Claude Opus 5.5, medium effort"; the model's own name when it is not one we name. */
export function progressModelOf(progress: Pick<PullRequestProgress, 'model' | 'effort'>): string | null {
  if (!progress.model) return null;
  const key = progress.model.toUpperCase().replace(/[-.]/g, '_') as keyof typeof MODELS;
  const model = MODELS[key] ?? progress.model;
  if (!progress.effort) return model;
  const effort = EFFORTS[progress.effort.toUpperCase() as keyof typeof EFFORTS] ?? progress.effort.replace(/_/g, ' ');
  return `${model}, ${effort.toLowerCase()} effort`;
}

/** The share of the limit spent, 0 to 1; null with no limit to hold it against. */
export const spendShareOf = (progress: Pick<PullRequestProgress, 'spentUsd' | 'limitUsd'>): number | null =>
  progress.spentUsd !== null && progress.limitUsd ? Math.min(1, progress.spentUsd / progress.limitUsd) : null;

/** The cost row: what was spent of the limit, and how it splits or what deciding may take. */
export function progressCostOf(progress: PullRequestProgress): { main: string; detail: string | null } | null {
  if (progress.spentUsd === null) return null;
  const spent = usd(Math.round(progress.spentUsd * 100) / 100);
  const main = progress.limitUsd ? `${spent} of your ${usd(progress.limitUsd)} limit for one run` : `${spent} so far`;
  if (progress.decidingLimitUsd) {
    return { main, detail: `Deciding may take up to ${usd(progress.decidingLimitUsd)}. The run stops at your limit.` };
  }
  if (progress.decidingUsd !== null && progress.spentUsd >= progress.decidingUsd) {
    const rest = Math.round((progress.spentUsd - progress.decidingUsd) * 100) / 100;
    return { main, detail: `${usd(progress.decidingUsd)} deciding, ${usd(rest)} since. The run stops at your limit.` };
  }
  return { main, detail: progress.limitUsd ? 'The run stops at your limit.' : null };
}

/** After the ticking clock: by when it decides or stops, or for how long the person's agent holds the issue. */
export function progressTimeNoteOf(progress: PullRequestProgress, now: Date): string | null {
  const deciding = timeLeftLabel(progress.decidingStopsAt, now);
  if (deciding) return `decides within ${deciding}`;
  const stops = timeLeftLabel(progress.stopsAt, now);
  if (stops) return `stops within ${stops} at the latest`;
  const holds = timeLeftLabel(progress.holdsUntil, now);
  return holds ? `it holds the issue for ${holds} more` : null;
}

/** A time the API gave, never after the clock: a browser's clock may run behind the API's. */
const notAfter = (iso: string, now: Date): string =>
  new Date(iso).getTime() > now.getTime() ? now.toISOString() : iso;

/** "2 minutes ago", and never "in 2 minutes". */
export const progressAgoOf = (iso: string, now: Date): string => relativeLabel(notAfter(iso, now), now);

/** "20 seconds": for how long, after "for". */
export const progressForOf = (iso: string, now: Date): string => progressAgoOf(iso, now).replace(/ ago$/, '');

const EVENT_WORDS: Record<string, string> = {
  asked: 'You started this issue',
  picked: 'It was picked from your list',
  claimed: 'Your agent took the issue',
  round_started: 'The round started',
  issue_checked: 'The issue was still free',
  reading: 'The agent started reading',
  decided: 'It decided it can fix the issue',
  sent_back: 'The checks sent the change back to the agent',
};

/** What happened so far, oldest first, each with how long ago; an event this UI does not know is left out. */
export const progressEventsOf = (
  progress: PullRequestProgress,
  now: Date,
): { key: string; text: string; ago: string }[] =>
  progress.events.flatMap((event) => {
    const text = EVENT_WORDS[event.kind];
    return text ? [{ key: `${event.kind}-${event.at}`, text, ago: progressAgoOf(event.at, now) }] : [];
  });
