import { ABOUT_FACTS, ABOUT_KEPT, ABOUT_LEAD, ABOUT_QUESTIONS, ABOUT_STEPS } from './about';
import { changedDayOf, type InterviewsChanged } from './changed';
import {
  companyCountsOf,
  courseLineOf,
  coursesLineOf,
  disagreementsWordsOf,
  factWordsOf,
  legalNoticeOf,
  levelsBesideOf,
  notOfficialWordsOf,
  planSizeOf,
  plansNoteOf,
  valuesLineOf,
} from './company';
import { emptyRoundNoteOf, emptyRoundTextOf } from './empty-round';
import type {
  InterviewCompanyPageFieldsFragment,
  InterviewFactFieldsFragment,
  InterviewPlanCardFieldsFragment,
  InterviewSourceFieldsFragment,
  InterviewsHomeFieldsFragment,
} from './graphql/public.generated';
import { planSizeOf as homePlanSizeOf, planRowNameOf } from './home';
import { INTERVIEWS_HOME_DESCRIPTION } from './home-seo';
import {
  INTERVIEWS_ABOUT_MARKDOWN_PATH,
  INTERVIEWS_ABOUT_PATH,
  INTERVIEWS_HOME_MARKDOWN_PATH,
  INTERVIEWS_HOME_PATH,
  INTERVIEWS_INDEX_JSON_PATH,
  interviewCompanyMarkdownPath,
  interviewCompanyPath,
  interviewCoursePath,
  interviewCoursesSearchPath,
  interviewOrgPath,
  interviewPlanMarkdownPath,
  interviewPlanPath,
  interviewProjectPath,
} from './paths';
import {
  aiWordsOf,
  companyOnlyWordsOf,
  itemNamesOf,
  oneCandidateWordsOf,
  planFactsOf,
  planNoticeOf,
  roundSizeWordsOf,
  thinWordsOf,
} from './plan';
import type { InterviewItem, InterviewPlanPage, InterviewRound } from './plan-page';
import { companyInterviewWordsOf, homeTitleOf, planInterviewWordsOf } from './seo-words';
import {
  basisWordsOf,
  isPrepSite,
  PREP_SITE_NOTE,
  PREP_SITE_WORDS,
  publishedWordsOf,
  SEARCH_SUMMARY_WORDS,
  sourceKindWordsOf,
  sourceTitleOf,
} from './sources';
import { absoluteUrl } from '@/lib/seo/site';
import { lineSentence, oneLineOrEmpty } from '@/lib/text/words';

/*
 * The Markdown copies of Interviews home, a company and a plan, for agents: what the pages show everyone, in their
 * order, each fact with who states it and the sources it rests on, and the notice that the page is not official.
 * Nothing of a person: a copy is the same for everyone. Pure, so the routes and the specs agree.
 */

/** Text inside a link's brackets: one line, with none of the characters that would end or escape the link. */
const linkText = (text: string) => oneLineOrEmpty(text).replace(/[[\]\\]/g, '');

/** A link to another of our pages, by its path. */
const linkTo = (text: string, path: string) => `[${linkText(text)}](${absoluteUrl(path)})`;

/** Each source's number in the page's list of sources, from 1. */
const numbersOf = (sources: readonly InterviewSourceFieldsFragment[]) =>
  new Map(sources.map((source, at) => [source.id, at + 1]));

/** "Sources: 1 and 4." for the sources a fact names, by their number in the list at the end; empty with none. */
function sourcesWordsOf(ids: readonly string[], numbers: ReadonlyMap<string, number>): string {
  const found = [...new Set(ids)].map((id) => numbers.get(id)).filter((n): n is number => n !== undefined);
  if (!found.length) return '';
  const words = found.map(String);
  const joined = words.length === 1 ? words[0] : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
  return `${found.length === 1 ? 'Source' : 'Sources'}: ${joined}.`;
}

/** A fact as a list item: its heading, its words, who states it and its sources. */
function factLineOf(
  fact: Omit<InterviewFactFieldsFragment, '__typename'>,
  company: string,
  numbers: ReadonlyMap<string, number>,
): string | null {
  const name = oneLineOrEmpty(fact.name);
  if (!name) return null;
  const words = lineSentence(factWordsOf(fact));
  const parts = [words, `${basisWordsOf(fact.basis, company)}.`, sourcesWordsOf(fact.sources, numbers)];
  return `- ${name}: ${parts.filter(Boolean).join(' ')}`;
}

