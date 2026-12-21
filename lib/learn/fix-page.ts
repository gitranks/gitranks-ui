import type { Route } from 'next';

import type { LearnFixMarksFieldsFragment, LearnFixPageFieldsFragment } from './graphql/fix-page.generated';
import type { LearnQueueIssueFieldsFragment } from './graphql/issues.generated';
import { issueLessonOf, issuesRowOf, shownCountOf } from './issues-read';
import { learnFixAnswersPath, learnFixPath, learnFixWalkthroughPath, learnLessonPath } from './learn-links';
import { coursePath } from './paths';
import { lessonFixesPathOf } from './real-issues';
import { pluralToLocaleOrS } from '@/lib/text/words';
import { dayMonthOf } from '@/lib/workspace/pr-timeline/pr-timeline-made';
import type { PrRef } from '@/lib/workspace/pull-request/pr-feedback';
import type { LearnLessonMark } from '@/types/generated/graphql';

/*
 * The public page of a fix, "Learn from it": what the public read adds beside the timeline, the person's
 * marks that fill fixed places on it, and every word of its two cards. Pure: the page, the person's route and the
 * board read the same functions.
 */

/** The public read as the page takes it, a zero never shown; null for none. */
export function learnFixOf(fix: LearnFixPageFieldsFragment | null | undefined): LearnFixPageFieldsFragment | null {
  if (!fix?.repo || !fix.fixer) return null;
  return {
    ...fix,
    questions: shownCountOf(fix.questions),
    passes: shownCountOf(fix.passes),
    lesson: issueLessonOf(fix.lesson),
    title: fix.title || null,
    agent: fix.agent || null,
    mergedAt: fix.mergedAt ?? null,
  };
}

/** A pull request as the sitemap matches it: `owner/name#number`, lower case. */
export const fixKeyOf = ({ nameWithOwner, number }: PrRef) => `${nameWithOwner.toLowerCase()}#${number}`;

/** Whether a pull request has a "Learn from it" view: made with Learn and not closed without a merge. */
export const hasLearnView = (fix: Pick<LearnFixPageFieldsFragment, 'made' | 'state'> | null): boolean =>
  !!fix && fix.made === 'LEARN' && fix.state !== 'CLOSED';

/**
 * Whether "Learn from it" is the canonical of both views: a merged Learn fix, the ones the sitemap lists there. An
 * open one keeps "How it was made" as its own canonical, where the sitemap lists it, until it merges.
 */
export const isLearnCanonical = (fix: Pick<LearnFixPageFieldsFragment, 'made' | 'state'> | null): boolean =>
  !!fix && fix.made === 'LEARN' && fix.state === 'MERGED';

/* ------------------------------------------------------------------------------------------------------------------ */
/* The person's marks                                                                                                 */
/* ------------------------------------------------------------------------------------------------------------------ */

export type FixSimilarBecause = 'SAME_LESSON' | 'SAME_PROJECT' | 'SAME_LANGUAGE';

/** An issue of the person's own list like the fix, masked, and why it is there. */
export type FixSimilar = { row: LearnQueueIssueFieldsFragment; because: FixSimilarBecause };

/** The signed-in person's marks on a fix: their walkthrough, their lesson, and up to three similar issues. */
export type FixMarks = {
  fixer: boolean;
  /** The fixer's own walkthrough is held while reports are looked at: true for the fixer alone. */
  held: boolean;
  /** Questions answered so far; null for none. */
  answered: number | null;
  passedAt: string | null;
  lesson: LearnLessonMark | null;
  lessonAt: string | null;
  similar: FixSimilar[];
};

const BECAUSE: readonly FixSimilarBecause[] = ['SAME_LESSON', 'SAME_PROJECT', 'SAME_LANGUAGE'];

/** The most similar issues a fix's page shows. */
export const FIX_SIMILAR_SHOWN = 3;

