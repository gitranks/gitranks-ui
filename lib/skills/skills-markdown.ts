import type {
  SkillsBuiltFieldsFragment,
  SkillsCourseFieldsFragment,
  SkillsFixFieldsFragment,
} from './graphql/skills.generated';
import { skillsPath, skillsProfilePath } from './paths';
import type { SkillsPage } from './skills.types';
import { builtLineOf, builtRowOf } from './skills-built';
import { COURSE_KIND_WORDS, courseCountsOf, finishedWordsOf, groupCountOf, notStartedLineOf } from './skills-courses';
import {
  countOf,
  countsBuildsOf,
  figureWordsOf,
  type LinePart,
  PRODUCT_NAMES,
  type SkillsProduct,
  shownFigures,
  sinceLineOf,
} from './skills-figures';
import { fixesLineOf, fixLessonOf, fixLinksOf, fixStateWordsOf, MADE_WORDS, namesProduct } from './skills-fixes';
import { BUILD_HOME_PATH } from '@/lib/build/paths';
import { MARK_WORDS } from '@/lib/build/project-card';
import { LEARN_HOME_PATH, learnLessonPath } from '@/lib/learn/learn-links';
import { coursePath } from '@/lib/learn/paths';
import { absoluteUrl } from '@/lib/seo/site';
import { oneLine } from '@/lib/text/words';
import { WORKSPACE_PATHS } from '@/lib/workspace/paths';
import type { LearnFixMade } from '@/types/generated/graphql';

/*
 * A Skills page's Markdown copy, for agents: what the page shows everyone, in its order. Pure, from the public answer.
 */

/** Square brackets in a link's words would end the link early. */
const linkWords = (text: string) => oneLine(text).replace(/[[\]]/g, '');

const link = (words: string, path: string) => `[${linkWords(words)}](${absoluteUrl(path)})`;

/** Where each product's name leads: its landing. */
const PRODUCT_PATHS: Record<SkillsProduct, string> = {
  CONTRIBUTE: WORKSPACE_PATHS.contribute,
  LEARN: LEARN_HOME_PATH,
  BUILD: BUILD_HOME_PATH,
};

/** A line of words and products, each product's name a link to its landing. */
const lineOf = (parts: readonly LinePart[]) =>
  parts
    .map((part) => (typeof part === 'string' ? part : link(PRODUCT_NAMES[part.product], PRODUCT_PATHS[part.product])))
    .join('');

/** One fix: its title (a link to our page when it has one), the project, its state and its two GitHub links. */
function fixLineOf(fix: SkillsFixFieldsFragment, { both, now }: { both: boolean; now: Date }) {
  const links = fixLinksOf(fix);
  const lesson = fixLessonOf(fix);
  const parts = [
    links.title ? link(fix.title, links.title) : oneLine(fix.title),
    fix.repo,
    fix.language,
    both ? MADE_WORDS[fix.made] : null,
    fixStateWordsOf(fix, now),
    `[Issue #${fix.issueNumber}](${fix.issueUrl})`,
    `[PR #${fix.number}](${fix.url})`,
    lesson ? `${lesson.verb} ${link(lesson.lesson.title, learnLessonPath(lesson.lesson.slug))}` : null,
    links.made && links.made !== links.title ? link('How it was made', links.made) : null,
  ];
  return `- ${parts.filter(Boolean).join(' · ')}`;
}

/** One built project: what was built (a link to its page), its facts, its marks and the day; its one line under it. */
function builtRowLineOf(row: SkillsBuiltFieldsFragment, now: Date): string {
  const words = builtRowOf(row, now);
  const parts = [
    link(words.thing, words.href),
    ...words.facts,
    ...words.marks.map((mark) => MARK_WORDS[mark]),
    words.built,
  ];
  const line = words.line ? `\n  ${oneLine(words.line)}` : '';
  return `- ${parts.filter(Boolean).join(' · ')}${line}`;
}

/** One course: its name, its kind and counts, each group started with its count, and the groups not started. */
function courseSectionOf(course: SkillsCourseFieldsFragment, now: Date): string {
  const kind = COURSE_KIND_WORDS[course.course.kind] ?? 'Course';
  const finished = finishedWordsOf(course, now);
  const notStarted = notStartedLineOf(course.notStarted);
  return [
    `### ${link(course.course.name, coursePath(course.course.slug))}`,
    '',
    `${[kind, courseCountsOf(course), finished].filter(Boolean).join(' · ')}.`,
    '',
    ...course.groups.map((group) => `- ${oneLine(group.name)}: ${groupCountOf(group)}`),
    ...(notStarted ? ['', notStarted] : []),
  ].join('\n');
}

/** The copy: the heading, the numbers with their line, the fixes, the projects built, and the courses. */
export function skillsMarkdownOf(page: SkillsPage, { now }: { now: Date }): string {
  const { numbers } = page;
  const builds = countsBuildsOf(numbers);
  const figures = shownFigures(numbers.figures).map((figure) => {
    const words = figureWordsOf(figure, numbers.kind, numbers.fixes, builds);
    return `- **${words.value}** ${words.label}${words.under ? `, ${words.under}` : ''}`;
  });
  const made: readonly LearnFixMade[] = numbers.made;
  const both = namesProduct(made);
  const rows = page.fixes.rows.map((fix) => fixLineOf(fix, { both, now }));
  const more = page.fixes.total - page.fixes.rows.length;
  const { courses } = page;
  const built = page.built ?? [];

  const sections = [
    `# ${page.login}’s skills`,
    `What ${page.login} proved with GitRanks: ${link(`${page.login}’s profile`, skillsProfilePath(page.login))}. The page: ${absoluteUrl(skillsPath(page.login))}`,
    ...(figures.length ? [`## In numbers\n\n${figures.join('\n')}\n\n${lineOf(sinceLineOf(numbers))}`] : []),
    ...(rows.length
      ? [
          [
            '## Fixes in real projects',
            '',
            lineOf(fixesLineOf(made, page.login)),
            '',
            ...rows,
            ...(more > 0 ? ['', `And ${countOf(more)} more on the page.`] : []),
          ].join('\n'),
        ]
      : []),
    ...(built.length
      ? [
          ['## Built', '', lineOf(builtLineOf(page.login)), '', ...built.map((row) => builtRowLineOf(row, now))].join(
            '\n',
          ),
        ]
      : []),
    ...(courses.length ? ['## Courses', ...courses.map((course) => courseSectionOf(course, now))] : []),
  ];
  return `${sections.join('\n\n')}\n`;
}