/** A source's title, linked to it; the title alone for a source with no address (its site allows no link). */
const sourceNameOf = (source: InterviewSourceFieldsFragment): string => {
  const title = linkText(sourceTitleOf(source));
  return source.url ? `[${title}](${source.url})` : title;
};

/** The line under a list that names a prep site: what those words mean. */
const PREP_SITE_LINE = `${PREP_SITE_WORDS}: ${PREP_SITE_NOTE.charAt(0).toLowerCase()}${PREP_SITE_NOTE.slice(1)}`;

/**
 * The numbered list of sources: each with its site, whether that is a prep site, what it is, when it was published, and
 * how it was read. Under a list with a prep site, one line says what that means.
 */
function sourcesListOf(sources: readonly InterviewSourceFieldsFragment[], company: string): string {
  const list = sources
    .map((source, at) => {
      const published = publishedWordsOf(source.published);
      const line = [
        oneLineOrEmpty(source.site),
        isPrepSite(source) ? PREP_SITE_WORDS.toLowerCase() : null,
        sourceKindWordsOf(source.kind, company),
        published,
        source.how === 'search_summary' ? SEARCH_SUMMARY_WORDS : null,
      ].filter(Boolean);
      return `${at + 1}. ${sourceNameOf(source)} · ${line.join(' · ')}`;
    })
    .join('\n');
  return sources.some(isPrepSite) ? `${list}\n\n${PREP_SITE_LINE}` : list;
}

/**
 * A plan as a list item: its name linked to its copy, the level that stands beside it ("All levels", the company's
 * names, or our words where its name says none), and its size.
 */
function planItemOf(plan: InterviewPlanCardFieldsFragment): string {
  const size = [levelsBesideOf(plan), ...planSizeOf(plan)].filter(Boolean).join(' · ');
  const link = linkTo(plan.name, interviewPlanMarkdownPath(plan.company.slug, plan.slug));
  return size ? `- ${link}: ${size}` : `- ${link}`;
}

/** The sections joined, each once, with nothing empty. */
const joined = (sections: readonly (string | null | undefined)[]) =>
  `${sections.filter((section): section is string => !!section?.trim()).join('\n\n')}\n`;

/** How it works as Markdown: what a plan is, where the facts come from, what is kept of a person, the questions. */
export function interviewsAboutMarkdownOf(): string {
  return joined([
    '# How GitRanks Interviews works',
    [
      ABOUT_LEAD,
      `The page: ${absoluteUrl(INTERVIEWS_ABOUT_PATH)}`,
      `All companies: ${absoluteUrl(INTERVIEWS_HOME_MARKDOWN_PATH)}`,
    ].join('\n'),
    '## Three steps',
    ABOUT_STEPS.map((step, at) => `${at + 1}. ${step.title}: ${step.text}`).join('\n'),
    '## Where the facts come from',
    ABOUT_FACTS.map((fact) => `- ${fact.title}: ${fact.text}`).join('\n'),
    '## What we keep about you',
    ABOUT_KEPT,
    '## Questions',
    ...ABOUT_QUESTIONS.map((one) => `### ${one.question}\n\n${one.answer}`),
  ]);
}

/**
 * Interviews home's copy, the list of every company and plan: what a plan is, where the facts come from, then each
 * company linked to its copy with its plans, in the home's order, each with the day its content last changed when that
 * is known. With no company read (a failed read), the words alone.
 */
export function interviewsHomeMarkdownOf(
  home: Pick<InterviewsHomeFieldsFragment, 'companies'>,
  changed: InterviewsChanged = {},
): string {
  const day = (path: string) => {
    const at = changedDayOf(changed, path);
    return at ? ` · changed ${at}` : '';
  };
  const sections = [
    `# ${homeTitleOf(home)}`,
    [
      INTERVIEWS_HOME_DESCRIPTION,
      `The page: ${absoluteUrl(INTERVIEWS_HOME_PATH)}`,
      `How it works: ${absoluteUrl(INTERVIEWS_ABOUT_MARKDOWN_PATH)}`,
      `This list as JSON: ${absoluteUrl(INTERVIEWS_INDEX_JSON_PATH)}`,
    ].join('\n'),
    'Each plan is built from public sources: what a company publishes about its interviews, and what candidates report in public. Each fact says who states it. These are not official pages of the companies.',
  ];
  const companies = home.companies.filter((card) => card.company?.slug && card.plans.length > 0);
  if (companies.length) {
    sections.push(
      '## Companies',
      companies
        .map((card) => {
          const head = `- ${linkTo(card.company.name, interviewCompanyMarkdownPath(card.company.slug))}: ${card.plans.length} ${card.plans.length === 1 ? 'plan' : 'plans'}${day(interviewCompanyPath(card.company.slug))}`;
          const plans = card.plans.map((plan) => {
            const size = homePlanSizeOf(plan);
            const link = linkTo(
              planRowNameOf(plan, { levelNames: true }),
              interviewPlanMarkdownPath(plan.company.slug, plan.slug),
            );
            return `  - ${size ? `${link}: ${size}` : link}${day(interviewPlanPath(plan.company.slug, plan.slug))}`;
          });
          return [head, ...plans].join('\n');
        })
        .join('\n'),
    );
  }
  return joined(sections);
}

