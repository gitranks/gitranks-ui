import type { LearnQueueTopRowFieldsFragment } from './graphql/issues.generated';
import type { MaskedIssueFieldsFragment } from '@/lib/workspace/graphql/issue-page.generated';

/**
 * The top of a learner's own list of issues ("For you" on), as the owner's box on their profile shows it. A row is
 * masked, with "See the full issue", unless the learner named its project: then it is named, with its link and title.
 */

/** How many rows the owner's box shows. */
export const LEARN_QUEUE_TOP = 3;

/** A row as the browser gets it: masked, or named with what names it. */
export type LearnQueueTopRow =
  | { kind: 'masked'; masked: MaskedIssueFieldsFragment }
  | { kind: 'named'; repo: string; number: number; url: string; title: string; language: string | null };

/** A row as the route hands it on: a masked one carries only its masked form. */
export function learnQueueTopRowOf(row: LearnQueueTopRowFieldsFragment): LearnQueueTopRow {
  if (!row.full) return { kind: 'masked', masked: row.issue };
  const { repo, number, url, title } = row.full;
  return { kind: 'named', repo, number, url, title, language: row.issue.language ?? null };
}

/**
 * The first rows of the list, each as `learnQueueTopRowOf` hands it on; an issue a project keeps for learners alone is
 * left out, since no fix of it can start.
 */
export const learnQueueTopOf = (rows: readonly LearnQueueTopRowFieldsFragment[]): LearnQueueTopRow[] =>
  rows
    .filter((row) => !row.learnOnly)
    .slice(0, LEARN_QUEUE_TOP)
    .map(learnQueueTopRowOf);
