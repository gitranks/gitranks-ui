import { countWords } from './course';
import { courseFinishedOf, groupStandingOf, mineBySlugOf } from './course-squares';
import type { LearnCourseFieldsFragment, LearnGroupLessonFieldsFragment } from './graphql/course.generated';
import type { LearnCourseMineFieldsFragment, LearnLessonLinkFieldsFragment } from './graphql/lesson-page.generated';

/* ------------------------------------------------------------------------------------------------------------------ */
/* The three boxes                                                                                                    */
/* ------------------------------------------------------------------------------------------------------------------ */

/** The first box: where to start or go on, the course finished, or why nothing new is left. */
export type CourseFirstBox =
  | { kind: 'start'; lesson: LearnLessonLinkFieldsFragment; group: string }
  | { kind: 'next'; lesson: LearnLessonLinkFieldsFragment; group: string; why: string; finishedGroup: string | null }
  | {
      kind: 'finished';
      learned: number;
      lessons: number;
      pausedLeft: number;
      rated: LearnCourseMineFieldsFragment['feedbackGood'];
    }
  /** Every lesson left is marked as known: the first of them, to learn it by answering. */
  | { kind: 'known-left'; lesson: LearnLessonLinkFieldsFragment; group: string; known: number }
  /** Every lesson left is paused: they come back once corrected. */
  | { kind: 'paused-left'; paused: number };

/** The middle box: the check in its states, the review, or what the learner marked as known. */
export type CourseMiddleBox =
  | { kind: 'check-sign-in' }
  | { kind: 'check' }
  | { kind: 'check-unfinished'; left: number }
  | { kind: 'check-ended' }
  | { kind: 'known'; known: number }
  | { kind: 'due'; due: number }
  | { kind: 'review-none' }
  | { kind: 'grows' }
  /** A company's own course: its interview plans, where other courses have the check (`course-interviews.ts`). */
  | { kind: 'plans'; company: string; plans: number; href: string };

/**
 * The last box: how a lesson grows, signing in, where to go after the course, or the open issues of the learner's list
 * for lessons of the course, which take its place while there are some.
 */
export type CourseLastBox =
  | { kind: 'grows' }
  | { kind: 'sign-in' }
  | {
      kind: 'further';
      next: LearnCourseFieldsFragment['next'];
      /** The open issues of the learner's list for lessons of the course: "Fix a real issue" among the ways on. */
      issues?: number;
    }
  | { kind: 'issues'; count: number };

/**
 * Who is looking at a course with no side of theirs: a visitor (no session), a person with a session whose side is on
 * its way (`pending`), or whose side did not come (`session`: a failed read, or Learn not open to them yet).
 */
export type CoursePerson = 'visitor' | 'pending' | 'session';

/** The three boxes, and which one is highlighted (it takes Enter). */
export type CourseBoxes = {
  first: CourseFirstBox;
  middle: CourseMiddleBox;
  last: CourseLastBox;
  highlight: 'first' | 'middle' | 'last' | null;
};

/** Where a lesson sits: its group and its place in it. */
function placeOf(course: Pick<LearnCourseFieldsFragment, 'groups'>, slug: string) {
  for (const [groupIndex, group] of course.groups.entries()) {
    const index = group.lessons.findIndex((lesson) => lesson.slug === slug);
    if (index >= 0) return { group, groupIndex, index };
  }
  return null;
}

/** The first lesson, in course order, that passes a test, with its group's name. */
function firstLessonWhere(
  course: Pick<LearnCourseFieldsFragment, 'groups'>,
  test: (lesson: LearnGroupLessonFieldsFragment) => boolean,
) {
  for (const group of course.groups) {
    const lesson = group.lessons.find(test);
    if (lesson) return { lesson: { slug: lesson.slug, title: lesson.title }, group: group.name };
  }
  return null;
}

/** The first lesson of the course that is not paused. */
const firstLessonOf = (course: Pick<LearnCourseFieldsFragment, 'groups'>) =>
  firstLessonWhere(course, (lesson) => !lesson.paused);

/**
 * Why the next lesson is next, in a few words after its group: the first the learner does not know yet, the first of
 * the course, the first of the next group (and the group just finished), or the next in its group. Paused lessons do
 * not count: the first lesson a learner can take is the first.
 */
