import type { InterviewItem, InterviewRound } from './types';

/*
 * What a round with no item of its own says. A plan gives each lesson group and project once, in the first round that
 * has it, whatever that round's kind. So a later round of a kind holds no item when an earlier round of the same kind
 * already gave them, and it names that round. A round that lost its items to an earlier round of another kind cannot
 * be told apart from one with nothing behind it, so with no earlier round of its kind it says only what is true of
 * both: it has no lessons of its own yet. Pure: the plan's page, its Markdown copy and their specs read the same
 * answers.
 */

/** A round as this needs it: its number as the page shows it, its kind, its title and its items. */
export type RoundOfPlan = Pick<InterviewRound, 'number' | 'kind' | 'title' | 'items'>;

/** The words of a round with no item, when no earlier round of its kind has items. */
export const NO_LESSONS_OF_ITS_OWN = 'This round has no lessons of its own yet.';

/**
 * What a round with no item says: `earlier`, prepare with what an earlier round of the same kind holds (`lead`, then
 * that round, named by its number and title); `own`, it has no lessons of its own yet.
 */
export type EmptyRoundNote =
  | { kind: 'earlier'; lead: string; round: Pick<InterviewRound, 'number' | 'title'> }
  | { kind: 'own' };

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
  if (!earlier) return { kind: 'own' };
  return {
    kind: 'earlier',
    lead: `Prepare with ${heldWordsOf(earlier.items)} of`,
    round: { number: earlier.number, title: earlier.title },
  };
}

/** An earlier round named in a sentence, its title on one line: "round 3, Technical screen", or "round 3". */
export function earlierRoundWordsOf(round: Pick<InterviewRound, 'number' | 'title'>): string {
  const title = (round.title ?? '').replace(/\s+/g, ' ').trim();
  return title ? `round ${round.number}, ${title}` : `round ${round.number}`;
}

/**
 * A round's note as one sentence: "Prepare with the lessons of round 3, Technical screen.", or "This round has no
 * lessons of its own yet."
 */
export const emptyRoundTextOf = (note: EmptyRoundNote): string =>
  note.kind === 'own' ? NO_LESSONS_OF_ITS_OWN : `${note.lead} ${earlierRoundWordsOf(note.round)}.`;
