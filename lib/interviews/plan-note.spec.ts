import { describe, expect, it } from 'vitest';

import { planNotePartsOf } from './plan-note';

/** A sentence of `length` characters. */
const sentence = (length: number) => `S${'o'.repeat(length - 2)}.`;

describe("the parts of a plan's note", () => {
  it('is nothing for a plan with no note, and one part for a note of up to 400 characters', () => {
    expect([null, undefined, '  '].map(planNotePartsOf)).toEqual([null, null, null]);
    const note = `${sentence(199)} ${sentence(200)}`;
    expect(note).toHaveLength(400);
    expect(planNotePartsOf(` ${note} `)).toEqual({ lead: note, rest: null });
  });

  it('keeps the first whole sentences of a longer note in sight and folds the rest, no word lost', () => {
    const parts = [sentence(90), sentence(100), sentence(100), sentence(120)];
    expect(planNotePartsOf(parts.join(' '))).toEqual({
      lead: `${parts[0]} ${parts[1]}`,
      rest: `${parts[2]} ${parts[3]}`,
    });
    // A long first sentence stays whole, and a sentence is never cut inside a number or a name.
    const long = `Teams on Node.js 26.1 tell of ${sentence(230)}`;
    expect(planNotePartsOf(`${long} ${sentence(200)}`)).toEqual({ lead: long, rest: sentence(200) });
  });

  it('folds nothing of a note that is one sentence', () => {
    expect(planNotePartsOf(sentence(450))).toEqual({ lead: sentence(450), rest: null });
  });
});
