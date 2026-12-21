import { describe, expect, it } from 'vitest';

import { isCounted, linesOf, problemsOf } from './check-max-lines.mjs';

describe('check-max-lines', () => {
  it('counts source files, not specs, fixtures, snapshots or generated types', () => {
    expect(isCounted('lib/a.ts')).toBe(true);
    expect(isCounted('app/page.tsx')).toBe(true);
    expect(isCounted('scripts/x.mjs')).toBe(true);
    expect(isCounted('lib/a.spec.ts')).toBe(false);
    expect(isCounted('lib/__fixtures__/a.ts')).toBe(false);
    expect(isCounted('components/pulse/pulse.fixtures.ts')).toBe(false);
    expect(isCounted('types/generated/graphql.ts')).toBe(false);
    expect(isCounted('lib/a/graphql/a.generated.ts')).toBe(false);
    expect(isCounted('README.md')).toBe(false);
  });

  it('counts lines as wc does, plus a last line with no new line', () => {
    expect(linesOf('')).toBe(0);
    expect(linesOf('a\nb\n')).toBe(2);
    expect(linesOf('a\nb')).toBe(2);
  });

  it('fails a new file over the limit, a listed one past or under its ceiling, under the limit or gone', () => {
    const counts = { 'new.ts': 6, 'grew.ts': 9, 'fits.ts': 5, 'same.ts': 8, 'shrank.ts': 7 };
    const ratchet = { 'grew.ts': 8, 'fits.ts': 8, 'same.ts': 8, 'shrank.ts': 8, 'gone.ts': 9 };
    const problems = problemsOf(counts, ratchet, 5);
    expect(problems).toEqual([
      'new.ts: 6 lines, over 5: split it',
      'grew.ts: 9 lines, over its listed 8: split it first',
      'fits.ts: 5 lines, under 5 now, remove it from max-lines-ratchet.json',
      'shrank.ts: 7 lines, under its listed 8: set its ceiling to 7 in max-lines-ratchet.json',
      'gone.ts: listed but gone, remove it from max-lines-ratchet.json',
    ]);
  });
});
