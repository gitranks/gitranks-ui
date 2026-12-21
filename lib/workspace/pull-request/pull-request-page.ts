import type { Route } from 'next';

import type { PullRequestPage } from './pull-request-page.types';
import type { PullRequestBox, PullRequestStage } from '@/types/generated/graphql';

/**
 * The words of a pull request's page, for Learn and Contribute: the strip and the lesson's lead here, and beside this
 * file the box (`pull-request-box.ts`), the two cards, the rounds, the checks and what only the person can do. One
 * place each, so the parts and their specs read the same sentences.
 */

export const STAGE_WORDS: Record<PullRequestStage, string> = {
  FIX: 'Fix',
  WALKTHROUGH: 'Walkthrough',
  APPROVE: 'Approve',
  REVIEW: 'Review',
  MERGED: 'Merged',
};

/** The ends: the box keeps the strip and offers one way on. */
export const ENDS: readonly PullRequestBox[] = ['CLOSED', 'STOPPED', 'DISCARDED'];

/** The pull request ended without a merge. */
export const isQuietEnd = (box: PullRequestBox) => ENDS.includes(box);

/**
 * A stage of the strip: done (a check), the current one (its number, a ring that turns while work goes on), the one
 * an ended pull request stopped at (grey), or still to come.
 */
export type StripStep = {
  stage: PullRequestStage;
  n: number;
  label: string;
  state: 'done' | 'current' | 'stopped' | 'todo';
  working: boolean;
};

export function stripOf(page: Pick<PullRequestPage, 'stages' | 'stage' | 'box' | 'working'>): StripStep[] {
  const at = page.stages.indexOf(page.stage);
  return page.stages.map((stage, index) => {
    const state =
      page.box === 'MERGED' || index < at ? 'done' : index > at ? 'todo' : isQuietEnd(page.box) ? 'stopped' : 'current';
    return { stage, n: index + 1, label: STAGE_WORDS[stage], state, working: state === 'current' && page.working };
  });
}

/** Where the box's "Prove it" leads on the page: today's proof card, under the box. */
export const PROOF_ANCHOR = 'proof';

/** "This fix used A stack", or before the fix is written, the lesson it is likely to use. */
export const lessonLeadOf = (page: Pick<PullRequestPage, 'lessonConfirmed'>) =>
  page.lessonConfirmed ? 'This fix used' : 'This fix is likely to use';

/**
 * The addresses a pull request's page gives its parts: the parts build none of their own, so they name neither
 * product's pages. A part leaves out a link it is not given.
 */
export type PullRequestLinks = {
  /** The list of pull requests. */
  back?: Route | null;
  /** The fixer's walkthrough. */
  walkthrough?: Route | null;
  /** Approve and send. */
  approve?: Route | null;
  /** The change, file by file. */
  change?: Route | null;
  /** The person's answers to the walkthrough. */
  answers?: Route | null;
  /** The lesson's page. */
  lesson?: Route | null;
  /** The lesson's own questions, after the pull request is sent. */
  lessonQuestions?: Route | null;
  /** Another issue on the same lesson. */
  lessonIssues?: Route | null;
  /** The lesson's course. */
  course?: Route | null;
  /** An issue like this one. */
  similar?: Route | null;
  /** The issues of the product the person came from. */
  issues?: Route | null;
  /** Contribute: the pull request's title and description. */
  pullRequestText?: Route | null;
};
