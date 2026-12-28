import type { IssueClass } from '@/types/generated/graphql';

/** The word of each class an issue can have; `OTHER` has none. */
const CLASS_WORDS = {
  SECURITY: 'Security',
  BUG: 'Bug',
  IMPROVEMENT: 'Improvement',
  DOCS: 'Docs',
  TESTS: 'Tests',
  OTHER: null,
} as const satisfies Record<IssueClass, string | null>;

export type IssueClassWord = NonNullable<(typeof CLASS_WORDS)[IssueClass]>;

const isKnownClass = (issueClass: string): issueClass is IssueClass => Object.hasOwn(CLASS_WORDS, issueClass);

/**
 * The one word an issue shows for the kind of work it is: its class's in place of its kind's. Without a class, or with
 * one this site does not know yet, the kind's word as given (null: none); with `OTHER`, no word, not the kind's either.
 */
export function issueWordOf<Kind extends string>(
  issueClass: string | null | undefined,
  kindWord: Kind | null,
): IssueClassWord | Kind | null {
  return issueClass && isKnownClass(issueClass) ? CLASS_WORDS[issueClass] : kindWord;
}

/** "Score 62". */
export const issueScoreTextOf = (value: number): string => `Score ${value}`;

const POINTS = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

/** What a line adds to the score or takes from it: "+66.5", "−4.25"; "0" for nothing. */
export function pointsTextOf(points: number): string {
  const text = POINTS.format(Math.abs(points));
  if (text === '0') return text;
  return `${points > 0 ? '+' : '−'}${text}`;
}
