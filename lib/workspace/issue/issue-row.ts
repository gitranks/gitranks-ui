import type { Route } from 'next';

import { type ConnectedAgents, SKIP_FAILED_LINE, SKIP_STARTING_LINE } from './issue-row-menu';
import type { ContributeIssue } from '@/lib/workspace/contribute.types';
import type { ContributeActionResult } from '@/lib/workspace/errors';
import { GOOD_FIRST_LABEL, LANGUAGES } from '@/lib/workspace/format';
import type { MaskedIssueFieldsFragment } from '@/lib/workspace/graphql/issue-page.generated';
import type { ContributeIssueRepoRulesFieldsFragment } from '@/lib/workspace/graphql/issues.generated';
import { sizeWordOf } from '@/lib/workspace/issue/masked-issue';
import { startPath } from '@/lib/workspace/paths';
import type { ContributeIssueSize, IssueClass } from '@/types/generated/graphql';

/**
 * One issue row, the same on both front tabs: what it shows of the issue, and what its Start does. A Contribute row
 * starts a fix (on the hosted agent, or on the Start page); a Learn row starts a lesson, always on the person's own
 * agent.
 */

/** Which list a row is in. */
export type IssueRowSide = 'contribute' | 'learn';

/** The issue as a row shows it, whichever list read it. */
export type IssueRowIssue = {
  issueId: string;
  /**
   * The issue page's id, named or masked: the title opens its page (`/my/issues/<maskId>`), and Skip and the press
   * before a start go by it. Null (an issue with no page): the title opens the Start page, and Skip goes by the issue's
   * id.
   */
  maskId?: string | null;
  /** `owner/name`. */
  repo: string;
  number: number;
  title: string | null;
  /** The language's name, as people write it ("TypeScript"). */
  language: string | null;
  size: ContributeIssueSize | null;
  /** Contribute's rows: the issue's class and its score, where the API gives them. */
  issueClass?: IssueClass | null;
  score?: { value: number } | null;
  /** One line on why it was picked. */
  why: string | null;
  labels: string[];
  /** Contribute's rows: kept for first-time contributors, and its repo's rules (null: not known). */
  forNewcomers?: boolean;
  repoRules?: ContributeIssueRepoRulesFieldsFragment | null;
  /** The issue masked, when the list sends it so: the row then shows this alone. */
  masked?: MaskedIssueFieldsFragment | null;
};

/** A Contribute issue as a row shows it. */
export const issueRowOfContribute = (issue: ContributeIssue): IssueRowIssue => ({
  issueId: issue.issueId,
  maskId: issue.maskId ?? issue.masked?.id ?? null,
  repo: issue.nameWithOwner,
  number: issue.number,
  title: issue.title ?? null,
  language: issue.language ? LANGUAGES[issue.language] : null,
  size: issue.size ?? null,
  issueClass: issue.issueClass,
  score: issue.issueScore,
  why: issue.why,
  labels: issue.labels,
  forNewcomers: issue.forNewcomers,
  repoRules: issue.repoRules,
});

/** "Size small", "Size medium", "Size large", "Size very large"; null for none, or a letter this site does not know. */
export const sizeTextOf = (size: ContributeIssueSize | null) => {
  const word = sizeWordOf(size);
  return word ? `Size ${word}` : null;
};

/** The one GitHub label shown: a beginner-friendly one where there is one, else the first. */
export const labelOf = (labels: readonly string[]) => labels.find((label) => GOOD_FIRST_LABEL.test(label)) ?? labels[0];

/**
 * What a row's Start is:
 * - `hosted`: a button that starts the hosted agent now;
 * - `link`: a link to the Start page (Fix it, or a lesson);
 * - `menu`: Start with a chevron, the hosted agent and the person's own agent (both connected).
 * A Contribute row with nothing connected now links the Start page, whose first step connects the own agent. A Learn
 * row is always a link: Learn runs on the person's own agent only.
 */
export type StartControlKind =
  | { kind: 'hosted'; label: 'Start' }
  | { kind: 'link'; label: 'Start' | 'Start a lesson'; href: Route }
  | { kind: 'menu'; label: 'Start'; ownHref: Route };

export function startControlOf(
  side: IssueRowSide,
  ref: { repo: string; issue: number },
  agents: ConnectedAgents,
  startHref?: Route,
): StartControlKind {
  if (side === 'learn')
    return { kind: 'link', label: 'Start a lesson', href: startHref ?? startPath(ref, { lesson: true }) };
  const own = startPath(ref);
  if (agents.hosted && agents.own) return { kind: 'menu', label: 'Start', ownHref: own };
  if (agents.hosted) return { kind: 'hosted', label: 'Start' };
  return { kind: 'link', label: 'Start', href: own };
}

/**
 * What a Skip's answer does to its row: skipped; taken meanwhile (by the issue's id: no error to show, the row turns
 * taken and leaves); or failed, with the line the row shows as it comes back. By the mask id (`byMask`), a refusal as
 * taken is the person's own start on its way.
 */
export function skipOutcomeOf(
  result: ContributeActionResult<unknown> | null,
  byMask: boolean,
): { kind: 'skipped' } | { kind: 'taken' } | { kind: 'failed'; message: string } {
  if (result?.ok) return { kind: 'skipped' };
  if (result?.error === 'ISSUE_TAKEN')
    return byMask ? { kind: 'failed', message: SKIP_STARTING_LINE } : { kind: 'taken' };
  return { kind: 'failed', message: SKIP_FAILED_LINE };
}
