import type { Route } from 'next';

import { countWords } from './course';
import type {
  LearnDayFixesFieldsFragment,
  LearnDayWalkthroughFieldsFragment,
  LearnMyFixRowFieldsFragment,
  LearnMyWalkthroughFieldsFragment,
} from './graphql/my-progress.generated';
import { issueLessonOf, shownCountOf } from './issues-read';
import { ISSUES_VIEW, issuesHrefOf } from './issues-view';
import { fromLearn, learnFixPath, learnFixWalkthroughPath } from './learn-links';
import { type LearnDayFixes, learnDayOfDate, shortDayWords } from './my-progress';
import type { IssueLessonFieldsFragment } from '@/lib/workspace/graphql/pull-request.generated';
import { pullRequestPath } from '@/lib/workspace/paths';
import type { LearnFixState } from '@/types/generated/graphql';

/*
 * My progress's views of real fixes: "Your fixes", every pull request of the person's that Learn opened, and
 * "Walkthroughs", the walkthroughs of other people's fixes they passed; and what a day of History and of the calendar
 * gains from them. The rules the page draws, pure.
 */

/* ------------------------------------------------------------------------------------------------------------------ */
/* What the API answers                                                                                               */
/* ------------------------------------------------------------------------------------------------------------------ */

/** One of the person's fixes with its pull request open, merged or closed, as "Your fixes" lists it. */
export type MyFixRow = LearnMyFixRowFieldsFragment & { number: number; state: LearnFixState };

/** Another person's fix whose walkthrough the person passed, and when they first passed it. */
export type MyWalkthroughRow = LearnMyWalkthroughFieldsFragment['fix'] & { passedAt: string };

/** The person's fixes as "Your fixes" lists them: one with no pull request yet is under way, not listed. */
export const myFixesOf = (fixes: readonly LearnMyFixRowFieldsFragment[]): MyFixRow[] =>
  fixes.flatMap(({ number, state, ...fix }) =>
    number && state
      ? [{ ...fix, number, state, lesson: issueLessonOf(fix.lesson), readers: shownCountOf(fix.readers) }]
      : [],
  );

/** The walkthroughs the person passed, newest first. */
export const myWalkthroughsOf = (walkthroughs: readonly LearnMyWalkthroughFieldsFragment[]): MyWalkthroughRow[] =>
  walkthroughs
    .map(({ fix, passedAt }) => ({ ...fix, lesson: issueLessonOf(fix.lesson), passedAt }))
    .sort((a, b) => Date.parse(b.passedAt) - Date.parse(a.passedAt));

/**
 * What each day gains from real fixes, by its date. Another person's walkthrough is listed once their pull request is
 * open: its page is where the row leads.
 */
export const dayFixesOf = (days: readonly LearnDayFixesFieldsFragment[]): Map<string, LearnDayFixes> =>
  new Map(
    days.map(({ day, fixesMerged, walkthroughs }) => [
      day,
      {
        fixesMerged: (fixesMerged ?? []).map((fix) => ({ ...fix, lesson: issueLessonOf(fix.lesson) })),
        walkthroughs: (walkthroughs ?? [])
          .filter((each) => each.mine || each.number)
          .map((each) => ({ ...each, number: each.number ?? null, lesson: issueLessonOf(each.lesson) })),
      },
    ]),
  );

