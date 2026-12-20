import { prContribute, prReview, prStages } from './pull-request';
import type { PullRequestPage } from '@/lib/workspace/pull-request-page.types';
import type { PullRequestProgress } from '@/lib/workspace/pull-request-progress';

/** Minutes before the fixtures' clock (28 Oct 2026, 12:00 UTC). */
const ago = (minutes: number, seconds = 0) =>
  new Date(Date.UTC(2026, 9, 28, 12) - (minutes * 60 + seconds) * 1000).toISOString();
const ahead = (minutes: number) => ago(-minutes);

const HOSTED_STEPS: PullRequestProgress['steps'] = ['CHECKING_ISSUE', 'DECIDING', 'WORKING', 'CHECKING_CHANGE'];

/** A hosted run that is writing the fix: 24 minutes in, most of the limit spent. */
export const prProgressWorking: PullRequestProgress = {
  steps: HOSTED_STEPS,
  step: 'WORKING',
  startedAt: ago(24, 13),
  spentUsd: 2.67,
  limitUsd: 3,
  decidingUsd: 0.27,
  decidingLimitUsd: null,
  decidingStopsAt: null,
  stopsAt: ahead(96),
  model: 'claude-opus-5-5',
  effort: 'medium',
  doing: { text: 'bash: go test ./delivery/... -run TestRetryLimit', at: ago(0, 20) },
  plan: 'The thread agrees on the fix: drop the oldest retry once the list is at its limit. The change is small, in delivery/retry.go, and the package has tests to extend.',
  lastCallAt: null,
  holdsUntil: null,
  events: [
    { kind: 'asked', at: ago(24, 13) },
    { kind: 'issue_checked', at: ago(23, 40) },
    { kind: 'reading', at: ago(23, 30) },
    { kind: 'decided', at: ago(19) },
  ],
};

export const prProgress = {
  queued: {
    ...prProgressWorking,
    step: 'QUEUED',
    startedAt: ago(1, 5),
    spentUsd: 0,
    decidingUsd: null,
    stopsAt: null,
    model: null,
    effort: null,
    doing: null,
    plan: null,
    events: [{ kind: 'picked', at: ago(1, 5) }],
  },
  checkingIssue: {
    ...prProgressWorking,
    step: 'CHECKING_ISSUE',
    startedAt: ago(0, 42),
    spentUsd: 0,
    decidingUsd: null,
    stopsAt: null,
    model: null,
    effort: null,
    doing: { text: 'Reading its comments', at: ago(0, 6) },
    plan: null,
    events: [{ kind: 'asked', at: ago(0, 42) }],
  },
  deciding: {
    ...prProgressWorking,
    step: 'DECIDING',
    startedAt: ago(3, 8),
    spentUsd: 0.2,
    decidingUsd: null,
    decidingLimitUsd: 0.6,
    decidingStopsAt: ahead(12),
    doing: { text: 'read: delivery/retry.go', at: ago(0, 15) },
    plan: null,
    events: prProgressWorking.events.slice(0, 3).map((event, index) => ({ ...event, at: ago(3 - index, 8) })),
  },
  working: prProgressWorking,
  checkingChange: { ...prProgressWorking, step: 'CHECKING_CHANGE', spentUsd: 2.81, doing: null },
  /** The person's own agent: no cost or model to show, its last call and its hold instead. */
  own: {
    steps: ['CHECKING_ISSUE', 'WORKING', 'CHECKING_CHANGE'],
    step: 'WORKING',
    startedAt: ago(95),
    spentUsd: null,
    limitUsd: null,
    decidingUsd: null,
    decidingLimitUsd: null,
    decidingStopsAt: null,
    stopsAt: null,
    model: null,
    effort: null,
    doing: null,
    plan: null,
    lastCallAt: ago(7),
    holdsUntil: ahead(23 * 60),
    events: [
      { kind: 'claimed', at: ago(95) },
      { kind: 'issue_checked', at: ago(94) },
    ],
  },
  /** A round's run: it checks no issue. */
  round: {
    ...prProgressWorking,
    steps: ['DECIDING', 'WORKING', 'CHECKING_CHANGE'],
    startedAt: ago(6, 2),
    spentUsd: 0.84,
    decidingUsd: 0.12,
    stopsAt: ahead(114),
    doing: { text: 'edit: delivery/retry_test.go', at: ago(0, 9) },
    plan: 'The review asks for a test of the limit and a clearer name. Both are small.',
    events: [
      { kind: 'round_started', at: ago(6, 2) },
      { kind: 'reading', at: ago(5, 50) },
      { kind: 'decided', at: ago(4, 30) },
    ],
  },
} satisfies Record<string, PullRequestProgress>;

const hostedFixing = (progress: PullRequestProgress): PullRequestPage => ({ ...prContribute.fixing, progress });

/** The page while an agent works, with the run under way told. */
export const prProgressPages = {
  queued: hostedFixing(prProgress.queued),
  checkingIssue: hostedFixing(prProgress.checkingIssue),
  deciding: hostedFixing(prProgress.deciding),
  working: hostedFixing(prProgress.working),
  checkingChange: hostedFixing(prProgress.checkingChange),
  own: { ...prStages.fixing, agent: 'Claude Code', progress: prProgress.own },
  round: { ...prReview.working, hosted: true, progress: prProgress.round },
} satisfies Record<string, PullRequestPage>;
