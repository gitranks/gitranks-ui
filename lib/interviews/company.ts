import type { InterviewPlanRowFieldsFragment } from './graphql/mine.generated';
import type {
  InterviewCompanyPageFieldsFragment,
  InterviewFactFieldsFragment,
  InterviewPlanCardFieldsFragment,
} from './graphql/public.generated';
import { dayWordsOf, processFactWordsOf, statedByCompany } from './sources';

/*
 * The words of a company's page, as the approved designs write them: the line under the title, each plan's row by
 * position and level, the quiet line on the positions with no plan, the facts, and the person's plans there. Never a
 * count of nothing.
 */

/**
 * The words of each level id, as the plans name them. The same five levels and words the content's check allows and
 * the API writes into each plan's name ("Senior software engineer"); a row needs the words alone, which the wire does
 * not carry. An id not listed here is shown as it is.
 */
const LEVEL_WORDS: Record<string, string> = {
  entry: 'Entry level',
  mid: 'Mid level',
  senior: 'Senior',
  staff: 'Staff',
  principal: 'Principal',
};

/** Small counts in words, as the designs write them inside a sentence ("the four things"). */
const NUMBER_WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const numberWordsOf = (count: number): string => NUMBER_WORDS[count] ?? String(count);

/** "1 plan", "6 plans". */
export const countWordsOf = (count: number, one: string, many = `${one}s`): string =>
  `${count} ${count === 1 ? one : many}`;

/** "a", "a and b", "a, b and c" (or with "or"). */
export function joinedWithAnd(parts: readonly string[], last = 'and'): string {
  if (parts.length <= 1) return parts[0] ?? '';
  return `${parts.slice(0, -1).join(', ')} ${last} ${parts[parts.length - 1]}`;
}

/** Words inside a sentence: the first letter small when the first word is a plain word ("Senior"), not "iOS" or "SRE". */
export const inSentence = (words: string): string =>
  /^\p{Lu}(?:\p{Ll}|\s|$)/u.test(words) ? words[0].toLocaleLowerCase('en-US') + words.slice(1) : words;

/**
 * A plan's level, as its row says it: "All levels" for a plan the API says is for all of them (`allLevels`), else the
 * level words joined ("Senior", "Mid level and senior"), or the plan's name when it names no level.
 */
export function planLevelWordsOf(plan: Pick<InterviewPlanCardFieldsFragment, 'allLevels' | 'levels' | 'name'>): string {
  if (plan.allLevels) return 'All levels';
  if (!plan.levels.length) return plan.name;
  const words = plan.levels.map((level) => LEVEL_WORDS[level] ?? level);
  return joinedWithAnd([words[0], ...words.slice(1).map(inSentence)]);
}

/** The company's own names for a plan's levels ("L4 and L5"); null when the sources give none. */
export function planLevelNamesOf(plan: Pick<InterviewPlanCardFieldsFragment, 'levelNames'>): string | null {
  const names = plan.levelNames.map((name) => name.trim()).filter(Boolean);
  return names.length ? joinedWithAnd(names) : null;
}

/**
 * A plan's level in our own words, where the plan's name does not say it: "Mid level and senior". Null when the name
 * does ("Senior software engineer"); a position's one plan is named by the position alone.
 */
export const unsaidLevelsOf = (
  plan: Pick<InterviewPlanCardFieldsFragment, 'allLevels' | 'levels' | 'name' | 'position'>,
): string | null => (plan.name === plan.position.name && plan.levels.length ? planLevelWordsOf(plan) : null);

/**
 * The company's names for a plan's levels as they stand beside the plan's name (`planLevelNamesOf`); null when its only
 * name is the plan's name again ("Software Engineer" beside "Software engineer").
 */
export function addedLevelNamesOf(plan: Pick<InterviewPlanCardFieldsFragment, 'levelNames' | 'name'>): string | null {
  const names = planLevelNamesOf(plan);
  return names?.toLowerCase() === plan.name.toLowerCase() ? null : names;
}

/**
 * The levels that stand beside a plan's name: "All levels", else our words where the name does not say them, with the
 * company's own names ("Mid level and senior · L4 and L5"); null when there is nothing to add.
 */
export function levelsBesideOf(
  plan: Pick<InterviewPlanCardFieldsFragment, 'allLevels' | 'levels' | 'levelNames' | 'name' | 'position'>,
): string | null {
  if (plan.allLevels) return 'All levels';
  return [unsaidLevelsOf(plan), addedLevelNamesOf(plan)].filter(Boolean).join(' · ') || null;
}

