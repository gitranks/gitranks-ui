import type { LearnCourseCard } from './course';
import {
  COURSE_KIND_LABELS,
  courseLessonsFactOf,
  goodShareOf,
  goodShareWords,
  LEVEL_WORDS,
  learnersOf,
  learnersWords,
  lessonsWords,
} from './course';
import { courseCardSubOf } from './course-share-card';
import { courseSectionsOf } from './courses-sections';
import type { LearnCourseFieldsFragment } from './graphql/course.generated';
import { LEARN_COURSES_MARKDOWN_PATH, LEARN_COURSES_PATH, learnLessonMarkdownPath } from './paths';
import {
  PROJECT_WRITTEN_BY,
  projectAuthorLineOf,
  projectCoversLineOf,
  projectGithubLabelOf,
  projectGitranksLabelOf,
  projectGitranksPathOf,
  projectOpenIssuesWordsOf,
} from './project-course';
import { courseHrefOf, courseMarkdownHrefOf, courseProjectOf, learnProjectIssuesPath } from './project-paths';
import { isOneOfTopicLanguages, languageNameOf } from '@/lib/course-kit/learn-question';
import { absoluteUrl } from '@/lib/seo/site';
import { oneLine } from '@/lib/text/words';

/*
 * The Markdown copies of a course and of all courses, for agents: what the pages show everyone, in their order, each
 * lesson and course linked to its own copy. Pure, so the routes, the specs and anything else that writes them agree.
 */

/** A line that ends as a sentence does. */
const sentence = (text: string) => (/[.!?]$/.test(oneLine(text)) ? oneLine(text) : `${oneLine(text)}.`);

/** A course's public numbers, as its card in the list shows them, each only when it is worth showing; null when none is. */
function numbersLineOf(course: Pick<LearnCourseCard, 'numbers'>): string | null {
  const learners = learnersOf(course.numbers);
  const good = goodShareOf(course.numbers);
  const parts = [learners !== null ? learnersWords(learners) : null, good !== null ? goodShareWords(good) : null];
  const shown = parts.filter((part): part is string => part !== null);
  return shown.length ? `${shown.join(' · ')}.` : null;
}

/** A course's learners, as its page's head shows them (the rating stays on its card in the list); null when not shown. */
function learnersLineOf(course: Pick<LearnCourseCard, 'numbers'>): string | null {
  const learners = learnersOf(course.numbers);
  return learners !== null ? `${learnersWords(learners)}.` : null;
}

/** A course's kind and languages, as its head says them: "Topic course, with examples in Python, Go." */
function kindLineOf(course: Pick<LearnCourseFieldsFragment, 'kind' | 'languages'>): string {
  if (course.kind !== 'TOPIC') return `${courseCardSubOf(course)}.`;
  if (isOneOfTopicLanguages(course.languages)) {
    return `${COURSE_KIND_LABELS.TOPIC}, with each example in ${course.languages.map(languageNameOf).join(' or ')}.`;
  }
  const languages = course.languages.map(languageNameOf);
  return languages.length
    ? `${COURSE_KIND_LABELS.TOPIC}, with examples in ${languages.join(', ')}.`
    : `${COURSE_KIND_LABELS.TOPIC}.`;
}

/**
 * A project course's lines: its project's links (on GitHub, on GitRanks when it has a page there, its open issues
 * while it has some), who wrote it and when it was last checked against the code, and what an organisation's covers.
 */
function projectLinesOf(course: LearnCourseFieldsFragment, openIssues: number | null): string | null {
  const { project } = course;
  const narrowed = courseProjectOf(course);
  if (!project || !narrowed) return null;
  const issues = projectOpenIssuesWordsOf(openIssues);
  return [
    `${projectGithubLabelOf(project)}: ${project.githubUrl}`,
    project.onGitranks ? `${projectGitranksLabelOf(project)}: ${absoluteUrl(projectGitranksPathOf(project))}` : null,
    issues ? `${issues}: ${absoluteUrl(learnProjectIssuesPath(narrowed))}` : null,
    [projectAuthorLineOf(project), projectCoversLineOf(project)].filter(Boolean).join(' '),
  ]
    .filter(Boolean)
    .join('\n');
}

/**
 * A course's copy: its name, what it is about, its kind, its count and numbers, then each group with
 * its lessons in order, each linked to its own copy with its level (a paused lesson is named, not linked: its address
 * answers that it is paused), and the course to take after it. A project course adds its project's lines, the
 * repository of each group of an organisation's course, and who wrote it at the end; its open issues come from a read
 * of their own (`openIssues`).
 */
export function learnCourseMarkdownOf(
  course: LearnCourseFieldsFragment,
  { openIssues = null }: { openIssues?: number | null } = {},
): string {
  const sections = [
    `# ${oneLine(course.name)}`,
    [`The page: ${absoluteUrl(courseHrefOf(course))}`, `All courses: ${absoluteUrl(LEARN_COURSES_MARKDOWN_PATH)}`].join(
      '\n',
    ),
    course.about.trim(),
    [kindLineOf(course), `${courseLessonsFactOf(course)}.`, learnersLineOf(course)].filter(Boolean).join('\n'),
    projectLinesOf(course, openIssues) ?? '',
  ];
  for (const group of course.groups) {
    if (!group.lessons.length) continue;
    sections.push(
      group.repo ? `## ${oneLine(group.name)} (${oneLine(group.repo)})` : `## ${oneLine(group.name)}`,
      group.lessons
        .map((lesson, at) => {
          const level = LEVEL_WORDS[lesson.level] ?? lesson.level;
          return lesson.paused
            ? `${at + 1}. ${oneLine(lesson.title)} · ${level} · paused while we correct it`
            : `${at + 1}. [${oneLine(lesson.title)}](${absoluteUrl(learnLessonMarkdownPath(lesson.slug))}) · ${level}`;
        })
        .join('\n'),
    );
  }
  if (course.next) {
    sections.push(
      '## After this course',
      `[${oneLine(course.next.name)}](${absoluteUrl(courseMarkdownHrefOf(course.next))}): ${sentence(course.next.covers)}`,
    );
  }
  if (course.project) sections.push(`${PROJECT_WRITTEN_BY}.`);
  return `${sections.filter((section) => section.trim()).join('\n\n')}\n`;
}

/** A project course's language in the list, "In Python.", as the list's card shows it beside its name. */
const projectLanguageWordsOf = (course: Pick<LearnCourseCard, 'languages'>) =>
  course.languages[0] ? `In ${languageNameOf(course.languages[0])}.` : '';

/** The copy of all courses: each kind's section, each course linked to its own copy, what it covers and its count. */
export function learnCoursesMarkdownOf(courses: readonly LearnCourseCard[]): string {
  const sections = [
    '# All courses',
    [
      'Every course of GitRanks Learn: short lessons, each with one question.',
      `The page: ${absoluteUrl(LEARN_COURSES_PATH)}`,
    ].join('\n'),
  ];
  for (const section of courseSectionsOf(courses)) {
    sections.push(
      `## ${section.title}`,
      section.sub,
      section.courses
        .map((course) => {
          const numbers = numbersLineOf(course);
          const language = course.project ? `${projectLanguageWordsOf(course)} ` : '';
          return `- [${oneLine(course.name)}](${absoluteUrl(courseMarkdownHrefOf(course))}): ${language}${sentence(course.covers)} ${lessonsWords(course.lessons)}.${numbers ? ` ${numbers}` : ''}`;
        })
        .join('\n'),
    );
  }
  if (!courses.length) sections.push('No course is open yet.');
  return `${sections.join('\n\n')}\n`;
}
