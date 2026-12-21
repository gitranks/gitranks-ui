import { BAN_TEXT } from './masked-issue';
import type { ContributeActionResult } from '@/lib/workspace/errors';
import type {
  IssueLookedFieldsFragment,
  IssueLooksTodayFieldsFragment,
} from '@/lib/workspace/graphql/issue-page.generated';
import type { IssueOutReason } from '@/types/generated/graphql';

/**
 * The "⋯" on a Contribute row, the one control a row has: what it offers for an issue shown in full (Start, Fix it and
 * teach me, Skip) and for a hidden one (See the full issue, Skip), the reasons Skip opens, and what a press made before
 * a start answers.
 */

/** The agents connected now, as the workspace's gate reads them. */
export type ConnectedAgents = { hosted: boolean; own: boolean };

/** A reason in Skip's submenu; `null` is "Just skip it", a skip with none. */
export type RowSkipReason = { reason: IssueOutReason; text: string };

/** The submenu's heading. */
export const SKIP_HEADING = 'Why skip it?';

/** The submenu's last entry: a skip with no reason. */
export const JUST_SKIP = 'Just skip it';

/** A skipped row, in its place. */
export const SKIPPED_ROW_LINE = 'Skipped. It will not be shown to you again.';

/** A skip that did not go through: the row comes back with this line. */
export const SKIP_FAILED_LINE = 'The issue was not skipped. Try again in a minute.';

/** A skip refused while a start of the person's own is on its way. */
export const SKIP_STARTING_LINE = 'The issue was not skipped: your start of it is on its way.';

/** The reasons for an issue shown in full, in their order. */
export const FULL_SKIP_REASONS: readonly RowSkipReason[] = [
  { reason: 'TAKEN', text: 'Someone is already working on it' },
  { reason: 'FIXED', text: 'It is already fixed' },
  { reason: 'NOT_MY_PROJECT', text: 'Not a project for me' },
  { reason: 'TOO_HARD', text: 'Too hard for me' },
  { reason: 'UNCLEAR', text: 'The issue is not clear' },
  { reason: 'WRONG_MATCH', text: 'Wrong language' },
];

/** The reasons for an issue never shown in full: the two that need no look at it. */
export const HIDDEN_SKIP_REASONS: readonly RowSkipReason[] = [
  { reason: 'TOO_HARD', text: 'Too hard for me' },
  { reason: 'NOT_INTERESTING', text: 'Not interesting to me' },
];

/** How a row's Start goes: on the hosted agent, on the person's own, or the issue's page (nothing connected now). */
export type RowStartKind = 'hosted' | 'own' | 'page';

export const ROW_START_LABELS: Record<RowStartKind, string> = {
  hosted: 'Start with the hosted agent',
  own: 'Start with my own agent',
  page: 'Start',
};

/** The Starts an issue shown in full offers: one per kind of agent connected now; none connected, one that opens the page. */
export function rowStartsOf(agents: ConnectedAgents): RowStartKind[] {
  const starts: RowStartKind[] = [];
  if (agents.hosted) starts.push('hosted');
  if (agents.own) starts.push('own');
  return starts.length ? starts : ['page'];
}

const count = new Intl.NumberFormat('en-US');

/** "1 of 27 left today", beside "See the full issue"; null when the day's count is not known or none is left. */
export const seeNoteOf = (looks: Pick<IssueLooksTodayFieldsFragment, 'left'> | null): string | null =>
  looks && looks.left > 0 ? `1 of ${count.format(looks.left)} left today` : null;

/** The words of a press made before a start that did not hold the issue. */
export const ROW_PRESS_LINES = {
  failed: 'The issue was not held, so it did not start. Try again in a minute.',
  limit: 'You have seen all the full issues you can see today. More at 00:00 UTC.',
  gone: 'This issue is no longer open, so it left your list.',
} as const;

/**
 * What the press before a start answered: held (the start goes on), taken by someone else (the row turns taken), gone
 * (the row says so and leaves), or a line the row shows, the start not made.
 */
export type RowPressOutcome =
  | { kind: 'held'; until: string | null }
  | { kind: 'taken' }
  | { kind: 'gone'; line: string }
  | { kind: 'line'; line: string };

export function rowPressOutcomeOf(result: ContributeActionResult<IssueLookedFieldsFragment> | null): RowPressOutcome {
  if (!result?.ok) return { kind: 'line', line: ROW_PRESS_LINES.failed };
  switch (result.data.outcome) {
    case 'OK':
      return { kind: 'held', until: result.data.page?.until ?? null };
    case 'TAKEN':
      return { kind: 'taken' };
    case 'LIMIT':
      return { kind: 'line', line: ROW_PRESS_LINES.limit };
    case 'SUSPENDED':
      return { kind: 'line', line: BAN_TEXT };
    case 'NOT_AVAILABLE':
    case 'LEFT_POOL':
      return { kind: 'gone', line: ROW_PRESS_LINES.gone };
  }
}