/** A plan's size, as its row says it: "5 rounds", "111 lessons", "3 projects", with no count of nothing. */
export function planSizeOf(
  plan: Pick<InterviewPlanCardFieldsFragment, 'roundCount' | 'lessons' | 'projects'>,
): string[] {
  return [
    plan.roundCount > 0 ? countWordsOf(plan.roundCount, 'round') : null,
    plan.lessons > 0 ? countWordsOf(plan.lessons, 'lesson') : null,
    plan.projects > 0 ? countWordsOf(plan.projects, 'project') : null,
  ].filter((part): part is string => part !== null);
}

/** Every plan of the page, by position and then by level. */
export const planCardsOf = (
  page: Pick<InterviewCompanyPageFieldsFragment, 'positions'>,
): InterviewPlanCardFieldsFragment[] => page.positions.flatMap((one) => one.plans);

/** The line under the title: "6 plans", "3 positions", "last checked 26 Nov 2026". */
export function companyCountsOf(page: Pick<InterviewCompanyPageFieldsFragment, 'positions' | 'checkedAt'>): string[] {
  const plans = planCardsOf(page).length;
  const positions = page.positions.filter((one) => one.plans.length > 0).length;
  const checked = dayWordsOf(page.checkedAt);
  return [
    plans > 0 ? countWordsOf(plans, 'plan') : null,
    positions > 0 ? countWordsOf(positions, 'position') : null,
    checked ? `last checked ${checked}` : null,
  ].filter((part): part is string => part !== null);
}

/**
 * The notice the company asks for beside its name (a trademark line), for the foot of its pages; null with none, and
 * when the page's own text holds the same words: no page says them twice.
 */
export function legalNoticeOf(notice: string | null | undefined, shown = ''): string | null {
  const words = notice?.trim();
  return words && !shown.includes(words) ? words : null;
}

/** The notice every page of a company carries. */
export const notOfficialWordsOf = (company: string): string =>
  `Not an official ${company} page. Built from public sources.`;

/**
 * The positions with no plan, as the quiet line names them: "frontend, machine learning or data engineer" for
 * "Frontend engineer", "Machine learning engineer" and "Data engineer" (a last word they all end with is said once).
 */
export function leftOutWordsOf(positions: readonly string[]): string | null {
  const names = positions.map((one) => one.trim()).filter(Boolean);
  if (!names.length) return null;
  const words = names.map((name) => name.split(/\s+/));
  const last = words[0][words[0].length - 1];
  const shared = names.length > 1 && words.every((one) => one.length > 1 && one[one.length - 1] === last);
  const parts = words.map((one, index) =>
    inSentence(shared && index < words.length - 1 ? one.slice(0, -1).join(' ') : one.join(' ')),
  );
  return joinedWithAnd(parts, 'or');
}

/**
 * The quiet line under the plans: that one plan covers levels the sources do not tell apart (a plan of several levels,
 * named by them, with no names of the company's own for them; 'All levels' says it already), and which positions have
 * no plan and why. Null with neither.
 */
export function plansNoteOf(
  page: Pick<InterviewCompanyPageFieldsFragment, 'company' | 'positions' | 'leftOut'>,
): string | null {
  const shared = planCardsOf(page).filter(
    (plan) => !plan.allLevels && plan.levels.length > 1 && !planLevelNamesOf(plan),
  );
  const leftOut = leftOutWordsOf(page.leftOut);
  const together = !shared.length
    ? null
    : shared.every((plan) => plan.levels.length === 2)
      ? 'Where sources do not tell two levels apart, one plan covers both.'
      : 'Where sources do not tell levels apart, one plan covers them.';
  if (together && leftOut) return `${together} No plan for ${leftOut} yet.`;
  if (together) return together;
  if (leftOut) {
    return `No plan for ${leftOut} yet: public sources do not describe those interviews at ${page.company.name} well enough.`;
  }
  return null;
}

/** A fact's words under its heading: its value, then its note, as one text. */
export function factWordsOf(
  fact: Pick<InterviewFactFieldsFragment, 'value' | 'note'> & { key?: string },
): string | null {
  const process = fact.key ? processFactWordsOf({ key: fact.key, value: fact.value, note: fact.note }) : null;
  if (process) return process;
  const value = fact.value?.trim();
  const note = fact.note?.trim();
  if (value && note) return `${/[.!?:]$/.test(value) ? value : `${value}.`} ${note}`;
  return value || note || null;
}

