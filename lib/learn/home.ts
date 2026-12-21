import type { CourseSection, CourseSectionKind, LearnCourseCard } from './course';
import { COURSE_KIND_LABELS, countWords, lessonsWords, shortListOf } from './course';
import { reviewMinutesWords, toRepeatWords } from './course-boxes';
import { courseSectionsOf } from './courses-sections';
import type { LearnCourseMineCardFieldsFragment } from './graphql/course.generated';
import type { LearnLessonLinkFieldsFragment } from './graphql/lesson-page.generated';
import { addLearnDays, learnTodayIn, shortDayWords } from './my-progress';
import { learnCourseProjectOf } from './project-course';
import { type LearnSetupRead, SETUP_LEVELS } from './setup';
import { languageNameOf } from '@/lib/course-kit/learn-question';
import { countOrZero, nonBlankText, recordOrNull } from '@/lib/parse/unknown';
import type { LearnCourseKind } from '@/types/generated/graphql';

/*
 * Learn home: the rules of what it shows, from the person's `learnHome` answer. Every field is read
 * tolerantly: an answer without a newer field shows that part empty, never fails the page.
 */

/** Why a course is suggested to a new learner, as the API keys it. */
export type LearnSuggestedReason = 'main-language' | 'most-start' | 'other-language';

/** A course suggested to a new learner, and why (null for a reason this page does not know). */
export type LearnSuggestedCourse = { course: LearnCourseCard; reason: LearnSuggestedReason | null };

/** The person's Learn home as the API answers it. */
export type LearnHomeRead = {
  highlight: 'REVIEW' | 'NEXT_LESSON' | null;
  next: LearnLessonLinkFieldsFragment | null;
  /** With no next lesson: the course to pick next, its slug and its name. */
  nextCourse: LearnLessonLinkFieldsFragment | null;
  due: number;
  repeatedToday: number;
  learnedToday: number;
  nextReviewAt: string | null;
  nextReviewLessons: number;
  courses: LearnCourseMineCardFieldsFragment[];
  learned: number;
  practised: number;
  mastered: number;
  otherCourses: LearnCourseCard[];
  suggested: LearnSuggestedCourse[];
};

const KINDS: readonly LearnCourseKind[] = ['TOPIC', 'LANGUAGE', 'REPOSITORY', 'ORG'];
const REASONS: readonly LearnSuggestedReason[] = ['main-language', 'most-start', 'other-language'];

const arrayOf = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

/** A lesson's or a course's link: its slug and its title; null when either is missing. */
export function linkOf(value: unknown): LearnLessonLinkFieldsFragment | null {
  const raw = recordOrNull(value);
  const slug = nonBlankText(raw?.slug);
  const title = nonBlankText(raw?.title);
  return slug && title ? { slug, title } : null;
}

/** A course's card; null for one without a slug, a name or a kind this page draws, or a project course with no project. */
export function courseCardOf(value: unknown): LearnCourseCard | null {
  const raw = recordOrNull(value);
  const slug = nonBlankText(raw?.slug);
  const name = nonBlankText(raw?.name);
  const kind = raw?.kind as LearnCourseKind;
  if (!slug || !name || !KINDS.includes(kind)) return null;
  const project = learnCourseProjectOf(raw?.project);
  if ((kind === 'REPOSITORY' || kind === 'ORG') && !project) return null;
  const numbers = recordOrNull(raw?.numbers);
  const numberOf = (field: unknown) => (typeof field === 'number' && Number.isFinite(field) ? field : null);
  return {
    slug,
    name,
    kind,
    covers: nonBlankText(raw?.covers) ?? '',
    languages: arrayOf(raw?.languages).filter((language): language is string => typeof language === 'string'),
    lessons: countOrZero(raw?.lessons),
    numbers: { learners: numberOf(numbers?.learners), goodShare: numberOf(numbers?.goodShare) },
    ...(project ? { project } : {}),
  };
}

function mineCardOf(value: unknown): LearnCourseMineCardFieldsFragment | null {
  const raw = recordOrNull(value);
  const course = courseCardOf(raw?.course);
  if (!raw || !course) return null;
  return {
    course,
    learned: countOrZero(raw.learned),
    practised: countOrZero(raw.practised),
    mastered: countOrZero(raw.mastered),
    known: countOrZero(raw.known),
    due: countOrZero(raw.due),
    next: linkOf(raw.next),
    finishedAt: nonBlankText(raw.finishedAt),
  };
}

function suggestedOf(value: unknown): LearnSuggestedCourse | null {
  const raw = recordOrNull(value);
  const course = courseCardOf(raw?.course);
  if (!course) return null;
  const reason = raw?.reason as LearnSuggestedReason;
  return { course, reason: REASONS.includes(reason) ? reason : null };
}

