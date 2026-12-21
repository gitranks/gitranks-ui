import type { CountPart, CourseSection, LearnCourseCard } from './course';
import type { CourseSquare } from './course-squares';
import type { CourseCompanyUse } from './courses-interviews.types';
import { courseSectionsOf } from './courses-sections';
import type {
  LearnCourseGroupFieldsFragment,
  LearnCourseProjectFieldsFragment,
  LearnGroupLessonFieldsFragment,
  LearnLessonListItemFieldsFragment,
} from './graphql/course.generated';
import { languageNameOf } from '@/lib/course-kit/learn-question';
import { escapeRegExp } from '@/lib/text/words';
import type { LearnCourseKind } from '@/types/generated/graphql';

/** The words a search finds a kind of course by. */
const KIND_WORDS: Record<LearnCourseKind, string> = {
  TOPIC: 'topic',
  LANGUAGE: 'language',
  REPOSITORY: 'repository project',
  ORG: 'org organisation project',
  COMPANY: 'company course',
};

/* ------------------------------------------------------------------------------------------------------------------ */
/* Filters and the search of a course                                                                                 */
/* ------------------------------------------------------------------------------------------------------------------ */

/** The filter chips of a course's page. */
export type CourseFilter = 'all' | 'to-learn' | 'due';

/** Whether a lesson's square passes a filter. To learn: not learned and not marked as known. */
export function passesFilter(square: CourseSquare, filter: CourseFilter): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'to-learn':
      return square.kind === 'none' || square.kind === 'next';
    case 'due':
      return square.due;
  }
}

/** How many lessons each filter keeps, among the lessons a search found. */
export function filterCountsOf(
  lessons: readonly LearnGroupLessonFieldsFragment[],
  squareOf: (lesson: LearnGroupLessonFieldsFragment) => CourseSquare,
): Record<CourseFilter, number> {
  const counts: Record<CourseFilter, number> = { all: 0, 'to-learn': 0, due: 0 };
  for (const lesson of lessons) {
    const square = squareOf(lesson);
    for (const filter of ['all', 'to-learn', 'due'] as const) if (passesFilter(square, filter)) counts[filter] += 1;
  }
  return counts;
}

/** What a key does on a course's page and on all courses: "/" finds, Esc clears, Enter takes the lit box, R reviews. */
export type CoursePageKey = 'find' | 'clear' | 'enter' | 'review';

/**
 * A key's action by where it was pressed: nothing while typing in a field (the field takes its own Esc); Enter only
 * on the page itself, since on a button or a link it is that control's own press.
 */
export function coursePageKeyOf(key: string, where: 'field' | 'control' | 'page'): CoursePageKey | null {
  if (where === 'field') return null;
  if (key === '/') return 'find';
  if (key === 'Escape') return 'clear';
  if (key === 'Enter') return where === 'page' ? 'enter' : null;
  if (key === 'r' || key === 'R') return 'review';
  return null;
}

/** The typed words of a search, trimmed and with single spaces; empty for nothing typed. */
export const searchQueryOf = (raw: string | null | undefined) => (raw ?? '').replace(/\s+/g, ' ').trim().slice(0, 80);

const MARK = /\p{M}/u;

/**
 * A text with its accents dropped, whatever its Unicode form, and where each letter left came from: "Résumé" and
 * "Résumé" both fold to "Resume". `from[i]` is the index in the text of the folded letter `i`.
 */
export function foldedOf(text: string): { folded: string; from: number[] } {
  let folded = '';
  const from: number[] = [];
  let index = 0;
  for (const char of text) {
    for (const part of char.normalize('NFD')) {
      if (MARK.test(part)) continue;
      folded += part;
      for (let unit = 0; unit < part.length; unit += 1) from.push(index);
    }
    index += char.length;
  }
  return { folded, from };
}

/**
 * Where the typed letters start a word of the text: case and accents do not matter ("resume" finds "Résumé"), and
 * "go" finds Go and goroutines but not "Algorithms". The match is given in the text's own indexes, its accents
 * inside it. Null when the letters start no word.
 */
export function wordStartMatchOf(text: string, query: string): { start: number; end: number } | null {
  const q = foldedOf(searchQueryOf(query)).folded;
  if (!q) return null;
  const { folded, from } = foldedOf(text);
  const match = new RegExp(`(^|[^\\p{L}\\p{N}])(${escapeRegExp(q)})`, 'iu').exec(folded);
  if (!match) return null;
  const at = match.index + match[1].length;
  const last = at + match[2].length - 1;
  const start = from[at];
  // The end takes the whole last letter, and the accents after it.
  let end = from[last] + 1;
  while (end < text.length && (text.charCodeAt(end) & 0xfc00) === 0xdc00) end += 1;
  while (end < text.length && MARK.test(text[end])) end += 1;
  return { start, end };
}

/** A text cut where a search matched, so the match can be marked. */
export type MarkedText = { before: string; mark: string; after: string } | { text: string };