/**
 * The line under "What <Company> looks for": how many of its values candidates report, and how many the company
 * states itself ("The four things candidates say Google looks for, and one thing Google states itself.").
 */
export function valuesLineOf(
  values: readonly Pick<InterviewFactFieldsFragment, 'basis'>[],
  company: string,
): string | null {
  const stated = values.filter((value) => statedByCompany(value.basis)).length;
  const reported = values.length - stated;
  const reportedWords =
    reported === 1 ? 'One thing candidates say' : `The ${numberWordsOf(reported)} things candidates say`;
  if (reported && stated) {
    const statedWords = stated === 1 ? 'one thing' : `${numberWordsOf(stated)} things`;
    return `${reportedWords} ${company} looks for, and ${statedWords} ${company} states itself.`;
  }
  if (reported) return `${reportedWords} ${company} looks for.`;
  if (stated) {
    return stated === 1
      ? `One thing ${company} states it looks for.`
      : `The ${numberWordsOf(stated)} things ${company} states it looks for.`;
  }
  return null;
}

/** The line on what the sources disagree on: "Sources disagree on 11 points, for example ..."; null with none. */
export function disagreementsWordsOf(
  disagreements: InterviewCompanyPageFieldsFragment['disagreements'],
): string | null {
  if (!disagreements || !(disagreements.count >= 1)) return null;
  const example = disagreements.example?.trim().replace(/[.!?]+$/, '');
  if (!example) return null;
  return disagreements.count === 1
    ? `Sources disagree on one point: ${example}.`
    : `Sources disagree on ${disagreements.count} points, for example ${example}.`;
}

/** The door to the company's own course: "A course of 14 lessons on how Google hires and what it looks for". */
export function courseLineOf(
  course: NonNullable<InterviewCompanyPageFieldsFragment['course']>,
  company: string,
  values: boolean,
): string {
  const size = course.lessons > 0 ? `A course of ${countWordsOf(course.lessons, 'lesson')}` : 'A course';
  return `${size} on how ${company} hires${values ? ' and what it looks for' : ''}`;
}

/** The line under "Courses for <Company>'s interviews": "5 courses in Learn that its plans use."; null with none. */
export const coursesLineOf = (courses: number): string | null =>
  courses > 0 ? `${countWordsOf(courses, 'course')} in Learn that its plans use.` : null;

/** The foot line's first part: "Facts from 21 public sources, written in our own words". */
export const factsFromWordsOf = (sources: number): string =>
  sources > 0
    ? `Facts from ${countWordsOf(sources, 'public source')}, written in our own words`
    : 'Facts written in our own words';

/**
 * The person's plans in progress at this company, the one worked on last first, from their read of
 * `/api/me/interviews/home`. Anything that is not such a read is none.
 */
export function myPlansAtOf(home: unknown, company: string): InterviewPlanRowFieldsFragment[] {
  const plans = (home as { plans?: unknown } | null | undefined)?.plans;
  if (!Array.isArray(plans)) return [];
  return plans.filter(
    (row): row is InterviewPlanRowFieldsFragment =>
      !!row &&
      typeof row === 'object' &&
      row.state === 'in_progress' &&
      row.plan?.company?.slug === company &&
      typeof row.plan.slug === 'string' &&
      typeof row.plan.name === 'string' &&
      typeof row.plan.roundCount === 'number' &&
      Array.isArray(row.rounds),
  );
}

/** A round's mark in the box: passed, the one the person is in ("You are here"), or still to come. */
export type RoundMark = 'done' | 'here' | 'ahead';

/**
 * The plan's rounds as marks, in order: the round "You are here" points to, then every round passed (out of order
 * too: nothing is locked), and the rest still to come.
 */
export const roundMarksOf = (row: Pick<InterviewPlanRowFieldsFragment, 'rounds' | 'here'>): RoundMark[] =>
  row.rounds.map((round, index) => (index + 1 === row.here ? 'here' : round.state === 'done' ? 'done' : 'ahead'));

/** Where the person stands in a plan, as its mark says it: "round 3 of 5"; null when the read gives no round. */
export function roundOfWordsOf(row: Pick<InterviewPlanRowFieldsFragment, 'here' | 'plan'>): string | null {
  const of = row.plan.roundCount;
  return typeof row.here === 'number' && row.here > 0 && of >= row.here ? `round ${row.here} of ${of}` : null;
}