const listOf = <T>(value: unknown, read: (item: unknown) => T | null): T[] =>
  arrayOf(value)
    .map(read)
    .filter((item): item is T => item !== null);

/** The API's answer as the page reads it; null when there is none (Learn not open to the person, or no answer). */
export function learnHomeReadOf(value: unknown): LearnHomeRead | null {
  const raw = recordOrNull(value);
  if (!raw) return null;
  const highlight = raw.highlight === 'REVIEW' || raw.highlight === 'NEXT_LESSON' ? raw.highlight : null;
  return {
    highlight,
    next: linkOf(raw.next),
    nextCourse: linkOf(raw.nextCourse),
    due: countOrZero(raw.due),
    repeatedToday: countOrZero(raw.repeatedToday),
    learnedToday: countOrZero(raw.learnedToday),
    nextReviewAt: nonBlankText(raw.nextReviewAt),
    nextReviewLessons: countOrZero(raw.nextReviewLessons),
    courses: listOf(raw.courses, mineCardOf),
    learned: countOrZero(raw.learned),
    practised: countOrZero(raw.practised),
    mastered: countOrZero(raw.mastered),
    otherCourses: listOf(raw.otherCourses, courseCardOf),
    suggested: listOf(raw.suggested, suggestedOf).slice(0, 3),
  };
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* Who gets which page at /learn                                                                                      */
/* ------------------------------------------------------------------------------------------------------------------ */

/**
 * What `/learn` shows a signed-in person: Learn home with the Learn sign (Learn's onboarding saved), the landing without
 * it. When the sign cannot be read (null), the rule from before the sign: Learn home for someone who saved a setup or
 * learned a lesson, the landing for someone who did neither. Then neither a setup nor a home (an API that answers
 * neither for this person) is the landing; otherwise a setup that could not be read counts as set up, and a home that
 * could not be read shows Learn home's error: one failed read never sends a learner to the landing.
 */
export function learnPageOf({
  sign,
  setup,
  home,
}: {
  sign: boolean | null;
  setup: Pick<LearnSetupRead, 'state'> | null;
  home: Pick<LearnHomeRead, 'learned' | 'courses' | 'suggested'> | null;
}): 'home' | 'landing' {
  if (sign !== null) return sign ? 'home' : 'landing';
  if (!setup && !home) return 'landing';
  if (!setup || setup.state === 'SAVED') return 'home';
  return home && learnedNothingOf(home) ? 'landing' : 'home';
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* The two boxes                                                                                                      */
/* ------------------------------------------------------------------------------------------------------------------ */

/** The first box: the next lesson, the next course, a first pick, or nothing left to start. */
export type HomeLessonBox =
  | { kind: 'next'; lesson: LearnLessonLinkFieldsFragment; course: string | null }
  | { kind: 'next-course'; course: LearnLessonLinkFieldsFragment; finished: string | null; lessons: number | null }
  | { kind: 'pick' }
  | { kind: 'all-done' };

/** The second box: lessons to repeat, or why there are none. */
export type HomeReviewBox =
  | { kind: 'due'; due: number; courses: number }
  | { kind: 'done-today'; repeated: number; next: string | null }
  | { kind: 'first'; days: number | null }
  | { kind: 'none-learned' }
  | { kind: 'nothing'; next: string | null };

/** The two boxes and which one is lit (it takes Enter): the review when lessons are due, else the next lesson. */
export type HomeBoxes = { lesson: HomeLessonBox; review: HomeReviewBox; highlight: 'lesson' | 'review' | null };

/** The course most recently finished, by its day. */
function lastFinishedOf(courses: readonly LearnCourseMineCardFieldsFragment[]): string | null {
  const finished = courses
    .filter((mine) => mine.finishedAt)
    .sort((a, b) => (b.finishedAt ?? '').localeCompare(a.finishedAt ?? ''));
  return finished[0]?.course.name ?? null;
}

/** The first box, from what the person has started. */
export function lessonBoxOf(home: LearnHomeRead): HomeLessonBox {
  if (home.next) {
    const slug = home.next.slug;
    const course = home.courses.find((mine) => mine.next?.slug === slug)?.course.name ?? null;
    return { kind: 'next', lesson: home.next, course };
  }
  if (!home.courses.length) return { kind: 'pick' };
  if (home.nextCourse) {
    const slug = home.nextCourse.slug;
    const card = home.otherCourses.find((course) => course.slug === slug);
    return {
      kind: 'next-course',
      course: home.nextCourse,
      finished: lastFinishedOf(home.courses),
      lessons: card ? card.lessons : null,
    };
  }
  const everyFinished = home.courses.every((mine) => mine.finishedAt);
  return everyFinished && !home.otherCourses.length ? { kind: 'all-done' } : { kind: 'pick' };
}

/** Whole days from today to a moment, in the zone the person's days are counted in; null for no moment. */
export function daysUntil(at: string | null, now: Date, timeZone: string | null): number | null {
  const when = at ? new Date(at) : null;
  if (!when || Number.isNaN(when.getTime())) return null;
  const today = learnTodayIn(now, timeZone);
  const day = learnTodayIn(when, timeZone);
  let days = 0;
  if (day <= today) return 0;
  // A review is at most a few months away: counted a day at a time, with a stop.
  for (let each = today; each < day && days < 400; each = addLearnDays(each, 1)) days += 1;
  return days;
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** "today", "tomorrow", "on Monday" within a week, else "on 2 Dec". */
export function dayWordsOf(at: string, now: Date, timeZone: string | null): string | null {
  const days = daysUntil(at, now, timeZone);
  if (days === null) return null;
  if (days === 0) return 'today';
  if (days === 1) return 'tomorrow';
  const today = learnTodayIn(now, timeZone);
  const day = addLearnDays(today, days);
  if (days < 7) return `on ${WEEKDAYS[new Date(`${day}T00:00:00Z`).getUTCDay()]}`;
  return `on ${shortDayWords(day, today)}`;
}

/** "Next: 3 lessons on Monday."; null when nothing is planned. */
export function nextReviewWordsOf(
  home: Pick<LearnHomeRead, 'nextReviewAt' | 'nextReviewLessons'>,
  now: Date,
  timeZone: string | null,
): string | null {
  if (!home.nextReviewAt || home.nextReviewLessons <= 0) return null;
  const when = dayWordsOf(home.nextReviewAt, now, timeZone);
  if (!when) return null;
  const lessons = `${countWords(home.nextReviewLessons)} ${home.nextReviewLessons === 1 ? 'lesson' : 'lessons'}`;
  return `Next: ${lessons} ${when}.`;
}

/** The second box: lessons due, done for today, the first review ahead, nothing learned yet, or nothing today. */
export function reviewBoxOf(home: LearnHomeRead, now: Date, timeZone: string | null): HomeReviewBox {
  if (home.due > 0) {
    return { kind: 'due', due: home.due, courses: home.courses.filter((mine) => mine.due > 0).length };
  }
  const next = nextReviewWordsOf(home, now, timeZone);
  if (home.repeatedToday > 0) return { kind: 'done-today', repeated: home.repeatedToday, next };
  if (home.learned <= 0) return { kind: 'none-learned' };
  // No review planned at all: the lessons learned are held by an interview plan in a course not started (held lessons
  // are not repeated), or paused. No first review is coming, so none is promised.
  if (!home.nextReviewAt) return { kind: 'nothing', next: null };
  // Nothing has come back yet: every lesson is still at its first depth.
  if (home.practised <= 0 && home.mastered <= 0) {
    return { kind: 'first', days: daysUntil(home.nextReviewAt, now, timeZone) };
  }
  return { kind: 'nothing', next };
}

/** The two boxes; the API's highlight when it names one that has something to press, else the same rule here. */
export function homeBoxesOf(home: LearnHomeRead, now: Date, timeZone: string | null): HomeBoxes {
  const lesson = lessonBoxOf(home);
  const review = reviewBoxOf(home, now, timeZone);
  const reviewActs = review.kind === 'due';
  const lessonActs = lesson.kind === 'next';
  let highlight: HomeBoxes['highlight'] = reviewActs ? 'review' : lessonActs ? 'lesson' : null;
  if (home.highlight === 'REVIEW' && reviewActs) highlight = 'review';
  else if (home.highlight === 'NEXT_LESSON' && lessonActs) highlight = 'lesson';
  return { lesson, review, highlight };
}

/** The review box's line under its title, when lessons are due: how long, from how many courses. */
export function dueLineOf(box: Extract<HomeReviewBox, { kind: 'due' }>): string {
  const minutes = reviewMinutesWords(box.due).replace(/\.$/, '');
  const from = box.courses > 1 ? `, from ${countWords(box.courses)} courses` : '';
  return `${minutes}${from}. Getting one right again moves it from Learned to Practised.`;
}

/** "6 lessons to repeat". */
export const dueTitleOf = (due: number) => toRepeatWords(due);

/** "Your first review is in 3 days", "…is tomorrow", "…is today"; without a day when none is planned. */
export function firstReviewTitleOf(days: number | null): string {
  if (days === null) return 'Your first review comes soon';
  if (days === 0) return 'Your first review is today';
  if (days === 1) return 'Your first review is tomorrow';
  return `Your first review is in ${countWords(days)} days`;
}

/** "You finished X. Y is a good next step: 64 lessons." */
export function nextCourseLineOf(box: Extract<HomeLessonBox, { kind: 'next-course' }>): string {
  const finished = box.finished ? `You finished ${box.finished}. ` : '';
  const lessons = box.lessons ? `: ${lessonsWords(box.lessons)}` : '';
  return `${finished}${box.course.title} is a good next step${lessons}.`;
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* Your courses, other courses, a first course                                                                        */
/* ------------------------------------------------------------------------------------------------------------------ */

/** "13 lessons learned · 4 practised · 1 mastered", each part only when it is more than none; null with none learned. */
export function totalsLineOf(home: Pick<LearnHomeRead, 'learned' | 'practised' | 'mastered'>): string | null {
  if (home.learned <= 0) return null;
  return [
    `${countWords(home.learned)} ${home.learned === 1 ? 'lesson' : 'lessons'} learned`,
    home.practised > 0 ? `${countWords(home.practised)} practised` : null,
    home.mastered > 0 ? `${countWords(home.mastered)} mastered` : null,
  ]
    .filter((part) => part !== null)
    .join(' · ');
}

/** Learn home shows this many courses in each column of Other courses; the rest are one link to All courses. */
export const HOME_COURSES_PER_KIND = 5;

/** A column of Other courses: its first courses, and how many more are left out. */
type HomeCourseSection = CourseSection & { more: number };

/**
 * Other courses: only courses not started, by kind, the first five of each (six when that shows them all); a kind with
 * none is left out.
 */
export const otherSectionsOf = (home: Pick<LearnHomeRead, 'otherCourses'>): HomeCourseSection[] =>
  courseSectionsOf(home.otherCourses).map((section) => {
    const { shown, more } = shortListOf(section.courses, HOME_COURSES_PER_KIND);
    return { ...section, courses: shown, more };
  });

/** What a column's left-out courses are called: "19 more topics", "1 more language". */
const MORE_COURSES_WORDS: Record<CourseSectionKind, [one: string, many: string]> = {
  TOPIC: ['topic', 'topics'],
  LANGUAGE: ['language', 'languages'],
  PROJECT: ['project', 'projects'],
  INTERVIEWS: ['interview course', 'interview courses'],
};

/** "19 more topics", under a column of Other courses. */
export function moreCoursesWordsOf(section: Pick<HomeCourseSection, 'kind' | 'more'>): string {
  const [one, many] = MORE_COURSES_WORDS[section.kind];
  return `${countWords(section.more)} more ${section.more === 1 ? one : many}`;
}

/**
 * Nothing learned, a lesson learned inside an interview plan aside: the API counts those in `learned`, and suggests
 * first courses only to a person with no course started and nothing learned outside a plan. For a person with no plan
 * this is `learned` alone.
 */
export const learnedNothingOf = (home: Pick<LearnHomeRead, 'courses' | 'learned' | 'suggested'>) =>
  home.learned <= 0 || (!home.courses.length && home.suggested.length > 0);

/** A new learner: no course started and nothing learned; the page asks them to pick a first course. */
export const isNewLearner = (home: Pick<LearnHomeRead, 'courses' | 'learned' | 'suggested'>) =>
  !home.courses.length && learnedNothingOf(home);

/** The words over a suggested course. */
export const SUGGESTED_REASON_WORDS: Record<LearnSuggestedReason, string> = {
  'main-language': 'Your main language',
  'most-start': 'Where most people start',
  'other-language': 'Another language you use',
};

/** A suggested course's kind pill. */
export const kindLabelOf = (course: Pick<LearnCourseCard, 'kind'>) => COURSE_KIND_LABELS[course.kind];

/** "Go and Python", "Go, Python and Rust". */
function listWords(items: readonly string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

/** "Suggested for Go and Python, experienced developer"; null when the setup names no language. */
export function suggestedForOf(
  setup: Pick<LearnSetupRead, 'mainLanguage' | 'otherLanguages' | 'level'> | null,
): string | null {
  if (!setup?.mainLanguage) return null;
  const languages = [setup.mainLanguage, ...setup.otherLanguages.filter((language) => language !== setup.mainLanguage)];
  const level = SETUP_LEVELS.find((each) => each.level === setup.level)?.label.toLowerCase();
  return `Suggested for ${listWords(languages.slice(0, 3).map(languageNameOf))}${level ? `, ${level}` : ''}`;
}
