import type {
  LearnFixMineFieldsFragment,
  LearnWalkthroughAnswerFieldsFragment,
  LearnWalkthroughAnswersFieldsFragment,
  LearnWalkthroughFieldsFragment,
  LearnWalkthroughPartFieldsFragment,
  LearnWalkthroughQuestionFieldsFragment,
} from './graphql/walkthrough.generated';
import { issueLessonOf, shownCountOf } from './issues-read';
import { walkthroughBlocksOf } from './walkthrough-blocks';
import type { LessonBlock } from '@/types/generated/graphql';

/*
 * A fix's walkthrough as its pages read it: the questions about one fix, one a part, each with its key on the public
 * page. A part's blocks are data, read by `walkthrough-blocks.ts`; `walkthrough-player.ts` has the question as the
 * player's answer part takes it, and `walkthrough-answers.ts` the words of the answers page. None needs a screen. A
 * walkthrough that cannot be asked is null, so the page says it is not here. Words: "Fix walkthrough", never "story" or
 * "lesson".
 */

/** One part of the change, its blocks as the shared block renderer draws them. */
export type WalkthroughPart = Omit<LearnWalkthroughPartFieldsFragment, 'blocks'> & { blocks: LessonBlock[] };

/** A fix's public walkthrough. */
export type Walkthrough = Omit<LearnWalkthroughFieldsFragment, 'parts'> & { parts: WalkthroughPart[] };

/** A person's answers. `shared: false` with no walkthrough and no answers: kept private from who reads them. */
export type WalkthroughAnswers = {
  login: string;
  passedAt: string | null;
  shared: boolean;
  readers: number | null;
  walkthrough: Walkthrough | null;
  answers: LearnWalkthroughAnswerFieldsFragment[] | null;
};

/** The signed-in person's side of a fix, as these pages read it. */
export type FixMine = {
  /** They made the fix. */
  fixer: boolean;
  /** Their own walkthrough is held while reports are looked at: true for the fixer alone. */
  held: boolean;
  /** When they passed this walkthrough; null while they have not. */
  passedAt: string | null;
  /** The mask id of the first similar issue of their list, best match first; null with none. */
  similar: string | null;
};

/** A question can be asked: two options at least, one of them right. */
const canBeAsked = ({ options }: LearnWalkthroughQuestionFieldsFragment) =>
  options.length >= 2 && options.some((option) => option.right);

/** A public walkthrough; null for none, one with no part, or one with a question that cannot be asked. */
export function walkthroughOf(read: LearnWalkthroughFieldsFragment | null | undefined): Walkthrough | null {
  if (!read?.repo || !read.fixer || !read.parts.length) return null;
  if (!read.parts.every((part) => canBeAsked(part.question))) return null;
  return {
    ...read,
    lesson: issueLessonOf(read.lesson),
    parts: read.parts.map((part) => ({ ...part, blocks: walkthroughBlocksOf(part.blocks) })),
  };
}

/**
 * A person's answers; null for none. Answers come with their walkthrough: shared ones as everyone reads them, and the
 * fixer's own (`own`) shared or not. Answers with nothing to show read as kept private, so the page never draws an
 * empty answers page.
 */
export function walkthroughAnswersOf(
  read: LearnWalkthroughAnswersFieldsFragment | null | undefined,
  { own = false }: { own?: boolean } = {},
): WalkthroughAnswers | null {
  if (!read?.login) return null;
  const walkthrough = walkthroughOf(read.walkthrough);
  const answers = read.answers?.filter((answer) => answer.tries > 0);
  const shown = (read.shared || own) && walkthrough && answers ? { walkthrough, answers } : null;
  return {
    login: read.login,
    passedAt: read.passedAt ?? null,
    shared: read.shared && (own || !!shown),
    readers: shownCountOf(read.readers),
    walkthrough: shown?.walkthrough ?? null,
    answers: shown?.answers ?? null,
  };
}

/** The person's side of a fix; null for none (signed out, or Learn not open to them). */
export function fixMineOf(read: LearnFixMineFieldsFragment | null | undefined): FixMine | null {
  if (!read) return null;
  return {
    fixer: read.fixer,
    held: read.fixer && read.walkthroughHeld,
    passedAt: read.passedAt ?? null,
    similar: read.similar[0]?.issue.issue.id ?? null,
  };
}
