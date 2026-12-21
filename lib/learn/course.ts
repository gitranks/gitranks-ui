import type {
  LearnCourseCardFieldsFragment,
  LearnCourseFieldsFragment,
  LearnCourseMineCardFieldsFragment,
} from './graphql/course.generated';
import type { LearnCourseKind, LearnLessonLevel } from '@/types/generated/graphql';

/** A course as the list shows it; a course whole is one too. */
export type LearnCourseCard = Omit<LearnCourseCardFieldsFragment, '__typename'>;

/** One part of a line of counts: a number in the mono face, then its words; or words alone. */
export type CountPart = { count: number | null; words: string };

/** The sections of all courses: topics, languages, the courses about one project, and Interviews. */
export type CourseSectionKind = 'TOPIC' | 'LANGUAGE' | 'PROJECT' | 'INTERVIEWS';

/** A section of all courses: one kind, or the project courses of both kinds together. */
export type CourseSection = {
  kind: CourseSectionKind;
  title: string;
  sub: string;
  courses: LearnCourseCard[];
};

/** A course's public numbers: each null until it is worth showing. */
type CourseNumbers = LearnCourseCard['numbers'];

const NUMBER = new Intl.NumberFormat('en-US');

/** A count as the pages write it: "1,240". */
export const countWords = (count: number) => NUMBER.format(count);

/** A course's learners are shown from this many: fewer is not worth showing. */
export const LEARNERS_SHOWN_FROM = 10;

/** The course's learners, the people who started it, when worth showing: from 10. */
export function learnersOf(numbers: CourseNumbers): number | null {
  const { learners } = numbers;
  return learners != null && Number.isInteger(learners) && learners >= LEARNERS_SHOWN_FROM ? learners : null;
}

/** "1,240 learners". */
export const learnersWords = (learners: number) => `${countWords(learners)} learners`;

/** The share who rate the course good, in percent, when the API gives it. */
export function goodShareOf(numbers: CourseNumbers): number | null {
  const { goodShare } = numbers;
  return goodShare != null && Number.isInteger(goodShare) && goodShare >= 0 && goodShare <= 100 ? goodShare : null;
}

/** "94% rate it good". */
export const goodShareWords = (share: number) => `${share}% rate it good`;

/** "86 lessons", "1 lesson". */
export const lessonsWords = (count: number) => `${countWords(count)} ${count === 1 ? 'lesson' : 'lessons'}`;

/** The pill under a course's title. */
export const COURSE_KIND_LABELS: Record<LearnCourseKind, string> = {
  TOPIC: 'Topic course',
  LANGUAGE: 'Language course',
  REPOSITORY: 'Repository course',
  ORG: 'Org course',
  COMPANY: 'Company course',
};

/**
 * The lessons and groups in a course's row of facts: "86 lessons in 9 groups", or "104 lessons" when the course has
 * one group (a group's count says nothing then).
 */
export function courseLessonsFactOf(course: Pick<LearnCourseFieldsFragment, 'lessons' | 'groups'>): string {
  const groups = course.groups.length;
  const lessons = lessonsWords(course.lessons);
  return groups > 1 ? `${lessons} in ${countWords(groups)} groups` : lessons;
}

/** The words of a level. */
export const LEVEL_WORDS: Record<LearnLessonLevel, string> = { EASY: 'Easy', MEDIUM: 'Medium', HARD: 'Hard' };

/**
 * A learner's figure on a course card: "10 of 86 learned", or "All 86 learned", none with nothing learned (never "0 of
 * 86 learned"); and how many are marked as known.
 */
export function courseCardStandingOf(
  mine: Pick<LearnCourseMineCardFieldsFragment, 'learned' | 'known'>,
  lessons: number,
): { learned: CountPart | null; all: boolean; known: number | null } | null {
  if (mine.learned <= 0 && mine.known <= 0) return null;
  const all = lessons > 0 && mine.learned >= lessons;
  return {
    learned: all
      ? { count: lessons, words: ' learned' }
      : mine.learned > 0
        ? { count: mine.learned, words: ` of ${countWords(lessons)} learned` }
        : null,
    all,
    known: mine.known > 0 ? mine.known : null,
  };
}

