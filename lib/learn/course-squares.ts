import type { CountPart } from './course';
import { countWords, lessonsWords } from './course';
import type {
  LearnCourseFieldsFragment,
  LearnCourseGroupFieldsFragment,
  LearnGroupLessonFieldsFragment,
} from './graphql/course.generated';
import type {
  LearnCourseLessonMineFieldsFragment,
  LearnCourseMineFieldsFragment,
} from './graphql/lesson-page.generated';
import type { LearnDepth } from '@/types/generated/graphql';

/* ------------------------------------------------------------------------------------------------------------------ */
/* A lesson's square                                                                                                  */
/* ------------------------------------------------------------------------------------------------------------------ */

/** What a lesson's square says: its depth, marked as known, the next one, or paused. */
export type CourseSquareKind = 'none' | 'known' | 'learned' | 'practised' | 'mastered' | 'next' | 'paused';

/**
 * A lesson's square: what it is, and whether the review asks it now. A paused lesson the learner had learned keeps
 * its depth, with `paused` set; one they had not is `paused` as its kind.
 */
export type CourseSquare = { kind: CourseSquareKind; due: boolean; paused?: boolean };

/** Whether a square's lesson is paused: it is not a link, and it is not found or asked until it is back. */
export const isPausedSquare = (square: CourseSquare) => square.kind === 'paused' || !!square.paused;

const SQUARE_OF_DEPTH: Record<LearnDepth, CourseSquareKind> = {
  NONE: 'none',
  LEARNED: 'learned',
  PRACTISED: 'practised',
  MASTERED: 'mastered',
};

/** A learner's side of a course by lesson. */
export const mineBySlugOf = (mine: Pick<LearnCourseMineFieldsFragment, 'lessons'> | null) =>
  new Map((mine?.lessons ?? []).map((lesson) => [lesson.slug, lesson]));

/**
 * A lesson's square: its depth, or its mark as known, kept while the lesson is paused (progress on it is kept); a
 * paused lesson with nothing on it says Paused; a lesson not learned is the next one, or marked as known, or not
 * started. Due only once learned and live.
 */
export function courseSquareOf(
  lesson: Pick<LearnGroupLessonFieldsFragment, 'slug' | 'paused'>,
  mine: LearnCourseLessonMineFieldsFragment | undefined,
  next: string | null,
): CourseSquare {
  const depth = mine?.depth ?? 'NONE';
  if (lesson.paused) {
    if (depth !== 'NONE') return { kind: SQUARE_OF_DEPTH[depth], due: false, paused: true };
    return mine?.known ? { kind: 'known', due: false, paused: true } : { kind: 'paused', due: false };
  }
  if (depth !== 'NONE') return { kind: SQUARE_OF_DEPTH[depth], due: !!mine?.due };
  if (lesson.slug === next) return { kind: 'next', due: false };
  return { kind: mine?.known ? 'known' : 'none', due: false };
}

/** A square's state in words, as its card and its label say it. */
export const SQUARE_WORDS: Record<CourseSquareKind, string> = {
  none: 'Not started',
  next: 'Not started',
  known: 'Marked as known, not answered',
  learned: 'Learned',
  practised: 'Practised',
  mastered: 'Mastered',
  paused: 'Paused',
};

/** A square's label: "<title> · <state>[ · paused][ · due now]"; the next lesson says so. */
export function squareLabelOf(title: string, square: CourseSquare): string {
  const state =
    square.kind === 'known'
      ? 'marked as known'
      : square.kind === 'next'
        ? 'next, not started'
        : SQUARE_WORDS[square.kind];
  return `${title} · ${state}${square.paused ? ' · paused' : ''}${square.due ? ' · due now' : ''}`;
}

