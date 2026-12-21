import { countWords } from './course';
import type { CourseSection, CourseSectionKind, LearnCourseCard } from './course.types';
import { SETUP_LANGUAGES } from './setup';
import { isOneOfTopicLanguages, languageNameOf } from '@/lib/course-kit/learn-question';

/** Whether a course is about one project: a repository's or an organisation's. */
export const isProjectCourse = (course: Partial<Pick<LearnCourseCard, 'kind'>>): boolean =>
  course.kind === 'REPOSITORY' || course.kind === 'ORG';

/** Whether a course is in the section Interviews: a company course, and a course that says so (Interview skills). */
export const isInterviewsCourse = (course: Partial<Pick<LearnCourseCard, 'kind' | 'section'>>): boolean =>
  course.section === 'INTERVIEWS' || course.kind === 'COMPANY';

/** Each section's id on All courses, so a link can open the page at it (`/learn/courses#topics`). */
export const COURSE_SECTION_IDS: Record<CourseSectionKind, string> = {
  TOPIC: 'topics',
  LANGUAGE: 'languages',
  PROJECT: 'projects',
  INTERVIEWS: 'interviews',
};

/** The title and the line of the section Interviews. */
export const INTERVIEWS_SECTION = { title: 'Interviews', sub: 'What each company asks, round by round.' };

/** The title and the line of the section of project courses. */
export const PROJECT_SECTION = {
  title: 'Projects, from the inside',
  sub: 'For people who want to contribute to them.',
};

/**
 * "all seven languages" for Learn's seven; "Shell or Python, one per example" for a course whose examples are each in
 * one of its languages; the names for any other list ("Python and JavaScript", "Shell").
 */
const examplesInWords = (languages: readonly string[], all = 'all ') => {
  if (
    languages.length === SETUP_LANGUAGES.length &&
    SETUP_LANGUAGES.every((language) => languages.includes(language))
  ) {
    return `${all}seven languages`;
  }
  if (isOneOfTopicLanguages(languages)) return `${languages.map(languageNameOf).join(' or ')}, one per example`;
  return languageListOf(languages);
};

/** "Python", "Python and JavaScript", "Python, JavaScript and Go". */
const languageListOf = (languages: readonly string[]) => {
  const names = languages.map(languageNameOf);
  return names.length > 2 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names.join(' and ');
};

/**
 * The line under the topic courses, from their own languages: one way when they all share it ("Every example comes in
 * all seven languages."), else the most common way in a sentence of its own, "Most" when it is over half of them,
 * then the others, ties in the API's order ("Most courses show their examples in seven languages. Others use Python
 * and JavaScript, or Shell."). The same languages in another order are one way. A course that lists no
 * languages is left out of the line.
 */
export function topicLanguagesLineOf(topics: readonly Pick<LearnCourseCard, 'languages'>[]): string {
  const counts = new Map<string, { languages: readonly string[]; count: number }>();
  for (const { languages } of topics) {
    if (!languages.length) continue;
    const key = [...languages].sort().join(',');
    const seen = counts.get(key);
    counts.set(key, { languages: seen?.languages ?? languages, count: (seen?.count ?? 0) + 1 });
  }
  const sorted = [...counts.values()].sort((a, b) => b.count - a.count);
  if (!sorted.length) return 'Each one works in any language.';
  if (sorted.length === 1 && isOneOfTopicLanguages(sorted[0].languages)) {
    return `Each example comes in ${sorted[0].languages.map(languageNameOf).join(' or ')}.`;
  }
  if (sorted.length === 1) return `Every example comes in ${examplesInWords(sorted[0].languages)}.`;
  // ", or " between the other ways, so two sets never run together; "Most" counts every topic course.
  const ways = sorted.map((way) => examplesInWords(way.languages, ''));
  const lead = sorted[0].count * 2 > topics.length ? 'Most' : 'Some';
  return `${lead} courses show their examples in ${ways[0]}. Others use ${ways.slice(1).join(', or ')}.`;
}

/**
 * The sections of all courses, topics first, then languages, then projects, then Interviews, each in the given order;
 * a section with no course is left out. A course of the section Interviews is there alone, never under its kind.
 */
export function courseSectionsOf(all: readonly LearnCourseCard[]): CourseSection[] {
  const courses = all.filter((course) => !isInterviewsCourse(course));
  const topics = courses.filter((course) => course.kind === 'TOPIC');
  const languages = courses.filter((course) => course.kind === 'LANGUAGE');
  const sections: CourseSection[] = [];
  if (topics.length) {
    sections.push({
      kind: 'TOPIC',
      title: 'Topics, in any language',
      sub: topicLanguagesLineOf(topics),
      courses: topics,
    });
  }
  if (languages.length) {
    const average = languages.reduce((sum, course) => sum + course.lessons, 0) / languages.length;
    const about = Math.max(10, Math.round(average / 10) * 10);
    sections.push({
      kind: 'LANGUAGE',
      title: 'Languages',
      sub: `About ${countWords(about)} lessons each.`,
      courses: languages,
    });
  }
  const projects = courses.filter(isProjectCourse);
  if (projects.length) sections.push({ kind: 'PROJECT', ...PROJECT_SECTION, courses: projects });
  const interviews = all.filter(isInterviewsCourse);
  if (interviews.length) sections.push({ kind: 'INTERVIEWS', ...INTERVIEWS_SECTION, courses: interviews });
  return sections;
}