/** The bar on a course card's bottom edge: mastered, practised, learned only, then marked as known; no empty part. */
export type CourseBarPart = { kind: 'mastered' | 'practised' | 'learned' | 'known'; share: number };

/** The bar's parts, each as a share of the course's lessons, in percent. */
export function courseBarOf(
  mine: Pick<LearnCourseMineCardFieldsFragment, 'learned' | 'practised' | 'mastered' | 'known'>,
  lessons: number,
): CourseBarPart[] {
  if (lessons <= 0) return [];
  const counts: [CourseBarPart['kind'], number][] = [
    ['mastered', mine.mastered],
    ['practised', mine.practised - mine.mastered],
    ['learned', mine.learned - mine.practised],
    ['known', mine.known],
  ];
  return counts
    .filter(([, count]) => count > 0)
    .map(([kind, count]) => ({ kind, share: Math.min(100, (count / lessons) * 100) }));
}

/**
 * The bar's label, in the numbers the course's page writes (practised counts the Mastered ones too), each only when
 * above zero: "10 of 86 lessons learned: 4 practised, 1 mastered", "12 of 104 lessons learned: 4 practised, 40 marked
 * as known", "40 of 104 lessons marked as known".
 */
export function courseBarLabelOf(
  mine: Pick<LearnCourseMineCardFieldsFragment, 'learned' | 'practised' | 'mastered' | 'known'>,
  lessons: number,
): string {
  const of = ` of ${countWords(lessons)} lessons`;
  if (mine.learned <= 0)
    return mine.known > 0 ? `${countWords(mine.known)}${of} marked as known` : lessonsWords(lessons);
  const more = [
    mine.practised > 0 ? `${countWords(mine.practised)} practised` : null,
    mine.mastered > 0 ? `${countWords(mine.mastered)} mastered` : null,
    mine.known > 0 ? `${countWords(mine.known)} marked as known` : null,
  ].filter((part) => part !== null);
  return `${countWords(mine.learned)}${of} learned${more.length ? `: ${more.join(', ')}` : ''}`;
}

/**
 * The courses a list shows: a course with no published lesson yet (every lesson a draft) is left out until one is
 * published, so no list says "0 lessons". Its own page still answers.
 */
export const listedCoursesOf = <T extends Pick<LearnCourseCard, 'lessons'>>(courses: readonly T[]): T[] =>
  courses.filter((course) => course.lessons > 0);

/**
 * A short list's cut: its first `max` items and how many more there are; with a single one past `max`, all of them, as a
 * link to that one takes the room of the item itself.
 */
export function shortListOf<T>(items: readonly T[], max: number): { shown: T[]; more: number } {
  return items.length > max + 1
    ? { shown: items.slice(0, max), more: items.length - max }
    : { shown: [...items], more: 0 };
}

/** A course page's foot names this many other courses; the rest are one link to All courses. */
export const FOOT_COURSES_NAMED = 5;

/**
 * The other courses a course page's foot names: those of the course's own kind first, then the rest in the given
 * order, five at most (six when that names them all), the course itself left out; and how many more.
 */
export function footCoursesOf<T extends Pick<LearnCourseCard, 'slug' | 'kind'>>(
  course: Pick<LearnCourseCard, 'slug' | 'kind'>,
  others: readonly T[],
): { shown: T[]; more: number } {
  const rest = others.filter((other) => other.slug !== course.slug);
  const ordered = [
    ...rest.filter((other) => other.kind === course.kind),
    ...rest.filter((other) => other.kind !== course.kind),
  ];
  return shortListOf(ordered, FOOT_COURSES_NAMED);
}