/**
 * A company's copy, in the page's order: what it is with the notice, its plans by position, how it hires, what it
 * looks for (with its own course), its own pages, the company on GitRanks, the sources, and its legal notice.
 */
export function interviewCompanyMarkdownOf(page: InterviewCompanyPageFieldsFragment): string {
  const { company } = page;
  const name = company.name;
  const numbers = numbersOf(page.sources);
  const counts = companyCountsOf(page);
  const sections: (string | null)[] = [
    `# ${oneLineOrEmpty(companyInterviewWordsOf(company))}`,
    [
      lineSentence(page.line),
      counts.length ? lineSentence(counts.join(' · ')) : null,
      notOfficialWordsOf(name),
      `The page: ${absoluteUrl(interviewCompanyPath(company.slug))}`,
      `All companies: ${absoluteUrl(INTERVIEWS_HOME_MARKDOWN_PATH)}`,
    ]
      .filter(Boolean)
      .join('\n'),
  ];

  const positions = page.positions.filter((one) => one.plans.length > 0);
  if (positions.length) {
    sections.push(
      '## Plans',
      ...positions.map((one) =>
        [`### ${oneLineOrEmpty(one.position.name)}`, one.plans.map((plan) => planItemOf(plan)).join('\n')].join('\n\n'),
      ),
      plansNoteOf(page),
    );
  }

  const hires = [...page.process, ...(page.timeline ? [page.timeline] : [])]
    .map((fact) => factLineOf(fact, name, numbers))
    .filter((line): line is string => !!line);
  if (hires.length) sections.push(`## How ${oneLineOrEmpty(name)} hires`, hires.join('\n'));

  const values = page.values.map((fact) => factLineOf(fact, name, numbers)).filter((line): line is string => !!line);
  const course = page.course
    ? `${name}'s own course: ${linkTo(page.course.name, `${interviewCoursePath(page.course.slug)}.md`)}. ${lineSentence(courseLineOf(page.course, name, values.length > 0))}`
    : null;
  if (values.length) {
    sections.push(
      `## What ${oneLineOrEmpty(name)} looks for`,
      valuesLineOf(page.values, name),
      values.join('\n'),
      course,
    );
  } else if (course) {
    sections.push(course);
  }

  if (page.official.length) {
    sections.push(
      `## ${oneLineOrEmpty(name)}'s own pages`,
      `What ${name} itself publishes about its interviews.`,
      page.official
        .map((source) => {
          const line = [oneLineOrEmpty(source.site), publishedWordsOf(source.published) ?? 'no date'].join(' · ');
          const says = source.says?.trim() ? ` ${lineSentence(source.says)}` : '';
          return `- ${sourceNameOf(source)} (${line}).${says}`;
        })
        .join('\n'),
    );
  }

  const courses = coursesLineOf(page.courses);
  const doors = [
    courses ? `- ${linkTo(`Courses for ${name}'s interviews`, interviewCoursesSearchPath(name))}: ${courses}` : null,
    page.githubOrg
      ? `- ${linkTo(`${name}'s open-source projects`, interviewOrgPath(page.githubOrg))}: its public repositories, ranked.`
      : null,
  ].filter(Boolean);
  if (doors.length) sections.push(`## ${oneLineOrEmpty(name)} on GitRanks`, doors.join('\n'));

  if (page.sources.length) {
    sections.push('## Sources', disagreementsWordsOf(page.disagreements), sourcesListOf(page.sources, name));
  }
  sections.push(legalNoticeOf(page.legalNotice, page.line));
  return joined(sections);
}

