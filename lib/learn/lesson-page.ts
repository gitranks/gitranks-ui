import type { LearnGroupLessonFieldsFragment } from './graphql/course.generated';
import type {
  LearnCodeSourceFieldsFragment,
  LearnLessonFieldsFragment,
  LearnLessonLinkFieldsFragment,
  LearnLessonMineFieldsFragment,
} from './graphql/lesson-page.generated';
import type { HighlightedCode } from '@/lib/course-kit/code-tokens';
import { answerStartOf, type LearnAnswerState } from '@/lib/course-kit/learn-answer';
import { codeOf, type LearnPicked, type LearnQuestion, verdictOf } from '@/lib/course-kit/learn-question';
import type { LearnDepth } from '@/types/generated/graphql';

/**
 * A lesson's page: the lesson as the API gives it, the person's side of it, its place in its group, and the rules the
 * page draws from them (the squares, the depth line, the insights, the main button's words, where the examples sit).
 * Pure, so the page, the specs and the catalogue read the same rules.
 */

/** A project course's project, as a lesson of it names it: its name, and its repository or its organisation. */
export type LearnLessonProject = { name: string; repo: string | null; org: string | null };

/**
 * A lesson's course: its slug and title, and its project when it is a project course (read with the course's groups,
 * so links lead to the project's address and a quote names the project).
 */
export type LearnLessonCourse = LearnLessonLinkFieldsFragment & { project?: LearnLessonProject | null };

/** A lesson as everyone reads it, its course with its project when it is a project course. */
export type LearnLesson = Omit<LearnLessonFieldsFragment, 'course'> & { course: LearnLessonCourse };

/**
 * The person's side of a lesson. `held` (left out where not read): learned in another setting (an interview plan) in a
 * course the person has not started, so not repeated until they start it. Outside that setting, the lesson is drawn as
 * new, so an answer on it starts the course.
 */
export type LearnLessonMine = LearnLessonMineFieldsFragment & { held?: boolean };

/**
 * The person's side of a lesson as the lesson's own page draws it, outside the setting it was learned in: a held
 * lesson is drawn as new (its question open, nothing picked), so an answer here starts its course as Learn's own
 * answer does. Any other side is drawn as it is.
 */
export function mineOutsideSettingOf(mine: LearnLessonMine): LearnLessonMine {
  if (!mine.held) return mine;
  return { ...mine, depth: 'NONE', learnedAt: null, dueAt: null, picked: null, tries: null };
}

/**
 * One example's codes as the server highlighted them, one entry a language; a quote of a project's code carries its
 * source, and the project's name when the course's could be read.
 */
export type HighlightedExample = {
  name: string;
  codes: readonly HighlightedCode[];
  source?: LearnCodeSourceFieldsFragment | null;
  project?: string | null;
};

/** A square of the strip: one for each lesson of the group, by its depth; the current one ringed until it is learned. */
export type LessonSquare = 'none' | 'current' | 'learned' | 'practised' | 'mastered' | 'paused';

/** Where the lesson stands in its group: its place (from 0), how many lessons, and, for a member, the squares. */
export type LessonPlace = {
  index: number;
  count: number;
  /** One for each lesson of the group; null for a visitor. */
  squares: LessonSquare[] | null;
  /** How many of the group's lessons are learned, at any depth; null for a visitor. */
  learned: number | null;
};

const DEPTH_ORDER: Record<LearnDepth, number> = { NONE: 0, LEARNED: 1, PRACTISED: 2, MASTERED: 3 };

/** The deeper of two depths: depth never goes down. */
export const deeperOf = (a: LearnDepth, b: LearnDepth): LearnDepth => (DEPTH_ORDER[a] >= DEPTH_ORDER[b] ? a : b);

/** How many of three dots a depth fills: 1 learned, 2 practised, 3 mastered. */
export const depthDotsOf = (depth: LearnDepth) => DEPTH_ORDER[depth];

const SQUARE_OF: Record<LearnDepth, LessonSquare> = {
  NONE: 'none',
  LEARNED: 'learned',
  PRACTISED: 'practised',
  MASTERED: 'mastered',
};

