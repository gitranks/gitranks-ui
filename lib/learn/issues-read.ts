import type { Route } from 'next';

import type {
  LearnFixesFieldsFragment,
  LearnQueueFieldsFragment,
  LearnQueueIssueFieldsFragment,
  LearnQueuePublicFieldsFragment,
} from './graphql/issues.generated';
import { learnLessonPath } from './learn-links';
import type { MaskedIssueFieldsFragment } from '@/lib/workspace/graphql/issue-page.generated';
import type { IssueLessonFieldsFragment } from '@/lib/workspace/graphql/pull-request.generated';
import type { LearnIssueWhy } from '@/types/generated/graphql';

/* ------------------------------------------------------------------------------------------------------------------ */
/* Rows                                                                                                               */
/* ------------------------------------------------------------------------------------------------------------------ */

/** The lesson line of a row: none without a lesson; a visitor's always says the lesson is new. */
export function rowLessonOf(
  row: Pick<LearnQueueIssueFieldsFragment, 'lesson' | 'why'>,
  visitor = false,
): { title: string; href: Route; learned: boolean } | null {
  if (!row.lesson || row.why === 'NO_LESSON') return null;
  return {
    title: row.lesson.title,
    href: learnLessonPath(row.lesson.slug),
    learned: !visitor && row.why === 'USES_LEARNED',
  };
}

/** A row made of a masked issue alone (a skip's next issue, when the list cannot be read again): no lesson line. */
export const bareRowOf = (issue: MaskedIssueFieldsFragment): LearnQueueIssueFieldsFragment => ({
  issue,
  full: null,
  lesson: null,
  why: 'NO_LESSON',
  learnOnly: false,
});

/**
 * The rows once a skip is answered, read again: the skipped row's place takes the first row of the new read that is
 * not on the screen and not skipped in this view (`leftOut`), and the other rows stay where they are, so the list does
 * not move. With nothing new in the read, the skipped row leaves. `fallback` (the skip's next issue as a bare row) takes
 * the place only when the read failed (`read` null).
 */
export function rowsAfterSkip(
  current: readonly LearnQueueIssueFieldsFragment[],
  skippedId: string,
  read: readonly LearnQueueIssueFieldsFragment[] | null,
  {
    fallback = null,
    leftOut = [],
  }: { fallback?: LearnQueueIssueFieldsFragment | null; leftOut?: Iterable<string> } = {},
): LearnQueueIssueFieldsFragment[] {
  const shut = new Set([...current.map((row) => row.issue.id), ...leftOut]);
  const incoming = read ? read.find((row) => !shut.has(row.issue.id)) : fallback;
  const takes = incoming && !shut.has(incoming.issue.id) ? incoming : null;
  return current.flatMap((row) => (row.issue.id === skippedId ? (takes ? [takes] : []) : [row]));
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* The API's answers as the pages read them                                                                           */
/* ------------------------------------------------------------------------------------------------------------------ */

/** The lesson an issue or a fix is linked to; null for none, or one with no address or no name to draw. */
export const issueLessonOf = (
  lesson: IssueLessonFieldsFragment | null | undefined,
): IssueLessonFieldsFragment | null => (lesson?.slug && lesson.title ? lesson : null);

/** A count worth showing: a zero is none. */
export const shownCountOf = (count: number | null | undefined): number | null => (count && count > 0 ? count : null);

const isWhy = (value: string): value is LearnIssueWhy =>
  value === 'USES_LEARNED' || value === 'TEACHES_NEW' || value === 'NO_LESSON';

/** A row: with no lesson, or a `why` this page does not know yet, it says nothing of a lesson. */
export function issuesRowOf(row: LearnQueueIssueFieldsFragment): LearnQueueIssueFieldsFragment {
  const lesson = issueLessonOf(row.lesson);
  return { ...row, full: row.full ?? null, lesson, why: lesson && isWhy(row.why) ? row.why : 'NO_LESSON' };
}

/**
 * A list's rows, without the issues a project keeps for learners alone (`learnOnly`): no fix of one can start, and its
 * row would spend one of the day's full issues for nothing.
 */
export const issuesRowsOf = (rows: readonly LearnQueueIssueFieldsFragment[]): LearnQueueIssueFieldsFragment[] =>
  rows.filter((row) => !row.learnOnly).map(issuesRowOf);

/** The person's list; null when Learn is not open to them. */
export function issuesListOf(list: LearnQueueFieldsFragment | null | undefined): LearnQueueFieldsFragment | null {
  if (!list) return null;
  return {
    rows: issuesRowsOf(list.rows),
    forYouCount: shownCountOf(list.forYouCount),
    learnedCount: shownCountOf(list.learnedCount),
    emptyEnd: list.emptyEnd ?? null,
    outsideForYou: shownCountOf(list.outsideForYou),
    emailOn: list.emailOn,
    emailTo: list.emailTo || null,
    lessonIssues: list.lessonIssues ?? null,
    lessonIssuesCovered: list.lessonIssuesCovered ?? null,
  };
}

/** A visitor's list; null when the API answers none. */
export const issuesListPublicOf = (
  list: LearnQueuePublicFieldsFragment | null | undefined,
): LearnQueuePublicFieldsFragment | null => (list ? { rows: issuesRowsOf(list.rows) } : null);

/** A page of merged fixes, its total never under the rows it holds; null when the API answers none. */
export const learnFixesOf = (fixes: LearnFixesFieldsFragment | null | undefined): LearnFixesFieldsFragment | null =>
  fixes ? { rows: fixes.rows, total: Math.max(fixes.total, fixes.rows.length), next: fixes.next || null } : null;
