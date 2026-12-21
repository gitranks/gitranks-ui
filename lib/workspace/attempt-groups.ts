import type { GraphQLFormattedError } from 'graphql';

import type { AttemptReplies, AttemptRuns, AttemptTerms, ContributeAttemptDetail } from './contribute.types';

/**
 * The three reads beside an attempt's review (`ContributeAttemptReplies`, `…Runs`, `…Terms`). Each may fail whole, or
 * answer with a field missing. What was not read is left out of the attempt, never null: the page then says less, and
 * offers nothing it is not sure of. Pure.
 */

type GroupField = Exclude<keyof (AttemptReplies & AttemptRuns & AttemptTerms), 'attemptId'>;

/**
 * Fields the page reads as one: when one of them was not read, the others beside it go out too, so it never offers a
 * press on half of what it needs (a run while the repo's "no", `needsYou`, is not known). Any other field goes alone.
 */
const TOGETHER: readonly (readonly GroupField[])[] = [
  ['needsYou', 'followUps', 'followUpOf', 'autosubmitAt', 'autopilot'],
  ['checkStatus', 'reviewFeedback', 'round'],
  ['checkNotes', 'checkVerdicts'],
  ['retry', 'goNoGo'],
  ['goNoGo', 'brief'],
  ['runner', 'agent', 'changesRequested', 'leaseUntil', 'sendBacksLeft', 'openedBy'],
  ['reviewReason', 'reviewAt'],
  ['reviewReasonSource', 'newcomersLabel'],
  ['prFooter', 'prCoAuthored'],
  ['conventions', 'prIssues', 'prTitle', 'prBody', 'prFix'],
  ['prFooterTimeline', 'timeline'],
  ['mode', 'learnActiveAt', 'learnGatePassed'],
];

type GroupRead<T> = { data: { contributeAttempt?: T | null }; errors: readonly GraphQLFormattedError[] };

/** What a group answered for the attempt; `attempt` undefined when the group is lost. `unread`: the fields that failed. */
export type Group<T> = { attempt?: Partial<Omit<T, 'attemptId'>>; unread: string[] };

/** The attempt's field an error is about, at or under it; undefined when it is about none (the attempt itself). */
const fieldOf = ({ path }: GraphQLFormattedError) =>
  path?.[0] === 'contributeAttempt' && typeof path[1] === 'string' ? path[1] : undefined;

/**
 * A group's answer, without what was not read. Lost: a failed request, another attempt's answer or none, or an error
 * that does not say which field it is about.
 */
export function groupOf<T extends { attemptId: string }>(read: GroupRead<T> | undefined, attemptId: string): Group<T> {
  const answered = read?.data.contributeAttempt;
  const failed = read?.errors.map(fieldOf) ?? [];
  if (answered?.attemptId !== attemptId || failed.includes(undefined)) return { unread: [] };
  const unread = [...new Set(failed.filter((field) => field !== undefined))];
  const out = new Set<string>([
    'attemptId',
    ...unread,
    ...TOGETHER.filter((fields) => fields.some((field) => unread.includes(field))).flat(),
  ]);
  const { attemptId: _id, ...fields } = answered;
  const attempt = Object.fromEntries(Object.entries(fields).filter(([field]) => !out.has(field)));
  return { attempt: attempt as Partial<Omit<T, 'attemptId'>>, unread };
}

/**
 * The review with the groups' fields. The submission's clock goes only on the step the review names: the two reads may
 * see two steps. The tests that could not run and the agent's title go on the review's result. The proof's card waits
 * while a run is under way, and offers a run of ours only on a change our agent made: with either not read, no proof.
 */
export function withGroupsOf(
  review: ContributeAttemptDetail,
  replies: Group<AttemptReplies>['attempt'],
  runs: Group<AttemptRuns>['attempt'],
  terms: Group<AttemptTerms>['attempt'],
): ContributeAttemptDetail {
  const { result: ran, ...run } = runs ?? {};
  const { result: proposed, submit: timed, ...term } = terms ?? {};
  const attempt: ContributeAttemptDetail = { ...review, ...replies, ...run, ...term };
  if ([run.followUps, term.runner, term.mode].includes(undefined)) delete attempt.proof;
  if (review.submit && timed?.step === review.submit.step) attempt.submit = { ...review.submit, ...timed };
  if (review.result && (ran || proposed)) {
    const notRun = new Map(ran?.tests.map((test) => [test.command, test.notRun]));
    attempt.result = {
      ...review.result,
      ...(ran && {
        tests: review.result.tests.map((test) => ({ ...test, notRun: notRun.get(test.command) ?? null })),
      }),
      ...(proposed && { prTitle: proposed.prTitle }),
    };
  }
  return attempt;
}