/** What clicking a square does, as its card says. */
export function squareHintOf(square: CourseSquare): string | null {
  if (square.paused) return null;
  switch (square.kind) {
    case 'paused':
      return null;
    case 'none':
    case 'next':
      return 'Click to start the lesson';
    case 'known':
      return 'Click to learn the lesson';
    default:
      return 'Click to open the lesson';
  }
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* A group's count, and the course's line                                                                             */
/* ------------------------------------------------------------------------------------------------------------------ */

/**
 * How a learner stands in a group: learned at any depth and marked as known, paused lessons too (progress on them is
 * kept); done when every lesson that is not paused is learned.
 */
export function groupStandingOf(
  group: LearnCourseGroupFieldsFragment,
  mine: Map<string, LearnCourseLessonMineFieldsFragment>,
) {
  let learned = 0;
  let known = 0;
  for (const lesson of group.lessons) {
    const own = mine.get(lesson.slug);
    if (own && own.depth !== 'NONE') learned += 1;
    else if (own?.known) known += 1;
  }
  const count = group.lessons.length;
  const live = group.lessons.filter((lesson) => !lesson.paused);
  const done = live.length > 0 && live.every((lesson) => (mine.get(lesson.slug)?.depth ?? 'NONE') !== 'NONE');
  return { learned, known, count, done };
}

/** A group's head in the list: "4 of 8 learned", "· 7 marked as known", or "8 lessons". Never a zero. */
export function groupHeadOf(standing: ReturnType<typeof groupStandingOf>): CountPart[] {
  const parts: CountPart[] = [
    standing.learned > 0
      ? { count: standing.learned, words: ` of ${countWords(standing.count)} learned` }
      : { count: null, words: lessonsWords(standing.count) },
  ];
  if (standing.known > 0) parts.push({ count: standing.known, words: ' marked as known' });
  return parts;
}

/** A group's count in the Squares view: "4 of 8", or "8 lessons". */
export const groupSquaresCountOf = (standing: ReturnType<typeof groupStandingOf>): CountPart =>
  standing.learned > 0
    ? { count: standing.learned, words: ` of ${countWords(standing.count)}` }
    : { count: null, words: lessonsWords(standing.count) };

/**
 * Whether a learner finished a course: the API stamped it, or every lesson that is not paused is learned (a lesson
 * paused before they reached it never stamps it). The boxes and the line under the title both ask this.
 */
export function courseFinishedOf(
  course: Pick<LearnCourseFieldsFragment, 'groups'>,
  mine: Pick<LearnCourseMineFieldsFragment, 'finishedAt' | 'lessons'>,
): boolean {
  if (mine.finishedAt != null) return true;
  const own = mineBySlugOf(mine);
  const live = course.groups.flatMap((group) => group.lessons).filter((lesson) => !lesson.paused);
  return live.length > 0 && live.every((lesson) => (own.get(lesson.slug)?.depth ?? 'NONE') !== 'NONE');
}

/**
 * The line under a learner's course title: learned, practised, mastered, each only when there is one; then the door
 * to the check, as the number marked as known or the offer to mark some (while the course is not finished). Null when
 * nothing is learned or marked: the course's own count line stays.
 */
export function courseProgressLineOf(
  mine: Pick<LearnCourseMineFieldsFragment, 'learned' | 'practised' | 'mastered' | 'known' | 'finishedAt' | 'lessons'>,
  course: Pick<LearnCourseFieldsFragment, 'groups' | 'lessons' | 'checkOffered'>,
): { parts: CountPart[]; check: string | null } | null {
  if (mine.learned <= 0 && mine.known <= 0) return null;
  const parts: CountPart[] = [];
  if (mine.learned > 0) parts.push({ count: mine.learned, words: ` of ${countWords(course.lessons)} learned` });
  if (mine.practised > 0) parts.push({ count: mine.practised, words: ' practised' });
  if (mine.mastered > 0) parts.push({ count: mine.mastered, words: ' mastered' });
  const check =
    mine.known > 0
      ? `${countWords(mine.known)} marked as known`
      : course.checkOffered && !courseFinishedOf(course, mine)
        ? 'Mark lessons you already know'
        : null;
  return { parts, check };
}