/** An item a round offers, as a list item: a group of lessons linked to its first lesson's copy, with its course. */
function itemLineOf(item: InterviewItem): string {
  const { name, from } = itemNamesOf(item);
  if (item.type !== 'lessons') {
    const steps = item.steps > 0 ? ` · ${item.steps} ${item.steps === 1 ? 'step' : 'steps'}` : '';
    return `- ${linkTo(name, interviewProjectPath(item.project.slug))} · ${oneLineOrEmpty(from)}${steps}`;
  }
  const lessons = item.lessons > 0 ? ` · ${item.lessons} ${item.lessons === 1 ? 'lesson' : 'lessons'}` : '';
  const first = item.first ? linkTo(name, `/learn/lessons/${encodeURIComponent(item.first)}.md`) : linkText(name);
  return `- ${first} · ${linkTo(from, `${interviewCoursePath(item.course.slug)}.md`)}${lessons}`;
}

/** A round: its size, what it checks, where, the rule on AI help, who states it, and what prepares for it. */
function roundOf(round: InterviewRound, plan: InterviewPlanPage, numbers: ReadonlyMap<string, number>): string {
  const company = plan.company.name;
  const facts = [
    roundSizeWordsOf(round) ? lineSentence(roundSizeWordsOf(round)) : null,
    round.checks?.trim() ? `What it checks: ${lineSentence(round.checks)}` : null,
    round.format?.trim() ? `Where: ${lineSentence(round.format)}` : null,
    aiWordsOf(round.ai) ? `AI help: ${aiWordsOf(round.ai)}` : null,
    [`${basisWordsOf(round.basis, company)}.`, sourcesWordsOf(round.sources, numbers)].filter(Boolean).join(' '),
    round.thin ? thinWordsOf(round, plan.sources) : null,
    companyOnlyWordsOf(round, plan.sources, company),
    round.notes?.trim() ? lineSentence(round.notes) : null,
  ].filter(Boolean);
  const empty = emptyRoundNoteOf(plan.rounds, round);
  return [
    `### Round ${round.number}: ${oneLineOrEmpty(round.title)}`,
    facts.join('\n'),
    empty ? emptyRoundTextOf(empty) : ['To prepare:', ...round.items.map(itemLineOf)].join('\n'),
  ].join('\n\n');
}

/**
 * A plan's copy, in the page's order: what it is with its facts and the notice, the note on the plan and each round
 * with what prepares for it, what happens after the interviews, the sources, the company's other plans, and the
 * company's legal notice.
 */
export function interviewPlanMarkdownOf(plan: InterviewPlanPage): string {
  const company = plan.company.name;
  const numbers = numbersOf(plan.sources);
  const facts = planFactsOf(plan);
  const sections: (string | null)[] = [
    `# ${oneLineOrEmpty(planInterviewWordsOf(plan))}`,
    [
      lineSentence(plan.line),
      facts.length ? lineSentence(facts.join(' · ')) : null,
      oneCandidateWordsOf(plan),
      planNoticeOf(plan),
      `The page: ${absoluteUrl(interviewPlanPath(plan.company.slug, plan.slug))}`,
      `${oneLineOrEmpty(company)}: ${absoluteUrl(interviewCompanyMarkdownPath(plan.company.slug))}`,
    ]
      .filter(Boolean)
      .join('\n'),
  ];
  if (plan.rounds.length) {
    const note = plan.notes?.trim() ? lineSentence(plan.notes) : null;
    sections.push('## The rounds', note, ...plan.rounds.map((round) => roundOf(round, plan, numbers)));
  }
  const after = plan.after
    .map((fact) => {
      const line = factLineOf(fact, company, numbers);
      // A thin round after the interviews says so, as a thin round does.
      return line && fact.thin ? `${line} ${thinWordsOf(fact, plan.sources)}` : line;
    })
    .filter((line): line is string => !!line);
  if (after.length) {
    sections.push('## After the interviews', 'Nothing to prepare: it is what happens next.', after.join('\n'));
  }
  if (plan.sources.length) sections.push('## Sources', sourcesListOf(plan.sources, company));
  const others = plan.others.filter((other) => other.slug !== plan.slug);
  if (others.length) {
    sections.push(`## Other plans at ${oneLineOrEmpty(company)}`, others.map((other) => planItemOf(other)).join('\n'));
  }
  sections.push(legalNoticeOf(plan.legalNotice, plan.line));
  return joined(sections);
}
