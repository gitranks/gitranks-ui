import { inSentence, joinedWithAnd } from './company';
import type {
  InterviewCompanyPageFieldsFragment,
  InterviewPlanCardFieldsFragment,
  InterviewsHomeFieldsFragment,
} from './graphql/public.generated';
import type { InterviewPlanPage } from './plan-page';
import { dayWordsOf } from './sources';
import { clipText } from '@/lib/seo/clip-text';
import { RESULT_TITLE_MAX } from '@/lib/seo/result-title';
import { lineSentence } from '@/lib/text/words';

/*
 * What Interviews' pages are called, in the words people search with: "<Company> interview process", "<Company>
 * <job> interview", "rounds". A page's title in the results, its heading and its description all come from here, each
 * made of the page's own facts, so none promises what the page does not hold (never the questions a company asks).
 * Pure.
 */

/** The longest description a results page shows whole. */
export const RESULT_DESCRIPTION_MAX = 158;

type PlanNamed = Pick<InterviewPlanCardFieldsFragment, 'name' | 'levels'> & { position: { name: string } };

const LEVELS = ['entry', 'mid', 'senior', 'staff', 'principal'];
/** The levels in a few words, "mid to staff", for a title the whole words make too long; null when one is left out. */
function levelRangeOf(levels: readonly string[]): string | null {
  const at = levels.map((level) => LEVELS.indexOf(level)).sort((a, b) => a - b);
  const whole = at.length > 1 && at[0] >= 0 && at[at.length - 1] - at[0] === at.length - 1;
  return whole ? `${LEVELS[at[0]]} to ${LEVELS[at[at.length - 1]]}` : null;
}

/** A plan's job inside a sentence, and what stands after "interview": where, or which team ("India", "Oracle Health"). */
function jobOf(plan: PlanNamed, short = false): { job: string; place: string | null } {
  const name = plan.name.replace(/\s+/g, ' ').trim();
  // "Software engineer, mid level and senior": the level follows the position's whole name, and is said before it.
  const position = plan.position.name.trim();
  const after = `${position}, `;
  const level = name.startsWith(after) ? name.slice(after.length) : null;
  const said = level && ((short ? levelRangeOf(plan.levels) : null) ?? inSentence(level));
  const [base, ...rest] = (level ? position : name).split(', ');
  const place = rest.join(', ') || null;
  return { job: said ? `${said} ${inSentence(base)}` : inSentence(base), place };
}

/** "Northwind senior software engineer interview", "Northwind software engineer interview, India". */
export function planInterviewWordsOf(plan: PlanNamed & { company: { name: string } }, short = false): string {
  const { job, place } = jobOf(plan, short);
  return `${plan.company.name.trim()} ${job} interview${place ? `, ${place}` : ''}`;
}

/** "Northwind interview process". */
export const companyInterviewWordsOf = (company: { name: string }): string =>
  `${company.name.trim()} interview process`;

/** The words with the first ending a results page shows whole; the words alone when none fits. */
const endedToFit = (words: string, endings: readonly string[]): string =>
  words + (endings.find((ending) => words.length + ending.length <= RESULT_TITLE_MAX) ?? '');

/** A plan's title: "Northwind data engineer interview: 4 rounds and topics", as much of it as fits. */
export function planTitleOf(
  plan: PlanNamed & Pick<InterviewPlanPage, 'company' | 'rounds'> & { roundCount: number },
): string {
  const rounds = plan.roundCount > 1 ? `${plan.roundCount} rounds` : null;
  // The topics are the lessons and projects its rounds offer: a plan with none has no topics to speak of.
  const topics = plan.rounds.some((round) => round.items.length > 0);
  const endings = [rounds && topics ? `: ${rounds} and topics` : null, rounds ? `: ${rounds}` : null].filter(
    (ending): ending is string => !!ending,
  );
  const words = planInterviewWordsOf(plan);
  return endedToFit(words.length > RESULT_TITLE_MAX ? planInterviewWordsOf(plan, true) : words, endings);
}

/** A company's title: "Northwind interview process: rounds by role". */
export const companyTitleOf = (page: Pick<InterviewCompanyPageFieldsFragment, 'company' | 'positions'>): string =>
  endedToFit(
    companyInterviewWordsOf(page.company),
    page.positions.length > 1 ? [': rounds by role', ': rounds'] : [': rounds'],
  );

/** Interviews home's heading and title: "Software engineer interview process at 92 companies". */
export function homeTitleOf(home: Pick<InterviewsHomeFieldsFragment, 'companies'>): string {
  const companies = home.companies.filter((card) =>
    card.plans.some((plan) => /^software engineer\b/i.test(plan.position.name)),
  ).length;
  return companies > 1
    ? `Software engineer interview process at ${companies} companies`
    : 'Software engineer interview process by company';
}

