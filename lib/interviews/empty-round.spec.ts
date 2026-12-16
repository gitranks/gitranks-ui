import { describe, expect, it } from 'vitest';

import { northwindWithRepeatedRound, rateLimiter, tallgrassSrePlan } from './__fixtures__/plans';
import {
  earlierRoundOf,
  emptyRoundNoteOf,
  emptyRoundTextOf,
  NOTHING_TO_PREPARE,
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
    expect(emptyRoundTextOf(rounds, repeated)).toBe('Prepare with the lessons of round 3, Coding interviews.');
  });

  it('says there is nothing yet when no earlier round shares its kind', () => {
    const rounds = tallgrassSrePlan.rounds;
    expect(earlierRoundOf(rounds, rounds[1])).toBeNull();
    expect(emptyRoundNoteOf(rounds, rounds[1])).toEqual({ kind: 'nothing' });
    expect(emptyRoundTextOf(rounds, rounds[1])).toBe(NOTHING_TO_PREPARE);
    expect(NOTHING_TO_PREPARE).toBe('Nothing to prepare with us for this round yet.');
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
    expect(emptyRoundTextOf(rounds, rounds[4])).toBe('Prepare with the lessons of round 3, Technical screen.');
  });

  it('never points to itself or to a later round: a first round that is empty says there is nothing yet', () => {
    const rounds = [round(1, 'live_coding', 'Phone screen'), round(2, 'live_coding', 'Technical screen', [graphs])];
    expect(earlierRoundOf(rounds, rounds[0])).toBeNull();
    expect(emptyRoundTextOf(rounds, rounds[0])).toBe(NOTHING_TO_PREPARE);
  });

  it('names what the earlier round holds: the project, the projects, the lessons and the project', () => {
    const second = rateLimiter.type === 'project' ? { ...rateLimiter, key: 'project/route-finder' } : rateLimiter;
    const textOf = (items: InterviewItem[]) => {
      const rounds = [round(1, 'system_design', 'System design', items), round(2, 'system_design', 'Design onsite')];
      return emptyRoundTextOf(rounds, rounds[1]);
    };
    expect(textOf([rateLimiter])).toBe('Prepare with the project of round 1, System design.');
    expect(textOf([rateLimiter, second])).toBe('Prepare with the projects of round 1, System design.');
    expect(textOf([graphs, rateLimiter])).toBe('Prepare with the lessons and the project of round 1, System design.');
    expect(textOf([graphs, rateLimiter, second])).toBe(
      'Prepare with the lessons and the projects of round 1, System design.',
    );
  });

  it('says nothing for a round with items, and matches no round of no kind', () => {
    const rounds = [round(1, '', 'Phone screen', [graphs]), round(2, '', 'Onsite')];
    expect(emptyRoundNoteOf(rounds, rounds[0])).toBeNull();
    expect(emptyRoundTextOf(rounds, rounds[0])).toBeNull();
    expect(emptyRoundTextOf(rounds, rounds[1])).toBe(NOTHING_TO_PREPARE);
  });

  it('names a round with no title by its number alone', () => {
    const rounds = [round(1, 'live_coding', ' ', [graphs]), round(2, 'live_coding', 'Onsite')];
    expect(emptyRoundTextOf(rounds, rounds[1])).toBe('Prepare with the lessons of round 1.');
  });
});