/** Days with what each gains from real fixes, when it is known; the days as they were otherwise. */
export function withDayFixes<D extends { day: string }>(
  days: readonly D[],
  fixes: Map<string, LearnDayFixes> | null,
): (D & Partial<LearnDayFixes>)[] {
  if (!fixes) return [...days];
  return days.map((day) => {
    const extra = fixes.get(day.day);
    return extra ? { ...day, ...extra } : day;
  });
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* Addresses                                                                                                          */
/* ------------------------------------------------------------------------------------------------------------------ */

/** The person's own pull request page of a fix, reached from Learn. */
export const myFixPagePath = (fix: { repo: string; issueNumber: number }): Route =>
  fromLearn(pullRequestPath({ repo: fix.repo, issue: fix.issueNumber }));

/** A fix's public page, "Learn from it". */
export const fixPagePathOf = (fix: { repo: string; number: number }): Route =>
  learnFixPath({ nameWithOwner: fix.repo, number: fix.number });

/** A fix's public walkthrough, which "Open it again" starts. */
export const fixWalkthroughPathOf = (fix: { repo: string; number: number }): Route =>
  learnFixWalkthroughPath({ nameWithOwner: fix.repo, number: fix.number });

/** GitHub's pull request of a fix. */
export const pullUrlOf = (fix: { repo: string; number: number }) => `https://github.com/${fix.repo}/pull/${fix.number}`;

/** The open issues of the person's list: Issues, as it opens. */
export const MY_ISSUES_PATH: Route = issuesHrefOf(ISSUES_VIEW);
/** The merged fixes made with Learn, each with its walkthrough. */
export const FIXED_ISSUES_PATH: Route = issuesHrefOf({ ...ISSUES_VIEW, show: 'fixed' });

/* ------------------------------------------------------------------------------------------------------------------ */
/* Your fixes                                                                                                         */
/* ------------------------------------------------------------------------------------------------------------------ */

/** The line beside the switch: "3 merged in 3 projects · 1 open · 1 closed", each part only when above zero. */
export type FixesLine = { merged: number; projects: number; open: number; closed: number };

export function fixesLineOf(fixes: readonly MyFixRow[]): FixesLine | null {
  if (!fixes.length) return null;
  const merged = fixes.filter((fix) => fix.state === 'MERGED');
  return {
    merged: merged.length,
    projects: new Set(merged.map((fix) => fix.repo.toLowerCase())).size,
    open: fixes.filter((fix) => fix.state === 'OPEN').length,
    closed: fixes.filter((fix) => fix.state === 'CLOSED').length,
  };
}

/** "3 people read your walkthrough"; null for none. */
export const readersWordsOf = (readers: number | null | undefined) =>
  readers ? `${countWords(readers)} ${readers === 1 ? 'person' : 'people'} read your walkthrough.` : null;

/**
 * What a fix did to a lesson, and only when it used one: "Uses" while its pull request is open, with what merging it
 * does; "Used" once merged, "It is Mastered now" only for the fix that made it so; a closed one names it alone.
 */
export type FixLessonWords = { before: string; lesson: IssueLessonFieldsFragment; after: string };

export function fixLessonWordsOf(fix: MyFixRow): FixLessonWords | null {
  if (!fix.lesson) return null;
  if (fix.state === 'OPEN') {
    return { before: 'Uses ', lesson: fix.lesson, after: '. It becomes Mastered when the fix is merged.' };
  }
  if (fix.state === 'MERGED' && fix.mastered)
    return { before: 'Used ', lesson: fix.lesson, after: '. It is Mastered now.' };
  return { before: 'Used ', lesson: fix.lesson, after: '.' };
}

/** A fix's pill: "open, in review", "merged 20 Nov", "closed 28 Oct", in the browser's day. */
export function fixPillOf(fix: Pick<MyFixRow, 'state' | 'at'>, today: string): { words: string; tone: LearnFixState } {
  if (fix.state === 'OPEN') return { words: 'open, in review', tone: 'OPEN' };
  const day = shortDayWords(learnDayOfDate(new Date(fix.at)), today);
  return { words: `${fix.state === 'MERGED' ? 'merged' : 'closed'} ${day}`, tone: fix.state };
}

/** What "Your fixes" with nothing in it reads: the open issues that fit the person, and their list's email. */
export type NoFixEnd = { openIssues: number | null; email: { emailOn: boolean; emailTo: string | null } | null };

/** "Your fixes" with nothing in it: the line, and the one way on (the issues that fit, else the email for one). */
export const NO_FIX_TITLE = 'No fix of yours yet';
export const NO_FIX_LEAD = 'A merged fix of your own moves a lesson to Mastered.';

export function noFixLineOf(openIssues: number | null): string {
  if (!openIssues) return `${NO_FIX_LEAD} No open issue fits you right now.`;
  const count = openIssues > 1000 ? '1,000+' : countWords(openIssues);
  return `${NO_FIX_LEAD} ${count} open ${openIssues === 1 ? 'issue fits' : 'issues fit'} you now.`;
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* Walkthroughs                                                                                                       */
/* ------------------------------------------------------------------------------------------------------------------ */

/** "6 walkthroughs of other people’s fixes passed". */
export const walkthroughsLineOf = (rows: readonly MyWalkthroughRow[]) =>
  rows.length
    ? {
        count: rows.length,
        words: `${rows.length === 1 ? 'walkthrough' : 'walkthroughs'} of other people’s fixes passed`,
      }
    : null;

/** "passed 21 Nov", in the browser's day. */
export const passedWordsOf = (passedAt: string, today: string) =>
  `passed ${shortDayWords(learnDayOfDate(new Date(passedAt)), today)}`;

/** "Walkthroughs" with nothing in it: what a walkthrough is, and the merged fixes that have one when there are any. */
export const NO_WALKTHROUGH_TITLE = 'No walkthrough passed yet';
export const NO_WALKTHROUGH_LEAD = 'A walkthrough is a few questions about one real fix that was merged.';

export function noWalkthroughLineOf(fixes: number | null): string {
  if (!fixes) return `${NO_WALKTHROUGH_LEAD} The first ones appear as fixes get merged.`;
  return `${NO_WALKTHROUGH_LEAD} ${countWords(fixes)} ${fixes === 1 ? 'fix has' : 'fixes have'} one.`;
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* A day                                                                                                              */
/* ------------------------------------------------------------------------------------------------------------------ */

/** Where a walkthrough's line in History leads: another person's fix's page, else the person's own pull request. */
export const dayWalkthroughHrefOf = (walkthrough: LearnDayWalkthroughFieldsFragment): Route =>
  walkthrough.number && !walkthrough.mine
    ? fixPagePathOf({ repo: walkthrough.repo, number: walkthrough.number })
    : myFixPagePath(walkthrough);