function nextWhyOf(
  course: Pick<LearnCourseFieldsFragment, 'groups'>,
  mine: LearnCourseMineFieldsFragment,
  slug: string,
) {
  const place = placeOf(course, slug);
  if (!place) return { why: 'the next lesson of this course.', finishedGroup: null };
  const own = mineBySlugOf(mine);
  if (mine.learned <= 0 && mine.known > 0) return { why: 'the first lesson you do not know yet.', finishedGroup: null };
  if (firstLessonOf(course)?.lesson.slug === slug)
    return { why: 'the first lesson of this course.', finishedGroup: null };
  if (place.group.lessons.find((lesson) => !lesson.paused)?.slug === slug) {
    const before = course.groups
      .slice(0, place.groupIndex)
      .reverse()
      .find((group) => group.lessons.some((lesson) => !lesson.paused));
    const finished = before && groupStandingOf(before, own).done ? before.name : null;
    return { why: 'the first lesson of the next group.', finishedGroup: finished };
  }
  return { why: 'the next lesson in its group.', finishedGroup: null };
}

/**
 * The first box of a learner with no next lesson: the course finished (`courseFinishedOf`), or else every lesson left
 * is marked as known (the first of them is offered, to learn it by answering), or paused.
 */
function nothingNextOf(
  course: Pick<LearnCourseFieldsFragment, 'groups' | 'lessons'>,
  mine: LearnCourseMineFieldsFragment,
): CourseFirstBox {
  const own = mineBySlugOf(mine);
  const unlearned = (lesson: LearnGroupLessonFieldsFragment) => (own.get(lesson.slug)?.depth ?? 'NONE') === 'NONE';
  const lessons = course.groups.flatMap((group) => group.lessons);
  const pausedLeft = lessons.filter((lesson) => lesson.paused && unlearned(lesson)).length;
  const known = firstLessonWhere(
    course,
    (lesson) => !lesson.paused && unlearned(lesson) && !!own.get(lesson.slug)?.known,
  );
  if (courseFinishedOf(course, mine))
    return { kind: 'finished', learned: mine.learned, lessons: course.lessons, pausedLeft, rated: mine.feedbackGood };
  if (known) return { kind: 'known-left', ...known, known: mine.known };
  return { kind: 'paused-left', paused: pausedLeft };
}

/**
 * The three boxes of a course's page. A visitor: the first lesson, the check behind signing in, and signing
 * in highlighted. A person with a session and no side: the same without signing in, nothing lit while the side is on
 * its way. A learner: the next lesson, or the course finished, or why nothing new is left; the middle box is
 * the review while lessons are due, else the check in its state, else what they marked; the last box says how a
 * lesson grows, or, the course finished, where to go next. `checkFirst`: the check takes the highlight and Enter (a
 * course not started, for an experienced developer). A box with nothing to press never takes the highlight: a finished
 * course lights the review while lessons are due, and no box otherwise.
 */