/**
 * The key of a lesson's player: another lesson, or a changed question, starts a new answer. Plain code, not in the
 * `'use client'` player: the lesson's server view keys the player with it too.
 */
export const lessonPlayerKeyOf = (lesson: Pick<LearnLesson, 'slug' | 'question'>) =>
  `${lesson.slug}:${lesson.question.id}`;

/**
 * The lesson's place in its group. For a member, each lesson's square by its depth (`depths`, by slug): a paused one
 * dashed, the current one ringed while it is not learned. `current` is this lesson's own depth, which wins over the
 * group's (it is the fresher). A lesson not in the group is placed first, so the page still draws.
 */
export function lessonPlaceOf(
  lessons: readonly LearnGroupLessonFieldsFragment[],
  slug: string,
  member: { depths: Readonly<Record<string, LearnDepth>>; current: LearnDepth } | null,
): LessonPlace {
  const count = Math.max(lessons.length, 1);
  const index = Math.max(
    0,
    lessons.findIndex((lesson) => lesson.slug === slug),
  );
  if (!member) return { index, count, squares: null, learned: null };
  const depthOf = (lesson: LearnGroupLessonFieldsFragment) =>
    lesson.slug === slug
      ? deeperOf(member.current, member.depths[slug] ?? 'NONE')
      : (member.depths[lesson.slug] ?? 'NONE');
  const listed = lessons.length ? lessons : [{ slug, title: '', level: 'EASY' as const, paused: false }];
  const squares = listed.map((lesson): LessonSquare => {
    const depth = depthOf(lesson);
    if (lesson.slug === slug) return depth === 'NONE' ? 'current' : SQUARE_OF[depth];
    if (lesson.paused) return 'paused';
    return SQUARE_OF[depth];
  });
  const learned = listed.filter((lesson) => depthOf(lesson) !== 'NONE').length;
  return { index, count, squares, learned };
}

/** Whether every lesson of the group that is not paused is learned: the group is finished. */
export const isGroupFinished = (place: LessonPlace) =>
  !!place.squares?.length && place.squares.every((square) => square !== 'none' && square !== 'current');

/** The last lesson of its group: its Next goes to another group. */
export const isLastOfGroup = (place: Pick<LessonPlace, 'index' | 'count'>) => place.index >= place.count - 1;

/** The first lesson of its group: its Previous goes to another group. */
export const isFirstOfGroup = (place: Pick<LessonPlace, 'index'>) => place.index <= 0;

/**
 * The main button once the answer is right: a visitor signs in to keep their answer; a signed-in person without the
 * Learn sign (`keep`) goes to Learn's onboarding; a member goes on, or finishes the group.
 */
export function mainLabelOf({
  member,
  keep = false,
  last,
  next,
}: {
  member: boolean;
  keep?: boolean;
  last: boolean;
  next: LearnLessonFieldsFragment['next'];
}): string {
  if (!member) return 'Sign in to keep your progress';
  if (keep) return 'Keep your progress';
  if (last || !next) return 'Finish this group';
  return `Next: ${next.title}`;
}

const DAY = 24 * 60 * 60 * 1000;

const DAY_PARTS = { year: 'numeric', month: 'numeric', day: 'numeric' } as const;

/** The calendar of a time zone; UTC's when the zone is one the runtime does not know (a stale or mistyped name). */
function calendarOf(timeZone?: string): Intl.DateTimeFormat {
  try {
    return new Intl.DateTimeFormat('en-US', { ...DAY_PARTS, timeZone });
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    return new Intl.DateTimeFormat('en-US', { ...DAY_PARTS, timeZone: 'UTC' });
  }
}

/** A date's day as it is in a time zone, counted in whole days since 1970: for calendar differences. */
function dayNumberOf(date: Date, timeZone?: string): number {
  const parts = calendarOf(timeZone).formatToParts(date);
  const part = (type: string) => Number(parts.find((entry) => entry.type === type)?.value);
  return Math.round(Date.UTC(part('year'), part('month') - 1, part('day')) / DAY);
}

