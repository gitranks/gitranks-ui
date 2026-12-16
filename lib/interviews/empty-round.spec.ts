import { describe, expect, it } from 'vitest';

import { northwindWithRepeatedRound, rateLimiter, tallgrassSrePlan } from './__fixtures__/plans';
import {
  earlierRoundOf,
  emptyRoundNoteOf,
  emptyRoundTextOf,
  NO_LESSONS_OF_ITS_OWN,
  type RoundOfPlan,
} from './empty-round';
import type { InterviewItem } from './types';

const graphs: InterviewItem = {
  type: 'lessons',
  key: 'algorithms/graphs',
  course: { slug: 'algorithms', name: 'Algorithms and data structures' },
  group: { slug: 'graphs', name: 'Graphs' },
  lessons: 11,
  first: 'what-a-graph-is',
};

const round = (number: number, kind: string, title: string, items: InterviewItem[] = []): RoundOfPlan => ({
  number,
  kind,
  title,
  items,
});

/** The sentence a round says, from the plan's rounds; null for a round with items. */
const textOf = (rounds: readonly RoundOfPlan[], one: RoundOfPlan) => {
  const note = emptyRoundNoteOf(rounds, one);
  return note ? emptyRoundTextOf(note) : null;
};

describe('a round with no item of its own', () => {
  it('names the earlier round of its kind that holds its lessons', () => {
    const rounds = northwindWithRepeatedRound.rounds;
    const repeated = rounds[5];
    expect(earlierRoundOf(rounds, repeated)?.number).toBe(3);
    expect(emptyRoundNoteOf(rounds, repeated)).toEqual({
      kind: 'earlier',
      lead: 'Prepare with the lessons of',
      round: { number: 3, title: 'Coding interviews' },
    });
    expect(textOf(rounds, repeated)).toBe('Prepare with the lessons of round 3, Coding interviews.');
  });

  it('says it has no lessons of its own yet when no earlier round shares its kind', () => {
    const rounds = tallgrassSrePlan.rounds;
    expect(earlierRoundOf(rounds, rounds[1])).toBeNull();
    expect(emptyRoundNoteOf(rounds, rounds[1])).toEqual({ kind: 'own' });
    expect(textOf(rounds, rounds[1])).toBe(NO_LESSONS_OF_ITS_OWN);
    expect(NO_LESSONS_OF_ITS_OWN).toBe('This round has no lessons of its own yet.');
  });

  it('says the same when its items stand on an earlier round of another kind, which the page cannot see', () => {
    const rounds = [
      round(1, 'hiring_manager', 'Hiring manager call', [graphs]),
      round(2, 'recruiter_call', 'Recruiter call'),
    ];
    expect(textOf(rounds, rounds[1])).toBe(NO_LESSONS_OF_ITS_OWN);
  });

  it('of two earlier rounds of its kind, names the one that has items', () => {
    const rounds = [
      round(1, 'recruiter_call', 'Recruiter call', [graphs]),
      round(2, 'live_coding', 'Phone screen'),
      round(3, 'live_coding', 'Technical screen', [graphs]),
      round(4, 'system_design', 'System design', [rateLimiter]),
      round(5, 'live_coding', 'Onsite coding interview'),
    ];
    expect(earlierRoundOf(rounds, rounds[4])?.number).toBe(3);
    expect(textOf(rounds, rounds[4])).toBe('Prepare with the lessons of round 3, Technical screen.');
  });

  it('of two earlier rounds of its kind that both have items, names the first', () => {
    const rounds = [
      round(1, 'live_coding', 'Phone screen', [graphs]),
      round(2, 'live_coding', 'Technical screen', [rateLimiter]),
      round(3, 'live_coding', 'Onsite coding interview'),
    ];
    expect(earlierRoundOf(rounds, rounds[2])?.number).toBe(1);
    expect(textOf(rounds, rounds[2])).toBe('Prepare with the lessons of round 1, Phone screen.');
  });

  it('never points to itself or to a later round: a first round that is empty has no lessons of its own', () => {
    const rounds = [round(1, 'live_coding', 'Phone screen'), round(2, 'live_coding', 'Technical screen', [graphs])];
    expect(earlierRoundOf(rounds, rounds[0])).toBeNull();
    expect(textOf(rounds, rounds[0])).toBe(NO_LESSONS_OF_ITS_OWN);
  });

  it('names what the earlier round holds: the project, the projects, the lessons and the project', () => {
    const second = rateLimiter.type === 'project' ? { ...rateLimiter, key: 'project/route-finder' } : rateLimiter;
    const sentenceOf = (items: InterviewItem[]) => {
      const rounds = [round(1, 'system_design', 'System design', items), round(2, 'system_design', 'Design onsite')];
      return textOf(rounds, rounds[1]);
    };
    expect(sentenceOf([rateLimiter])).toBe('Prepare with the project of round 1, System design.');
    expect(sentenceOf([rateLimiter, second])).toBe('Prepare with the projects of round 1, System design.');
    expect(sentenceOf([graphs, rateLimiter])).toBe(
      'Prepare with the lessons and the project of round 1, System design.',
    );
    expect(sentenceOf([graphs, rateLimiter, second])).toBe(
      'Prepare with the lessons and the projects of round 1, System design.',
    );
  });

  it('says nothing for a round with items, and matches no round of no kind', () => {
    const rounds = [round(1, '', 'Phone screen', [graphs]), round(2, '', 'Onsite')];
    expect(emptyRoundNoteOf(rounds, rounds[0])).toBeNull();
    expect(textOf(rounds, rounds[1])).toBe(NO_LESSONS_OF_ITS_OWN);
  });

  it('names a round by its number alone with no title, and its title on one line', () => {
    const untitled = [round(1, 'live_coding', ' ', [graphs]), round(2, 'live_coding', 'Onsite')];
    expect(textOf(untitled, untitled[1])).toBe('Prepare with the lessons of round 1.');
    const broken = [round(1, 'live_coding', 'Technical\n  screen ', [graphs]), round(2, 'live_coding', 'Onsite')];
    expect(textOf(broken, broken[1])).toBe('Prepare with the lessons of round 1, Technical screen.');
  });
});
