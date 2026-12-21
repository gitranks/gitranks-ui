import type { Route } from 'next';

import type { LearnQueueFieldsFragment } from './graphql/issues.generated';
import { type IssuesAt, type IssuesShow, type IssuesView, isOwnView, issuesHrefOf } from './issues-view';
import { LEARN_ISSUES_PATH, learnLessonPath } from './learn-links';
import { coursePath, LEARN_SETUP_PATH } from './paths';
import { languageNameOf } from '@/lib/course-kit/learn-question';

/* ------------------------------------------------------------------------------------------------------------------ */
/* Chips                                                                                                              */
/* ------------------------------------------------------------------------------------------------------------------ */

/** The names the chips show, read from the content; a slug stands in when its name could not be read. */
export type IssuesNames = { lesson?: string | null; course?: string | null };

/** One chip: what it says, and the address without it (its cross). */
export type IssuesChip = {
  key: 'show' | 'course' | 'lesson' | 'repo' | 'org' | 'language' | 'fixed';
  label: string;
  removeHref: Route;
};

/** What a lesson's or a course's own view shows, as its chip says it. */
export const SHOW_CHIP_LABELS: Record<IssuesShow, string> = { both: 'Open and fixed', open: 'Open', fixed: 'Fixed' };

/**
 * The chips of a view, in the boards' order: the course, the lesson, the project ("Repository: django/django" or
 * "Org: kubernetes"), the language, then "Fixed". On a lesson's or a course's own address the view's own chip comes
 * first ("Open and fixed", "Open" or "Fixed"): its cross shows the open issues alone from "Open and fixed", and both
 * groups from the other two. There the cross of the page's own lesson or course leads to plain Issues.
 */
export function issuesChipsOf(view: IssuesView, names: IssuesNames = {}, at: IssuesAt = 'issues'): IssuesChip[] {
  const chips: IssuesChip[] = [];
  const own = isOwnView(view, at);
  if (own) {
    chips.push({
      key: 'show',
      label: SHOW_CHIP_LABELS[view.show],
      removeHref: issuesHrefOf({ ...view, show: view.show === 'both' ? 'open' : 'both' }, at),
    });
  }
  // The chip of the page's own lesson or course leads to plain Issues: the rest of the view is the page's own.
  const leave = (key: 'lesson' | 'course', without: IssuesView) =>
    own && at === key ? LEARN_ISSUES_PATH : issuesHrefOf(without, at);
  if (view.course) {
    chips.push({
      key: 'course',
      label: `Course: ${names.course ?? view.course}`,
      removeHref: leave('course', { ...view, course: null }),
    });
  }
  if (view.lesson) {
    chips.push({
      key: 'lesson',
      label: `Lesson: ${names.lesson ?? view.lesson}`,
      removeHref: leave('lesson', { ...view, lesson: null }),
    });
  }
  if (view.repo) {
    chips.push({
      key: 'repo',
      label: `Repository: ${view.repo}`,
      removeHref: issuesHrefOf({ ...view, repo: null }, at),
    });
  } else if (view.org) {
    chips.push({ key: 'org', label: `Org: ${view.org}`, removeHref: issuesHrefOf({ ...view, org: null }, at) });
  }
  if (view.language) {
    chips.push({
      key: 'language',
      label: `Language: ${languageNameOf(view.language)}`,
      removeHref: issuesHrefOf({ ...view, language: null }, at),
    });
  }
  if (!own && view.show === 'fixed') {
    chips.push({ key: 'fixed', label: 'Fixed', removeHref: issuesHrefOf({ ...view, show: 'open' }, at) });
  }
  return chips;
}

/** Where the row above the chips leads back to: the lesson or the course that opened the page; null for none. */
export function issuesBackOf(view: IssuesView, names: IssuesNames = {}): { label: string; href: Route } | null {
  if (view.lesson) return { label: names.lesson ?? view.lesson, href: learnLessonPath(view.lesson) };
  if (view.course) return { label: names.course ?? view.course, href: coursePath(view.course) };
  return null;
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* Switches and counts                                                                                                */
/* ------------------------------------------------------------------------------------------------------------------ */

/** The API's count past its cap: 1,001 reads as "1,000+". */
const COUNT_CAP = 1_000;

/** A switch's count as shown: "212", "1,000+"; null for none (a zero is never shown). */
export function issuesCountTextOf(count: number | null | undefined): string | null {
  if (typeof count !== 'number' || !Number.isFinite(count) || count <= 0) return null;
  if (count > COUNT_CAP) return `${COUNT_CAP.toLocaleString('en-US')}+`;
  return Math.round(count).toLocaleString('en-US');
}

/** One of the two switches, as the page draws it. */
export type IssuesSwitch = {
  key: 'for-you' | 'learned';
  label: string;
  on: boolean;
  /**
   * How many issues the list holds once it is pressed; null for none. A pressed switch has none: the API counts only
   * the list with a switch flipped, and for a pressed one that is the list with it turned off, not the list it gives.
   */
  count: string | null;
  /** The view once it is pressed. */
  href: Route;
};

export const FOR_YOU_LABEL = 'For you';
export const LEARNED_LABEL = 'Lessons I learned';

/** The two switches of a signed-in person's list; one that is off carries the count the API gives for it pressed. */
export function issuesSwitchesOf(
  view: IssuesView,
  list: Pick<LearnQueueFieldsFragment, 'forYouCount' | 'learnedCount'> | null,
  at: IssuesAt = 'issues',
): IssuesSwitch[] {
  return [
    {
      key: 'for-you',
      label: FOR_YOU_LABEL,
      on: view.forYou,
      count: view.forYou ? null : issuesCountTextOf(list?.forYouCount),
      href: issuesHrefOf({ ...view, forYou: !view.forYou }, at),
    },
    {
      key: 'learned',
      label: LEARNED_LABEL,
      on: view.learned,
      count: view.learned ? null : issuesCountTextOf(list?.learnedCount),
      href: issuesHrefOf({ ...view, learned: !view.learned }, at),
    },
  ];
}

/** What screen readers hear for a switch's count: what pressing it would show. */
export const switchCountLabelOf = (count: string): string =>
  `${count} ${count === '1' ? 'issue' : 'issues'} once pressed`;

/** The line under the switches while "For you" is on, and where its link goes. */
export const FOR_YOU_LINE = '“For you” is on: your languages, at your level or one above.';
export const FOR_YOU_CHANGE = { label: 'Change your languages or level', href: LEARN_SETUP_PATH } as const;