/** Interviews home's description: the first companies by name, how many more, what a plan holds. */
export function homeDescriptionOf(home: Pick<InterviewsHomeFieldsFragment, 'companies' | 'top'>): string | null {
  const top = home.top.map((company) => company.name.trim()).slice(0, 3);
  const more = home.companies.length - top.length;
  if (top.length < 3 || more < 2) return null;
  return `The interview rounds at ${top.join(', ')} and ${more} more companies: what each round checks, and lessons to prepare. From public sources.`;
}

/** A description of whole sentences: the longest `first` that fits, then each of `rest` that still does, then `last`. */
function describedToFit(first: readonly string[], rest: readonly (string | null)[], last: string): string {
  const fits = (words: string) => words.length + 1 + last.length <= RESULT_DESCRIPTION_MAX;
  let said = first.find(fits) ?? '';
  for (const sentence of rest) {
    const longer = `${said} ${sentence ?? ''}`.trim();
    if (sentence && fits(longer)) said = longer;
  }
  return clipText(`${said} ${last}`.trim(), RESULT_DESCRIPTION_MAX);
}

/** The names in one line, the first `shown` of them and then how many more: "a, b and 3 more". */
function firstNamesOf(names: readonly string[], shown: number, more = 'more'): string {
  const left = names.length - shown;
  return joinedWithAnd(left > 1 ? [...names.slice(0, shown), `${left} ${more}`] : names);
}

const notOfficialOf = (company: string) => `Not an official ${company.trim()} page.`;
const publicSourcesOf = (count: number, checkedAt: string): string | null => {
  if (count < 1) return null;
  const checked = dayWordsOf(checkedAt);
  return `From ${count} public ${count === 1 ? 'source' : 'sources'}${checked ? `, checked ${checked}` : ''}.`;
};

/** First words of a round's title that are names, though written as plain words. */
const NAMES = new Set([
  'Android',
  'Codility',
  'Google',
  'Googleyness',
  'Java',
  'Karat',
  'Linux',
  'Maki',
  'Python',
  'React',
  'Superday',
  'Xpresso',
]);
const isName = (word: string) => NAMES.has(word) || /\p{Ll}\p{Lu}/u.test(word);

/** A round's title inside a sentence: a name keeps its capital ("HackerRank", "Karat", "Bar Raiser", "Super Day"). */
function roundInSentence(title: string): string {
  const words = title.replace(/\s+/g, ' ').trim();
  const [first = '', second = ''] = words.split(' ');
  const named = isName(first) || (/^\p{Lu}\p{Ll}+$/u.test(second) && !isName(second));
  return named ? words : inSentence(words);
}

/** A plan's description: its first rounds by name, what the page says of each, how many sources, the notice. */
export function planDescriptionOf(
  plan: Pick<InterviewPlanPage, 'company' | 'rounds' | 'sources' | 'checkedAt' | 'line'>,
): string {
  const titles = plan.rounds.map((round) => roundInSentence(round.title)).filter(Boolean);
  const each = [
    plan.rounds.some((round) => round.checks?.trim()) ? 'What each checks' : null,
    plan.rounds.some((round) => round.items.length > 0) ? 'lessons to prepare' : null,
  ].filter((part): part is string => !!part);
  const first = titles.length
    ? [3, 2, 1].map((shown) => `The rounds: ${firstNamesOf(titles, shown)}.`)
    : [lineSentence(plan.line)];
  return describedToFit(
    first,
    [each.length === 2 ? `${joinedWithAnd(each)}.` : null, publicSourcesOf(plan.sources.length, plan.checkedAt)],
    notOfficialOf(plan.company.name),
  );
}

/** A company's description: the jobs it has plans for, what a plan holds, how many sources, the notice. */
export function companyDescriptionOf(
  page: Pick<InterviewCompanyPageFieldsFragment, 'company' | 'positions' | 'sources' | 'checkedAt' | 'line'>,
): string {
  // "Software engineer, India" is one job of a list: "software engineer (India)".
  const jobs = page.positions
    .filter((one) => one.plans.length > 0)
    .map((one) => inSentence(one.position.name.trim()).replace(/, (.+)$/, ' ($1)'));
  const first = jobs.length
    ? // Two long names that do not fit together: how many jobs, by no name.
      [firstNamesOf(jobs, 2, 'more jobs'), firstNamesOf(jobs, 1, 'more jobs'), `${jobs.length} jobs`].map(
        (named) => `${companyInterviewWordsOf(page.company)}: the rounds for ${named}, and what each checks.`,
      )
    : [lineSentence(page.line)];
  return describedToFit(
    first,
    [publicSourcesOf(page.sources.length, page.checkedAt)],
    notOfficialOf(page.company.name),
  );
}