/** When the lesson is asked again, in calendar days of the person's time zone: "Review tomorrow.", "Review in 3 days." */
export function reviewWordsOf(dueAt: LearnLessonMine['dueAt'], now: Date, timeZone?: string): string | null {
  const due = dueAt ? new Date(dueAt) : null;
  if (!due || Number.isNaN(due.getTime())) return null;
  const days = dayNumberOf(due, timeZone) - dayNumberOf(now, timeZone);
  if (days <= 0) return 'Review today.';
  if (days === 1) return 'Review tomorrow.';
  return `Review in ${days} days.`;
}

/** The line under the card once a lesson is learned: the depth in bold, then what comes next. */
export type DepthLine = { dots: number; lead: string; tail: string | null };

/**
 * The depth line: "Learned. Review in 3 days.", "Learned. Group finished." right after the answer that finished the
 * group (on whichever of its lessons that answer was), "Practised. Review in 10 days.", "Mastered. Nothing more to do.
 * This is the top level." Null before a lesson is learned.
 */
export function depthLineOf({
  depth,
  dueAt,
  now,
  timeZone,
  groupFinished = false,
}: {
  depth: LearnDepth;
  dueAt: LearnLessonMine['dueAt'];
  now: Date;
  timeZone?: string;
  groupFinished?: boolean;
}): DepthLine | null {
  switch (depth) {
    case 'NONE':
      return null;
    case 'MASTERED':
      return { dots: 3, lead: 'Mastered.', tail: 'Nothing more to do. This is the top level.' };
    case 'PRACTISED':
      return { dots: 2, lead: 'Practised.', tail: reviewWordsOf(dueAt, now, timeZone) };
    case 'LEARNED':
      return {
        dots: 1,
        lead: 'Learned.',
        tail: groupFinished ? 'Group finished.' : reviewWordsOf(dueAt, now, timeZone),
      };
  }
}

/** A row of "What to take with you": which insight, its title, and the line under the title while it is closed. */
export type InsightId = 'say' | 'fact' | 'deeper';
export type InsightRow = { id: InsightId; title: string; sub: string };

const NUMBER_WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];

/** How many sentences a text has: a sentence ends at `.`, `!` or `?` before a space or the end. */
export function sentenceCountOf(text: string): number {
  return text
    .trim()
    .split(/(?<=[.!?])\s+/)
    .filter((sentence) => /\w/.test(sentence)).length;
}

/** The rows the lesson has: the interview answer always, the fact and the prompt only when the lesson holds them. */
export function insightRowsOf(lesson: Pick<LearnLesson, 'say' | 'fact' | 'deeper'>): InsightRow[] {
  const rows: InsightRow[] = [];
  if (lesson.say.trim()) {
    const count = sentenceCountOf(lesson.say);
    rows.push({
      id: 'say',
      title: 'Say it in an interview',
      sub: `The answer in ${NUMBER_WORDS[count] ?? count} sentence${count === 1 ? '' : 's'}`,
    });
  }
  if (lesson.fact?.text.trim()) rows.push({ id: 'fact', title: 'Did you know?', sub: lesson.fact.title });
  if (lesson.deeper?.trim()) rows.push({ id: 'deeper', title: 'Go deeper', sub: 'A prompt for your own agent' });
  return rows;
}

/** A part of the body: Markdown, or an example or a visual placed by its name. */
export type BodyPart = { kind: 'text'; markdown: string } | { kind: 'example' | 'visual'; name: string };

