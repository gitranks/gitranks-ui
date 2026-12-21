import { type LearnAnswerState, pickCountOf } from '@/lib/course-kit/learn-answer';
import {
  againNoteOf,
  EXTRA_NOTE,
  isChoice,
  type LearnPicked,
  type LearnQuestion,
  MISSED_NOTE,
  OUT_OF_ORDER_NOTE,
  openNoteOf,
  optionsOf,
  orderItemsOf,
  rightOf,
} from '@/lib/course-kit/learn-question';
import type { LearnQuestionType } from '@/types/generated/graphql';

/**
 * The answer part's rules: what differs between the places that ask, how an option is marked, what the status slot
 * says, and the line of keys. Pure.
 */

/** What differs between the places that ask: the extra choice, whether a verdict shows, the button's words. */
export type AnswerPartPlace = {
  /** "I don't know" on the check, "I don't remember" on the review; none on a lesson. */
  extra?: string;
  /** Whether a verdict shows: a lesson and the review give one, the check does not. */
  verdict: boolean;
  /** The main button before the answer ("Check", "Next question") and once it is done ("Next: Hash maps"). */
  labels: { check: string; done: string };
  /** The extra choice answers in one press, as the review's "I don't remember" does; otherwise it is picked, then sent. */
  extraAnswers?: boolean;
  /** What the status slot says before an answer, in place of the kind's own words; `extra`, the extra choice picked. */
  note?: (type: LearnQuestionType, picked: LearnPicked | null, extra: boolean) => string;
  /** Draw the question's code in the card: a place with no lesson beside it (the review, the check). */
  withCode?: boolean;
};

/** How an option is marked: picked; right or crossed out by a verdict; or set aside once the answer is done. */
export type OptionMark = 'plain' | 'picked' | 'right' | 'wrong' | 'rest';

export const isPicked = (state: LearnAnswerState, index: number) =>
  Array.isArray(state.picked) ? (state.picked as unknown[]).includes(index) : state.picked === index;

/**
 * An option's mark. Before the answer is done: picked or not, and crossed out once a pick showed it wrong. Once done:
 * the right ones marked right (when the key is known), a wrong pick crossed out, the rest set aside. A wrong pick
 * that may be tried again never shows which one is right.
 */
export function optionMarkOf(state: LearnAnswerState, index: number, language: string | null): OptionMark {
  if (state.struck.includes(index)) return 'wrong';
  if (state.phase !== 'done') return isPicked(state, index) ? 'picked' : 'plain';
  const right = state.key ? rightOf(state.key, language) : null;
  if (right?.kind === 'options') {
    if (right.indexes.includes(index)) return 'right';
    return isPicked(state, index) ? 'wrong' : 'rest';
  }
  return isPicked(state, index) ? 'picked' : 'rest';
}

/** How myth or fact is marked, as an option is. */
export function mythMarkOf(state: LearnAnswerState, choice: 'myth' | 'fact', language: string | null): OptionMark {
  if (state.phase !== 'done') return state.picked === choice ? 'picked' : 'plain';
  const right = state.key ? rightOf(state.key, language) : null;
  if (right?.kind === 'myth') {
    if (right.answer === choice) return 'right';
    return state.picked === choice ? 'wrong' : 'rest';
  }
  return state.picked === choice ? 'picked' : 'rest';
}

/** What the status slot says, from the answer's state: its tone, a bold lead, and the text after it. */
export function statusOf(
  type: LearnQuestionType,
  state: LearnAnswerState,
  place: Pick<AnswerPartPlace, 'note'>,
): { tone: 'neutral' | 'wrong' | 'right'; lead: string | null; text: string | null } {
  if (state.failed) return { tone: 'wrong', lead: 'Not sent.', text: 'Your answer did not reach us. Try again.' };
  if (state.phase === 'sending') return { tone: 'neutral', lead: null, text: 'Sending your answer…' };
  const shown = state.shown;
  if (state.phase === 'done' && shown) {
    if (shown.extra) return { tone: 'neutral', lead: null, text: shown.why ?? EXTRA_NOTE };
    if (shown.right) return { tone: 'right', lead: 'Right.', text: shown.why };
    return { tone: 'wrong', lead: 'Not quite.', text: shown.why };
  }
  if (state.phase === 'open' && shown && !shown.right) {
    const why = shown.why ?? (shown.missed ? MISSED_NOTE : type === 'PUT_IN_ORDER' ? OUT_OF_ORDER_NOTE : null);
    return { tone: 'wrong', lead: 'Not quite.', text: [why, againNoteOf(type)].filter(Boolean).join(' ') };
  }
  return {
    tone: 'neutral',
    lead: null,
    text: place.note?.(type, state.picked, state.extra) ?? openNoteOf(type, state.picked),
  };
}

/** One group of the line of keys: its keys, then what they do. */
export type KeyLineItem = { keys: string[]; does: string };

/** The keys of a number of things, 1 to 9 at most: each one up to four, else the first, an ellipsis, and the last. */
const numberKeysOf = (all: number) => {
  const count = Math.min(9, all);
  return count <= 4 ? Array.from({ length: count }, (_, index) => String(index + 1)) : ['1', '…', String(count)];
};

/** The line of keys for a question in its state: what picks, the extra choice, and the main key. */
export function keyLineOf(
  question: LearnQuestion,
  state: LearnAnswerState,
  place: Pick<AnswerPartPlace, 'extra' | 'verdict'>,
  language: string | null,
): KeyLineItem[] {
  const next = state.phase === 'done' || !place.verdict || question.type === 'MYTH_OR_FACT';
  const main: KeyLineItem = { keys: ['⏎'], does: next ? 'next' : 'check' };
  if (state.phase === 'done') return [main];
  const items: KeyLineItem[] = [];
  if (isChoice(question.type)) {
    const count = optionsOf(question).length;
    items.push({ keys: numberKeysOf(count), does: question.type === 'PICK_ALL' ? 'pick or unpick' : 'pick' });
  } else if (question.type === 'PICK_LINE') {
    items.push({ keys: numberKeysOf(pickCountOf(question, language)), does: 'pick a line' });
  } else if (question.type === 'PUT_IN_ORDER') {
    items.push({ keys: numberKeysOf(orderItemsOf(question).length), does: 'pick a row' });
    items.push({ keys: ['↑', '↓'], does: 'move it' });
  } else {
    items.push({ keys: ['M'], does: 'myth' }, { keys: ['F'], does: 'fact' });
  }
  if (place.extra) items.push({ keys: ['0'], does: place.extra });
  return [...items, main];
}
