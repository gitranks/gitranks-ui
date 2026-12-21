import type { Route } from 'next';

import type { LearnQueueFieldsFragment } from './graphql/issues.generated';
import { hasScope, type IssuesAt, type IssuesView, issuesHrefOf } from './issues-view';
import { languageNameOf } from '@/lib/course-kit/learn-question';
import type { LearnQueueCover } from '@/types/generated/graphql';

/* ------------------------------------------------------------------------------------------------------------------ */
/* Empty ends                                                                                                         */
/* ------------------------------------------------------------------------------------------------------------------ */

/** What an empty list says, and the one press that would show something. */
export type IssuesEnd = {
  title: string;
  text: string;
  /** "Turn off “For you”" or "Turn off “Lessons I learned”": only when issues wait behind the switch. */
  turnOff: { label: string; href: Route } | null;
  /** "Email me when one appears": on an empty end of the whole list, never of a lesson's, a course's or a language's. */
  email: boolean;
};

/** "for this lesson", "in this course", "in this project", "in Go": what a view narrows to, in a sentence. */
function scopeWordsOf(view: IssuesView): string {
  if (view.lesson) return 'for this lesson';
  if (view.course) return 'in this course';
  if (view.repo) return 'in this project';
  if (view.org) return 'in the projects of this org';
  return view.language ? `in ${languageNameOf(view.language)}` : '';
}

const issuesWord = (count: number) =>
  count === 1 ? 'One open issue is' : `${count.toLocaleString('en-US')} open issues are`;

/** The end of a signed-in person's list that has no row; null while it has rows. */
export function issuesEndOf(
  view: IssuesView,
  list: LearnQueueFieldsFragment,
  at: IssuesAt = 'issues',
): IssuesEnd | null {
  if (list.rows.length) return null;
  const scoped = hasScope(view);
  const scope = scopeWordsOf(view);
  const outside = list.emptyEnd === 'OUTSIDE_FOR_YOU' && view.forYou ? (list.outsideForYou ?? 0) : 0;
  if (outside > 0) {
    const turnOff = { label: 'Turn off “For you”', href: issuesHrefOf({ ...view, forYou: false }, at) };
    if (scoped) {
      return {
        title: 'No issue matches',
        text: `There is no open issue ${scope} in your languages and at your level right now. ${issuesWord(outside)} outside them.`,
        turnOff,
        email: false,
      };
    }
    return {
      title: 'No open issue for you right now',
      text: `An issue shows here when it is in one of your languages and uses a lesson at your level or one above. We look for new ones every day. ${issuesWord(outside)} outside your languages or level.`,
      turnOff,
      email: true,
    };
  }
  const learnedWaiting = view.learned && (list.learnedCount ?? 0) > 0;
  const turnOffLearned = learnedWaiting
    ? { label: 'Turn off “Lessons I learned”', href: issuesHrefOf({ ...view, learned: false }, at) }
    : null;
  if (scoped) {
    return {
      title: 'No issue matches',
      text: view.learned
        ? `There is no open issue ${scope} that uses a lesson you learned right now. We look for new ones every day.`
        : `There is no open issue ${scope} right now. We look for new ones every day.`,
      turnOff: turnOffLearned,
      email: false,
    };
  }
  return {
    title: view.learned ? 'No open issue uses a lesson you learned right now' : 'No open issue right now',
    text: 'We look for new ones every day.',
    turnOff: turnOffLearned,
    email: true,
  };
}

/** The end of a visitor's list that has no row. */
export function visitorEndOf(view: IssuesView): Pick<IssuesEnd, 'title' | 'text'> {
  return hasScope(view)
    ? {
        title: 'No issue matches',
        text: `There is no open issue ${scopeWordsOf(view)} right now. We look for new ones every day.`,
      }
    : { title: 'No open issue right now', text: 'We look for new ones every day.' };
}

/** The end of the merged fixes when there are none. */
export const FIXES_EMPTY = {
  title: 'No fix merged yet',
  text: 'Fixes made with Learn show here once their pull requests are merged.',
} as const;

/* ------------------------------------------------------------------------------------------------------------------ */
/* "Email me when one appears"                                                                                        */
/* ------------------------------------------------------------------------------------------------------------------ */

export const EMAIL_ME_LABEL = 'Email me when one appears';

/** The list the email covers: the one the switches show when it is pressed. */
export const emailCoverOf = (view: Pick<IssuesView, 'learned'>): LearnQueueCover =>
  view.learned ? 'LEARNED' : 'FOR_YOU';

/**
 * Where "A new issue for you" stands, as the page says it: off (the button), on with the address it goes to, or on
 * with no address, which says so in place and never looks on while it can send nothing.
 */
export type IssuesEmailState = { kind: 'off' } | { kind: 'on'; to: string } | { kind: 'no-address' };

export function issuesEmailStateOf(list: Pick<LearnQueueFieldsFragment, 'emailOn' | 'emailTo'>): IssuesEmailState {
  if (!list.emailOn) return { kind: 'off' };
  return list.emailTo ? { kind: 'on', to: list.emailTo } : { kind: 'no-address' };
}

/** The line in the button's place once it is on. */
export const emailOnLineOf = (to: string): string => `We’ll email you at ${to} when one appears.`;

/* ------------------------------------------------------------------------------------------------------------------ */
/* Words                                                                                                              */
/* ------------------------------------------------------------------------------------------------------------------ */

/** The page's title, for screen readers and search engines; the list itself has no visible title. */
export const ISSUES_TITLE = 'Real issues and fixes';
export const ISSUES_DESCRIPTION =
  'Open issues in real projects, each with the lesson it uses or teaches. Your own AI agent fixes one, and its walkthrough teaches you the change.';

/** Under a visitor's five. */
export const VISITOR_NOTE = 'Sign in with GitHub to see the issues that fit your languages and level.';

/** When the API does not answer the list (an older API, or one that answers none). */
export const ISSUES_UNAVAILABLE = {
  title: 'Real issues are not here yet',
  text: 'The list of real issues to learn from is not available right now. Your courses and lessons work as usual.',
} as const;

/** When the person's list did not load. */
export const ISSUES_FAILED = 'The issues didn’t load. Try again in a minute.';

/** "merged 18 Nov": the day a fix was merged, in UTC; null without a date. */
export function mergedOnOf(mergedAt: string | null | undefined): string | null {
  if (!mergedAt) return null;
  const at = new Date(mergedAt);
  if (Number.isNaN(at.getTime())) return null;
  return `merged ${at.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })}`;
}
