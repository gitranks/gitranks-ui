import type { GraphQLFormattedError } from 'graphql';

import type {
  AttemptReplies,
  AttemptRuns,
  AttemptTerms,
  ContributeAttemptDetail,
} from '@/lib/workspace/contribute.types';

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
  ['retry', 'goNoGo'],
  ['goNoGo', 'brief'],
  ['runner', 'agent', 'leaseUntil', 'sendBacksLeft', 'openedBy'],
  ['reviewReason', 'reviewAt'],
  ['reviewReasonSource', 'newcomersLabel'],
  ['conventions', 'prIssues', 'prTitle', 'prFix'],
];

type GroupRead<T> = { data: { contributeAttempt?: T | null } | null; errors: readonly GraphQLFormattedError[] };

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
  const answered = read?.data?.contributeAttempt;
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

/** The review with the groups' fields. A group asks none of the review's own: it would take the review's place. */
export const withGroupsOf = (
  review: ContributeAttemptDetail,
  replies: Group<AttemptReplies>['attempt'],
  runs: Group<AttemptRuns>['attempt'],
  terms: Group<AttemptTerms>['attempt'],
): ContributeAttemptDetail => ({ ...review, ...replies, ...runs, ...terms });
