import type { InterviewItem, InterviewRound } from './types';

/*
 * What a round with no item of its own says. A plan gives a kind of round its lessons and projects once, on the first
 * round of that kind; a later round of the same kind holds no item and is prepared for with the earlier round's. Only
 * a round with no such earlier round has nothing to prepare with us yet. Pure: the plan's page, its Markdown copy and
 * their specs read the same answers.
 */

/** A round as this needs it: its number as the page shows it, its kind, its title and its items. */
export type RoundOfPlan = Pick<InterviewRound, 'number' | 'kind' | 'title' | 'items'>;

/** The words of a round with nothing to prepare with us, and no earlier round of its kind that has something. */
export const NOTHING_TO_PREPARE = 'Nothing to prepare with us for this round yet.';

/**
 * What an empty round says: `earlier`, prepare with what an earlier round of the same kind holds (`lead`, then that
 * round, named by its number and title); `nothing`, nothing to prepare with us yet. Null for a round with items.
 */
export type EmptyRoundNote =
  | { kind: 'earlier'; lead: string; round: Pick<InterviewRound, 'number' | 'title'> }
  | { kind: 'nothing' };

/**
 * The earlier round of the same kind that holds items, the first one, for a round with no item; null for a round with
 * items of its own, a round whose kind no earlier round with items shares, and a round of no kind. Never the round
 * itself, never a later round.
 */
export function earlierRoundOf<T extends RoundOfPlan>(rounds: readonly T[], round: RoundOfPlan): T | null {
  if (round.items.length || !round.kind?.trim()) return null;
  return rounds.find((one) => one.number < round.number && one.kind === round.kind && one.items.length > 0) ?? null;
}

/** What a round holds, as the sentence names it: "the lessons", "the project", "the lessons and the projects". */
function heldWordsOf(items: readonly InterviewItem[]): string {
  const lessons = items.some((item) => item.type === 'lessons');
  const projects = items.filter((item) => item.type === 'project').length;
  const built = projects === 1 ? 'the project' : 'the projects';
  if (!projects) return 'the lessons';
  return lessons ? `the lessons and ${built}` : built;
}

/** What a round with no item says, from the plan's rounds; null for a round with items. */
export function emptyRoundNoteOf(rounds: readonly RoundOfPlan[], round: RoundOfPlan): EmptyRoundNote | null {
  if (round.items.length) return null;
  const earlier = earlierRoundOf(rounds, round);
  if (!earlier) return { kind: 'nothing' };
  return {
    kind: 'earlier',
    lead: `Prepare with ${heldWordsOf(earlier.items)} of`,
    round: { number: earlier.number, title: earlier.title },
  };
}

/** An earlier round named in a sentence: "round 3, Technical screen", or "round 3" with no title. */
export const earlierRoundWordsOf = (round: Pick<InterviewRound, 'number' | 'title'>): string =>
  round.title?.trim() ? `round ${round.number}, ${round.title.trim()}` : `round ${round.number}`;

/**
 * What a round with no item says, as one sentence: "Prepare with the lessons of round 3, Technical screen.", or
 * "Nothing to prepare with us for this round yet."; null for a round with items.
 */
export function emptyRoundTextOf(rounds: readonly RoundOfPlan[], round: RoundOfPlan): string | null {
  const note = emptyRoundNoteOf(rounds, round);
  if (!note) return null;
  if (note.kind === 'nothing') return NOTHING_TO_PREPARE;
  return `${note.lead} ${earlierRoundWordsOf(note.round)}.`;
}
