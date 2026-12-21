import type { LearnIssueLesson } from './issues.types';
import type { LessonBlock } from '@/lib/course-kit/blocks/block.types';

/*
 * A fix's walkthrough as its pages read it: the questions about one fix, one a part, each with its key on the public
 * page. The shapes are here; `walkthrough-read.ts` and `walkthrough-blocks.ts` read them from the API's answer (each
 * defensively: a read of another shape is null, so the page says it is not here instead of breaking),
 * `walkthrough-player.ts` has the question as the player's answer part takes it, and `walkthrough-answers.ts` the words
 * of the answers page. None needs a screen. Words: "Fix walkthrough", never "story" or "lesson".
 */

/** An option with its key: right or not, and why. */
export type WalkthroughOption = { id: string; text: string; right: boolean; why: string };
/** A part's one question: one answer (`single`) or several (`multi`), its options in the order the API gives them. */
export type WalkthroughQuestion = { id: string; multi: boolean; prompt: string; options: WalkthroughOption[] };
/** One part of the change: its heading, its blocks (text, code, a diff, a diagram, a table), its question. */
export type WalkthroughPart = { id: string; heading: string; blocks: LessonBlock[]; question: WalkthroughQuestion };

/** A fix's public walkthrough: the pull request, who fixed it, the lesson it used, its parts. */
export type Walkthrough = {
  /** `owner/name`. */
  repo: string;
  issueNumber: number;
  /** The pull request's number. */
  number: number;
  title: string;
  language: string | null;
  fixer: string;
  /** The walkthrough's own version: the one a pass names. */
  version: number;
  lesson: LearnIssueLesson | null;
  parts: WalkthroughPart[];
};

/** How many tries a question of a person's answers took: all the page ever shows of a pick. */
export type WalkthroughAnswer = { question: string; tries: number };

/**
 * A person's answers. `shared: false` with no walkthrough and no answers: the fixer keeps theirs private (or the
 * walkthrough is held), as everyone but the fixer reads them.
 */
export type WalkthroughAnswers = {
  login: string;
  passedAt: string | null;
  shared: boolean;
  readers: number | null;
  walkthrough: Walkthrough | null;
  answers: WalkthroughAnswer[] | null;
};

/** Where a fix's address leads: live, taken down, answers not shared, or nothing there. */
export type FixAddressState = 'LIVE' | 'REMOVED' | 'PRIVATE' | 'MISSING';
export type FixAddress = {
  state: FixAddressState;
  owner: string | null;
  repo: string | null;
  number: number | null;
  login: string | null;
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
