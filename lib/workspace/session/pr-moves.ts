import {
  agreementRow,
  botRow,
  changelogRow,
  changesRow,
  checkRow,
  checkYoursRow,
  commentRow,
  conversationRow,
  dcoRow,
  descriptionRow,
  notPostedRow,
  otherRow,
  type PrRead,
  proofRow,
  type Row,
  readOf,
  repliesRow,
  repoOutRow,
  runEndedRow,
  silentRow,
  titleRow,
} from './pr-move-rows';
import { clipped } from './pr-move-words';
import type { Candidate, NeedsYouKind, PrContext } from './pr-moves.types';
import { timeOrInfinity } from '@/lib/text/time';
import { endSentence } from '@/lib/text/words';
import { PR_FIX_WORDS } from '@/lib/workspace/pull-request/pr-conventions';

/**
 * What waits on an open pull request, as its page builds its moves from it (2026-11-03): each reason with its pill,
 * the user's move in one sentence and one button, in Needs you's order (`candidatesOf`). The Pull requests tab's list
 * is the API's (`contributeNeedsYou`, worded by `needs-you-words.ts`); the page keeps this model of its own, and a
 * parity spec holds the two to the same lead. Pure.
 */

/**
 * The reasons on an open pull request, in Needs you's order: what a run can do first (changes requested, a review
 * comment, a failing check), the replies, then the user's own, led by a comment in the conversation and the checks
 * only they can clear.
 */
const ROWS: readonly Row[] = [
  changesRow,
  commentRow,
  checkRow,
  repliesRow,
  notPostedRow,
  // The user's own, with no run for either: a comment in the conversation is theirs to read and answer, and a run
  // judged these checks theirs to clear. Each its own row, so marking one handled leaves the other.
  conversationRow,
  checkYoursRow,
  agreementRow,
  titleRow,
  descriptionRow,
  changelogRow,
  proofRow,
  botRow,
  runEndedRow,
  otherRow,
  dcoRow,
  // GitRanks' own: the repo left Contribute, or no one has answered the pull request for 30 days. Closing it or keeping
  // it open is the user's call; no run is offered.
  repoOutRow,
  silentRow,
];

/** The row each fix stands for: the sign-off's DCO, the retitle's title, the description's template, the changelog. */
export const FIXED_BY: Record<string, NeedsYouKind> = {
  SIGN_OFF: 'dco',
  TITLE: 'title',
  BODY: 'description',
  CHANGELOG: 'changelog',
  LINK: 'changelog',
};

/** A fix that failed takes the place of what it fixed, while that still waits: what went wrong, and what to do. */
function withFailedFix({ pr: { prFix: fix }, toNext }: PrRead, rows: Candidate[]): Candidate[] {
  if (fix?.state !== 'FAILED') return rows;
  const note = fix.note?.trim() ? `: ${endSentence(clipped(fix.note, 160))}` : '.';
  return rows.map((row) =>
    row.kind === FIXED_BY[fix.kind]
      ? {
          kind: 'fix-failed',
          tone: 'red',
          pill: 'A fix failed',
          move: `${PR_FIX_WORDS[fix.kind]} did not go through${note} ${
            fix.kind === 'SIGN_OFF'
              ? 'Try again, or sign off by hand: git rebase --signoff HEAD~N (N: the commits on the pull request), then git push --force-with-lease.'
              : 'Try again, or make the change on GitHub.'
          }`,
          action: toNext('See what happened'),
          secondary: null,
          at: timeOrInfinity(fix.at),
        }
      : row,
  );
}

export function candidatesOf(context: PrContext): Candidate[] {
  const read = readOf(context);
  return withFailedFix(
    read,
    ROWS.map((row) => row(read)).filter((row) => row !== null),
  );
}
