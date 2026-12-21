import type { BuildProjectPageFieldsFragment, BuildStepRefFieldsFragment } from './graphql/projects.generated';
import { BUILD_ABOUT_PATH, buildCoursePath, buildProjectPath, buildStartPath, buildStepPath } from './paths';
import { BUILD_AGENTS, baseWordsOf, needRowsOf, projectFactsOf, startSentenceOf } from './project';
import { lessonsWordsOf, type ProjectCourseRow } from './project-courses';
import { buildBaseUrlOf } from './step-page';
import { absoluteUrl } from '@/lib/seo/site';
import { lineSentence, oneLineOrEmpty } from '@/lib/text/words';

/*
 * A project's Markdown copy, for agents: what its page shows everyone, in its order. The box "what to do now" as a
 * visitor sees it, what you will have, the steps (each linked to its page), the Learn courses that help, what you need,
 * and who wrote it. Nothing of a person: a copy is the same for everyone. Pure, so the route and the specs agree.
 */

/** Text inside a link's brackets: one line, with none of the characters that would end or escape the link. */
const linkText = (text: string) => oneLineOrEmpty(text).replace(/[[\]\\]/g, '');

/** A link to one of our pages, by its path. */
const linkTo = (text: string, path: string) => `[${linkText(text)}](${absoluteUrl(path)})`;

/** A list of steps, numbered as the page numbers them, each linked to its page. */
const stepsListOf = (project: string, steps: readonly BuildStepRefFieldsFragment[]) =>
  steps.map((step) => `${step.number}. ${linkTo(step.title, buildStepPath(project, step.slug))}`).join('\n');

/** The page's Markdown copy. `courses`: the Learn courses that help, as the page draws them. */
export function buildProjectMarkdownOf(
  project: BuildProjectPageFieldsFragment,
  courses: readonly ProjectCourseRow[],
): string {
  const blocks: string[] = [`# ${oneLineOrEmpty(project.name)}`];
  if (oneLineOrEmpty(project.line)) blocks.push(lineSentence(project.line));
  const facts = projectFactsOf(project).map(oneLineOrEmpty).filter(Boolean);
  if (facts.length) blocks.push(lineSentence(facts.join(' · ')));

  blocks.push(
    '## Build it with your own agent',
    `You need an agent of your own, connected to GitRanks: ${BUILD_AGENTS}. Connecting takes about a minute. Then say this in it:`,
    `> ${oneLineOrEmpty(startSentenceOf(project))}`,
    `${linkTo('Connect your agent', buildStartPath(project.slug))} · ${linkTo('How Build works', BUILD_ABOUT_PATH)}`,
  );

  const have = project.about.map(oneLineOrEmpty).filter(Boolean);
  if (have.length) blocks.push('## What you will have', have.map((line) => `- ${line}`).join('\n'));

  blocks.push(
    '## The steps',
    '### The base',
    `${baseWordsOf(project)}. Finishing it, and the test, makes the project Built.`,
  );
  if (project.base.length) blocks.push(stepsListOf(project.slug, project.base));
  if (project.partsFull.length) {
    blocks.push('### Optional parts', 'After the base, in any order. Each ends in something that works.');
    for (const part of project.partsFull) {
      blocks.push(`#### ${oneLineOrEmpty(part.name)}`);
      if (oneLineOrEmpty(part.line)) blocks.push(lineSentence(part.line));
      if (part.steps.length) blocks.push(stepsListOf(project.slug, part.steps));
    }
  }

  if (courses.length) {
    blocks.push(
      '## Before you start',
      courses.length === 1
        ? 'This Learn course helps. It is not needed: you can start now.'
        : 'These Learn courses help. None is needed: you can start now.',
      courses
        .map((course) => {
          const words = [oneLineOrEmpty(course.line), lessonsWordsOf(course.lessons)].filter(Boolean).join(' · ');
          return `- ${linkTo(course.name, buildCoursePath(course.slug))}${words ? `: ${words}` : ''}`;
        })
        .join('\n'),
    );
  }

  const needs = needRowsOf(project);
  if (needs.length) {
    blocks.push(
      '## What you need',
      needs
        .map((row) => `- ${oneLineOrEmpty(row.name)}${oneLineOrEmpty(row.why) ? `: ${lineSentence(row.why)}` : ''}`)
        .join('\n'),
    );
  }

  const language = project.languages[0];
  const foot = ['Written and checked by GitRanks'];
  if (language) foot.push(`[The code on GitHub](${buildBaseUrlOf(project.slug, language)})`);
  foot.push(`The page: ${absoluteUrl(buildProjectPath(project.slug))}`);
  blocks.push('---', foot.join(' · '));
  return `${blocks.join('\n\n')}\n`;
}