/** The person's read as the page takes it; null for none (signed out, Learn not open to them). */
export function fixMarksOf(read: LearnFixMarksFieldsFragment | null | undefined): FixMarks | null {
  if (!read) return null;
  return {
    fixer: read.fixer,
    held: read.fixer && read.walkthroughHeld,
    answered: shownCountOf(read.answered),
    passedAt: read.passedAt ?? null,
    lesson: read.lesson ?? null,
    lessonAt: read.lessonAt ?? null,
    similar: read.similar
      .flatMap(({ issue, because }): FixSimilar[] => {
        const known = BECAUSE.find((one) => one === because);
        return known ? [{ row: issuesRowOf(issue), because: known }] : [];
      })
      .slice(0, FIX_SIMILAR_SHOWN),
  };
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* The words                                                                                                          */
/* ------------------------------------------------------------------------------------------------------------------ */

/** A card's mark, in its fixed place right of the title. */
export type FixCardMark = { text: string; tone: 'positive' | 'muted' };

/** One of the two cards: its words, its one link, its button and its mark. */
export type FixCardWords = {
  kind: 'walkthrough' | 'lesson';
  eyebrow: string;
  title: string;
  /** The lesson card's course, linked inside its text. */
  course: { name: string; href: Route } | null;
  text: string;
  link: { text: string; href: Route } | null;
  button: { text: string; href: Route };
  mark: FixCardMark | null;
  /** The person has done what the card offers: its button turns quiet and the main action moves on. */
  done: boolean;
};

/** The walkthrough's card; null when the page shows no walkthrough. */
export function walkthroughCardOf(
  pr: PrRef,
  fix: LearnFixPageFieldsFragment,
  marks: FixMarks | null,
): FixCardWords | null {
  if (!fix.questions) return null;
  const own = marks?.fixer === true;
  const passed = own || !!marks?.passedAt;
  const link = own
    ? { text: 'See your answers', href: learnFixAnswersPath(pr, fix.fixer) }
    : fix.answersShared
      ? { text: `See ${fix.fixer}’s answers`, href: learnFixAnswersPath(pr, fix.fixer) }
      : null;
  const mark: FixCardMark | null = marks?.passedAt
    ? { text: `Passed ${dayMonthOf(marks.passedAt)}`, tone: 'positive' }
    : marks?.answered
      ? { text: `${Math.min(marks.answered, fix.questions)} of ${fix.questions} answered`, tone: 'muted' }
      : null;
  return {
    kind: 'walkthrough',
    eyebrow: 'The walkthrough',
    title: `${pluralToLocaleOrS(fix.questions, 'question')} about this change`,
    course: null,
    text: `What went wrong and how the fix works. ${own ? 'You' : fix.fixer} answered them before the pull request opened.`,
    link,
    button: {
      text: passed ? 'Open it again' : marks?.answered ? 'Continue the walkthrough' : 'Start the walkthrough',
      href: learnFixWalkthroughPath(pr),
    },
    mark,
    done: passed,
  };
}

/** The lesson's card; null for a fix with no lesson. */
export function lessonCardOf(fix: LearnFixPageFieldsFragment, marks: FixMarks | null): FixCardWords | null {
  const { lesson } = fix;
  if (!lesson) return null;
  const mark: FixCardMark | null =
    marks?.lesson === 'LEARNED'
      ? { text: marks.lessonAt ? `Learned ${dayMonthOf(marks.lessonAt)}` : 'Learned', tone: 'positive' }
      : marks?.lesson === 'MASTERED'
        ? { text: 'Mastered', tone: 'positive' }
        : marks?.lesson === 'MARKED_AS_KNOWN'
          ? { text: 'Marked as known', tone: 'muted' }
          : null;
  const learned = marks?.lesson === 'LEARNED' || marks?.lesson === 'MASTERED';
  return {
    kind: 'lesson',
    eyebrow: 'The lesson',
    title: lesson.title,
    course: lesson.course && lesson.courseName ? { name: lesson.courseName, href: coursePath(lesson.course) } : null,
    text: 'The idea this fix uses, taught on its own.',
    link: { text: 'All fixes that used it', href: lessonFixesPathOf(lesson.slug) },
    button: { text: learned ? 'Open the lesson' : 'Learn the lesson', href: learnLessonPath(lesson.slug) },
    mark,
    done: learned,
  };
}

/** Where the page's one main action is: the first card not done, then the first similar issue, else none. */
export function mainActionOf(
  cards: readonly (FixCardWords | null)[],
  marks: FixMarks | null,
): 'walkthrough' | 'lesson' | 'similar' | null {
  const open = cards.find((card) => card && !card.done);
  if (open) return open.kind;
  return marks?.similar.length ? 'similar' : null;
}

/** Why a similar issue is there: "Uses the same lesson.", "In the same project.", "Also in Go.". */
export function similarBecauseOf({ row, because }: FixSimilar): string {
  if (because === 'SAME_LESSON') return 'Uses the same lesson.';
  if (because === 'SAME_PROJECT') return 'In the same project.';
  return row.issue.language ? `Also in ${row.issue.language}.` : 'In the same language.';
}

/**
 * The Learn part of "How it was made", above its list: what the fixer answered before sending it, where to read the
 * questions and answers, and the lesson behind the fix. Null without a walkthrough or a lesson to show.
 */
export type FixLearnBlockWords = {
  title: string | null;
  text: string | null;
  answers: { text: string; href: Route } | null;
  /** "Answer them yourself": left out on a pull request closed without a merge. */
  yourself: { text: string; href: Route } | null;
  lesson: { title: string; href: Route } | null;
};

export function fixLearnBlockOf(pr: PrRef, fix: LearnFixPageFieldsFragment | null): FixLearnBlockWords | null {
  if (fix?.made !== 'LEARN' || (!fix.questions && !fix.lesson)) return null;
  const questions = fix.questions;
  return {
    title: questions
      ? `${fix.fixer} answered ${pluralToLocaleOrS(questions, 'question')} about this change before sending it`
      : null,
    text: questions
      ? 'In GitRanks Learn the agent that writes a fix also has to teach it. The questions are about this change only, and the pull request cannot be sent until the person answers them.'
      : null,
    answers: questions
      ? fix.answersShared
        ? { text: `See the questions and ${fix.fixer}’s answers`, href: learnFixAnswersPath(pr, fix.fixer) }
        : { text: 'See the questions', href: learnFixWalkthroughPath(pr) }
      : null,
    yourself:
      questions && fix.state !== 'CLOSED' ? { text: 'Answer them yourself', href: learnFixWalkthroughPath(pr) } : null,
    lesson: fix.lesson ? { title: fix.lesson.title, href: learnLessonPath(fix.lesson.slug) } : null,
  };
}

/**
 * A Learn fix's part of the pull request's Markdown copy, which covers both views: its walkthrough, its lesson, and
 * the "Learn from it" page while it has one. Plain lines, absolute links; none for a pull request made without Learn.
 */
export function fixMarkdownOf(
  pr: PrRef,
  fix: LearnFixPageFieldsFragment | null,
  absolute: (path: string) => string,
): string[] {
  if (fix?.made !== 'LEARN') return [];
  const lines = ['## Learn from it', ''];
  if (hasLearnView(fix))
    lines.push(`- [Learn from it](${absolute(learnFixPath(pr))}): the walkthrough and the lesson.`);
  if (fix.questions) {
    const passes = fix.passes ? `, passed by ${pluralToLocaleOrS(fix.passes, 'person', 'people')}` : '';
    lines.push(
      `- [The walkthrough](${absolute(learnFixWalkthroughPath(pr))}): ${pluralToLocaleOrS(fix.questions, 'question')} about the change${passes}. ${fix.fixer} answered them before the pull request opened.`,
    );
    if (fix.answersShared) lines.push(`- [${fix.fixer}’s answers](${absolute(learnFixAnswersPath(pr, fix.fixer))})`);
  }
  if (fix.lesson) {
    const course = fix.lesson.courseName ? ` (part of ${fix.lesson.courseName})` : '';
    lines.push(`- [The lesson: ${fix.lesson.title}](${absolute(learnLessonPath(fix.lesson.slug))})${course}`);
  }
  return lines.length > 2 ? lines : [];
}