/** A text with its first match marked, or as it is. */
export function markedTextOf(text: string, query: string): MarkedText {
  const match = wordStartMatchOf(text, query);
  return match
    ? { before: text.slice(0, match.start), mark: text.slice(match.start, match.end), after: text.slice(match.end) }
    : { text };
}

/** A group as a course's search shows it: matched by its name (every lesson shows) or by some lessons' titles. */
export type CourseSearchGroup = {
  group: LearnCourseGroupFieldsFragment;
  byName: boolean;
  lessons: LearnGroupLessonFieldsFragment[];
};

/**
 * A course's search: the groups whose name matches, whole (a paused lesson keeps its place there), then each group's
 * lessons whose title matches, paused ones never; in order.
 */
export function courseSearchOf(groups: readonly LearnCourseGroupFieldsFragment[], query: string): CourseSearchGroup[] {
  const q = searchQueryOf(query);
  if (!q) return groups.map((group) => ({ group, byName: false, lessons: group.lessons }));
  return groups.flatMap((group): CourseSearchGroup[] => {
    if (wordStartMatchOf(group.name, q)) return [{ group, byName: true, lessons: group.lessons }];
    const lessons = group.lessons.filter((lesson) => !lesson.paused && wordStartMatchOf(lesson.title, q));
    return lessons.length ? [{ group, byName: false, lessons }] : [];
  });
}

/** A project's main language by its name ("Go"); null with none. */
const projectLanguageNameOf = (project: Pick<LearnCourseProjectFieldsFragment, 'language'>) =>
  project.language ? languageNameOf(project.language) : null;

/**
 * A course the search found, its name marked when the name matched; `uses`, when a company's whole name was typed:
 * how that company's interview plans use it.
 */
export type FoundCourse = { course: LearnCourseCard; name: MarkedText; uses?: CourseCompanyUse[] };

/** Whether the typed words are the whole of a name: case and accents do not matter. */
export function isWholeNameOf(name: string, query: string): boolean {
  const q = foldedOf(searchQueryOf(query)).folded.toLowerCase();
  return q !== '' && foldedOf(searchQueryOf(name)).folded.toLowerCase() === q;
}

/**
 * What the search of all courses found: courses by name, kind or project (a project course's `owner/name` or its
 * organisation's login, or its language's whole name), and the courses a company's plans use, then lessons by name,
 * live ones only.
 */
export type CoursesSearch = {
  query: string;
  sections: (CourseSection & { found: FoundCourse[] })[];
  lessons: LearnLessonListItemFieldsFragment[];
};

/**
 * The search of all courses. Nothing typed: every course, and no lessons. `uses`, given only to a list with Interviews'
 * part: the courses the typed company's plans use, by slug (`courseCompanyUsesOf`), each found with its line; such a
 * list also finds a project course by its language's whole name. Without it the search is today's.
 */
export function coursesSearchOf(
  courses: readonly LearnCourseCard[],
  lessons: readonly LearnLessonListItemFieldsFragment[],
  raw: string,
  uses?: ReadonlyMap<string, CourseCompanyUse[]>,
): CoursesSearch {
  const query = searchQueryOf(raw);
  const sections = courseSectionsOf(courses).flatMap((section) => {
    const found = section.courses.flatMap((course): FoundCourse[] => {
      if (!query) return [{ course, name: { text: course.name } }];
      const name = markedTextOf(course.name, query);
      const used = uses?.get(course.slug);
      if (used?.length) return [{ course, name, uses: used }];
      if ('mark' in name) return [{ course, name }];
      const project = course.project;
      const byProject = [project?.repo, project?.org].some((text) => !!text && wordStartMatchOf(text, query));
      const language = project ? projectLanguageNameOf(project) : null;
      const byLanguage = !!uses && !!language && isWholeNameOf(language, query);
      return byProject || byLanguage || wordStartMatchOf(KIND_WORDS[course.kind], query) ? [{ course, name }] : [];
    });
    return found.length ? [{ ...section, found }] : [];
  });
  const shown = new Set(courses.map((course) => course.slug));
  const found = query
    ? lessons.filter(
        (lesson) => !lesson.paused && shown.has(lesson.course.slug) && wordStartMatchOf(lesson.title, query) !== null,
      )
    : [];
  return { query, sections, lessons: found };
}

/** How many lessons the search shows before "Show N more lessons". */
export const LESSONS_SHOWN_FIRST = 6;

/** "2 courses · 5 lessons": what was found, each part only when there is one. Null when nothing was. */
export function foundWordsOf(search: CoursesSearch): CountPart[] | null {
  const courses = search.sections.reduce((sum, section) => sum + section.found.length, 0);
  const parts: CountPart[] = [];
  if (courses > 0) parts.push({ count: courses, words: courses === 1 ? ' course' : ' courses' });
  if (search.lessons.length > 0) {
    parts.push({ count: search.lessons.length, words: search.lessons.length === 1 ? ' lesson' : ' lessons' });
  }
  return parts.length ? parts : null;
}
