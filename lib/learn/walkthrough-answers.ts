import type {
  LearnWalkthroughAnswerFieldsFragment,
  LearnWalkthroughQuestionFieldsFragment,
} from './graphql/walkthrough.generated';

const ORDINALS = ['first', 'second', 'third', 'fourth', 'fifth'];

/** How a person got to the right answer: "on the first try", "on the second try", "after 7 tries". */
export const triesWordsOf = (tries: number): string =>
  tries >= 1 && tries <= ORDINALS.length ? `on the ${ORDINALS[tries - 1]} try` : `after ${tries} tries`;

/** "3 on the first try, 1 on the second": the answers counted by tries, fewest first. */
export function triesSummaryOf(answers: readonly LearnWalkthroughAnswerFieldsFragment[]): string {
  const counts = new Map<number, number>();
  for (const { tries } of answers) counts.set(tries, (counts.get(tries) ?? 0) + 1);
  const groups = [...counts.entries()].sort(([a], [b]) => a - b);
  return groups
    .map(([tries, count], index) => {
      const words = triesWordsOf(tries);
      // The first group says "try"; the next ones are read with it ("1 on the second").
      return `${count} ${index && tries <= ORDINALS.length ? words.replace(/ try$/, '') : words}`;
    })
    .join(', ');
}

/** The tries one question took, from a person's answers; null when it is not among them. */
export const triesOf = (answers: readonly LearnWalkthroughAnswerFieldsFragment[], question: string): number | null =>
  answers.find((answer) => answer.question === question)?.tries ?? null;

/** "4 questions", "1 question". */
export const questionsWordsOf = (count: number) => `${count} question${count === 1 ? '' : 's'}`;

/** Whether two GitHub logins are the same person's: GitHub's names are not case-sensitive. */
export const sameLogin = (a: string | null | undefined, b: string | null | undefined) =>
  !!a && !!b && a.toLowerCase() === b.toLowerCase();

const ANSWERED_ON = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

/** "24 Nov 2026", the day a person answered; null for a date that does not read. */
export function answeredDateOf(at: string | null): string | null {
  if (!at) return null;
  const date = new Date(at);
  return Number.isNaN(date.getTime()) ? null : ANSWERED_ON.format(date);
}

/** The reasons a question's right options give, said once each. */
export const rightWhyOf = (question: LearnWalkthroughQuestionFieldsFragment): string =>
  [...new Set(question.options.filter((option) => option.right).map((option) => option.why.trim()))]
    .filter(Boolean)
    .join(' ');