const PLACE_LINE = /^\[\[\s*(example|visual)\s*:\s*([\w-]+)\s*\]\]$/;
/** A line that opens or closes fenced code: three or more backticks or tildes, indented three spaces at most. */
const FENCE_LINE = /^ {0,3}(`{3,}|~{3,})(.*)$/;

/**
 * The body cut where it places an example or a visual. A name the lesson does not have places nothing, and a name
 * placed twice shows once. A placement line inside fenced code is code, left as it is. With no example placed, the
 * main example follows the text; a lesson with none (a lesson about people and process)
 * shows only what it places.
 */
export function bodyPartsOf(
  body: string,
  { examples, visuals }: { examples: readonly string[]; visuals: readonly string[] },
): BodyPart[] {
  const parts: BodyPart[] = [];
  const placed = new Set<string>();
  let text: string[] = [];
  const flush = () => {
    const markdown = text.join('\n').trim();
    if (markdown) parts.push({ kind: 'text', markdown });
    text = [];
  };
  // The fence the line is in, as it opened: the closing fence has its character, at least as many times.
  let fence: string | null = null;
  for (const line of body.replace(/\r\n?/g, '\n').split('\n')) {
    const fenceLine = FENCE_LINE.exec(line);
    if (fence !== null) {
      if (fenceLine && fenceLine[1][0] === fence[0] && fenceLine[1].length >= fence.length && !fenceLine[2].trim()) {
        fence = null;
      }
      text.push(line);
      continue;
    }
    // A backtick fence's words after it hold no backtick: such a line is text, not a fence.
    if (fenceLine && !(fenceLine[1][0] === '`' && fenceLine[2].includes('`'))) {
      fence = fenceLine[1];
      text.push(line);
      continue;
    }
    const match = PLACE_LINE.exec(line.trim());
    if (!match) {
      text.push(line);
      continue;
    }
    flush();
    const kind = match[1] as 'example' | 'visual';
    const name = match[2];
    const known = kind === 'example' ? examples.includes(name) : visuals.includes(name);
    if (known && !placed.has(`${kind}:${name}`)) {
      placed.add(`${kind}:${name}`);
      parts.push({ kind, name });
    }
  }
  flush();
  if (![...placed].some((key) => key.startsWith('example:'))) {
    // Never another folder: it is a question's code, shown with its question.
    if (examples.includes('main')) parts.push({ kind: 'example', name: 'main' });
  }
  return parts;
}

/** The visuals the lesson holds, by name: only those of an object's shape. */
export function visualsOf(visuals: unknown): Record<string, unknown> {
  return visuals && typeof visuals === 'object' && !Array.isArray(visuals) ? (visuals as Record<string, unknown>) : {};
}

/**
 * A lesson opened again after it was learned: the answer done, with the right pick the person gave, graded in the
 * language it was given in (`storedLanguageOf`). Null when there is no stored pick, or it is not right for the question
 * as it is now (the question changed): then it is asked again.
 */
export function storedAnswerOf(
  question: LearnQuestion,
  mine: Pick<LearnLessonMine, 'depth' | 'picked' | 'tries' | 'language'> | null,
  language: string | null,
): LearnAnswerState | null {
  if (!mine || mine.depth === 'NONE' || mine.picked === null || mine.picked === undefined) return null;
  const picked = mine.picked as LearnPicked;
  const verdict = verdictOf(question, picked, storedLanguageOf(question, mine, language));
  if (!verdict?.right) return null;
  return {
    ...answerStartOf(question),
    phase: 'done',
    picked,
    tries: mine.tries ?? 1,
    shown: { right: true, why: verdict.why },
  };
}

/**
 * The language a stored answer is graded and drawn in: the one it was given in, when the question still has it; else
 * the page's language as the question has it.
 */
export function storedLanguageOf(
  question: LearnQuestion,
  mine: Pick<LearnLessonMine, 'language'> | null,
  language: string | null,
): string | null {
  const given = mine?.language;
  if (given && question.codes.some((code) => code.language === given)) return given;
  return codeOf(question, language)?.language ?? language;
}

/** Whether an answer is done and right. */
export const isRightAnswer = (state: LearnAnswerState) => state.phase === 'done' && !!state.shown?.right;

const CHECKED = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

/** "12 Nov 2026", for the footer's "last checked"; null for a date that does not read. */
export function checkedDateOf(at: string): string | null {
  const date = new Date(at);
  return Number.isNaN(date.getTime()) ? null : CHECKED.format(date);
}
