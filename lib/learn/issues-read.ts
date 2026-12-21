import type { Route } from 'next';

import type { IssuesList, IssuesListPublic, IssuesRow, LearnIssueLesson, LearnIssueWhy } from './issues.types';
import { learnLessonPath } from './learn-links';
import type { FullIssueFieldsFragment, MaskedIssueFieldsFragment } from '@/lib/workspace/graphql/issue-page.generated';

/* ------------------------------------------------------------------------------------------------------------------ */
/* Rows                                                                                                               */
/* ------------------------------------------------------------------------------------------------------------------ */

/** The lesson line of a row: none without a lesson; a visitor's always says the lesson is new. */
export function rowLessonOf(
  row: Pick<IssuesRow, 'lesson' | 'why'>,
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
export const bareRowOf = (issue: MaskedIssueFieldsFragment): IssuesRow => ({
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
  current: readonly IssuesRow[],
  skippedId: string,
  read: readonly IssuesRow[] | null,
  { fallback = null, leftOut = [] }: { fallback?: IssuesRow | null; leftOut?: Iterable<string> } = {},
): IssuesRow[] {
  const shut = new Set([...current.map((row) => row.issue.id), ...leftOut]);
  const incoming = read ? read.find((row) => !shut.has(row.issue.id)) : fallback;
  const takes = incoming && !shut.has(incoming.issue.id) ? incoming : null;
  return current.flatMap((row) => (row.issue.id === skippedId ? (takes ? [takes] : []) : [row]));
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* Answers checked                                                                                                    */
/* ------------------------------------------------------------------------------------------------------------------ */

const isWhy = (value: unknown): value is LearnIssueWhy =>
  value === 'USES_LEARNED' || value === 'TEACHES_NEW' || value === 'NO_LESSON';

const countOrNull = (value: unknown): number | null => (typeof value === 'number' && value > 0 ? value : null);

/** A row as the API sends it, or null when it is not one: a row without its masked issue is left out. */
export function issuesRowOf(value: unknown): IssuesRow | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>;
  const issue = raw.issue as MaskedIssueFieldsFragment | null | undefined;
  if (!issue || typeof issue.id !== 'string' || typeof issue.title !== 'string') return null;
  const lesson = raw.lesson as LearnIssueLesson | null | undefined;
  const lessonOk = !!lesson && typeof lesson.slug === 'string' && typeof lesson.title === 'string';
  return {
    issue: { ...issue, hints: Array.isArray(issue.hints) ? issue.hints : [] },
    full: (raw.full as FullIssueFieldsFragment | null | undefined) ?? null,
    lesson: lessonOk ? lesson : null,
    why: isWhy(raw.why) && lessonOk ? raw.why : 'NO_LESSON',
    learnOnly: raw.learnOnly === true,
  };
}

const rowsOf = (value: unknown): IssuesRow[] =>
  Array.isArray(value) ? value.map(issuesRowOf).filter((row): row is IssuesRow => row !== null) : [];

/** The person's list as the API sends it; null when it is not one. */
export function issuesListOf(value: unknown): IssuesList | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>;
  if (!Array.isArray(raw.rows)) return null;
  return {
    rows: rowsOf(raw.rows),
    forYouCount: countOrNull(raw.forYouCount),
    learnedCount: countOrNull(raw.learnedCount),
    emptyEnd: raw.emptyEnd === 'OUTSIDE_FOR_YOU' || raw.emptyEnd === 'NONE' ? raw.emptyEnd : null,
    outsideForYou: countOrNull(raw.outsideForYou),
    emailOn: raw.emailOn === true,
    emailTo: typeof raw.emailTo === 'string' && raw.emailTo ? raw.emailTo : null,
    lessonIssues: typeof raw.lessonIssues === 'boolean' ? raw.lessonIssues : null,
    lessonIssuesCovered: typeof raw.lessonIssuesCovered === 'boolean' ? raw.lessonIssuesCovered : null,
  };
}

/** A visitor's list as the API sends it; null when it is not one. */
export function issuesListPublicOf(value: unknown): IssuesListPublic | null {
  if (!value || typeof value !== 'object' || !Array.isArray((value as { rows?: unknown }).rows)) return null;
  return { rows: rowsOf((value as { rows: unknown }).rows) };
}