export function courseBoxesOf(
  course: Pick<LearnCourseFieldsFragment, 'groups' | 'lessons' | 'checkOffered' | 'next'>,
  mine: LearnCourseMineFieldsFragment | null,
  {
    checkFirst = false,
    person = 'visitor',
    openIssues = null,
  }: {
    checkFirst?: boolean;
    person?: CoursePerson;
    /** The open issues of the learner's list for lessons of the course; none leaves the box as it was. */
    openIssues?: number | null;
  } = {},
): CourseBoxes {
  const first = firstLessonOf(course);
  const start: CourseFirstBox = first ? { kind: 'start', ...first } : { kind: 'paused-left', paused: course.lessons };
  if (!mine && person === 'visitor') {
    return {
      first: start,
      middle: course.checkOffered ? { kind: 'check-sign-in' } : { kind: 'grows' },
      last: { kind: 'sign-in' },
      highlight: 'last',
    };
  }
  if (!mine) {
    // A session with no side yet, or none to come: never asked to sign in again. Nothing is lit while the side is on
    // its way, so nothing flashes; with none to come, the first lesson takes Enter.
    const middle: CourseMiddleBox = course.checkOffered ? { kind: 'check' } : { kind: 'grows' };
    return {
      first: start,
      middle,
      last: middle.kind === 'check' ? { kind: 'grows' } : { kind: 'further', next: course.next },
      highlight: person === 'session' && start.kind === 'start' ? 'first' : null,
    };
  }

  let firstBox: CourseFirstBox;
  if (mine.next) {
    const place = placeOf(course, mine.next.slug);
    firstBox = {
      kind: 'next',
      lesson: mine.next,
      group: place?.group.name ?? '',
      ...nextWhyOf(course, mine, mine.next.slug),
    };
  } else firstBox = nothingNextOf(course, mine);

  let middle: CourseMiddleBox;
  if (mine.due > 0) middle = { kind: 'due', due: mine.due };
  else if (mine.check.state === 'UNFINISHED' && course.checkOffered && checkAnsweredOf(course, mine)) {
    middle = { kind: 'check-unfinished', left: mine.check.left };
  } else if (mine.check.state === 'ENDED' && course.checkOffered) middle = { kind: 'check-ended' };
  // A course touched only through an interview plan is not started: its lessons are not repeated, and it is offered
  // as a course not started.
  else if (mine.learned > 0 && mine.started) middle = { kind: 'review-none' };
  else if (mine.known > 0) middle = { kind: 'known', known: mine.known };
  else if (course.checkOffered) middle = { kind: 'check' };
  else middle = { kind: 'review-none' };

  const issues = typeof openIssues === 'number' && openIssues > 0 ? Math.floor(openIssues) : 0;
  // The open issues take the place of how a lesson grows; a finished course keeps where to go next, which names them.
  const last: CourseLastBox =
    firstBox.kind === 'finished'
      ? { kind: 'further', next: course.next, ...(issues ? { issues } : {}) }
      : issues
        ? { kind: 'issues', count: issues }
        : { kind: 'grows' };
  // A check only opened leads as a run does: the person was sent to it (an experienced developer's setup), and the
  // route reads `checkFirst` only for a course with no run at all.
  const checkOpened = middle.kind === 'check' && mine.check.state === 'UNFINISHED';
  const checkLeads =
    (middle.kind === 'check' && (checkFirst || checkOpened)) ||
    middle.kind === 'check-unfinished' ||
    middle.kind === 'check-ended';
  const middleActs = middle.kind !== 'review-none';
  const highlight = checkLeads
    ? 'middle'
    : firstBox.kind === 'finished'
      ? middle.kind === 'due'
        ? 'middle'
        : null
      : firstBox.kind !== 'paused-left'
        ? 'first'
        : middleActs
          ? 'middle'
          : null;
  return { first: firstBox, middle, last, highlight };
}

/** The level of an experienced developer: the highest of the three a learner sets up. */
export const EXPERIENCED_LEVEL = 3;

/**
 * Whether the learner may have answered a question of their unfinished check. The check asks one question for each
 * group, and its questions left count only the groups still in the course: exactly as many left as the course has
 * groups means none is answered yet, only opened, and the page offers the check as if no run existed. Any other count
 * (fewer, or more when the course read is older than the run) keeps "Finish the check", so no answer is ever hidden.
 */
export const checkAnsweredOf = (
  course: Pick<LearnCourseFieldsFragment, 'groups'>,
  mine: Pick<LearnCourseMineFieldsFragment, 'check'>,
) => mine.check.state === 'UNFINISHED' && mine.check.left !== course.groups.length;

/** A course not started: not the person's own, as the API says (`started`). */
export const courseNotStartedOf = (mine: Pick<LearnCourseMineFieldsFragment, 'started'>) => !mine.started;

/**
 * Whether the check leads a course's page (`courseBoxesOf`'s `checkFirst`): a course not started, for a learner whose
 * level, set up or guessed, is an experienced developer's. Everyone else starts at the first lesson.
 */
export const checkFirstOf = (mine: Pick<LearnCourseMineFieldsFragment, 'started'>, level: number | null) =>
  courseNotStartedOf(mine) && level === EXPERIENCED_LEVEL;

/** "4 lessons to repeat". */
export const toRepeatWords = (due: number) => `${countWords(due)} ${due === 1 ? 'lesson' : 'lessons'} to repeat`;

/** About how long a review of so many lessons takes: three quarters of a minute each, one minute at least. */
export function reviewMinutesWords(due: number): string {
  const minutes = Math.max(1, Math.round(due * 0.75));
  return `About ${minutes === 1 ? 'a minute' : `${countWords(minutes)} minutes`}.`;
}
