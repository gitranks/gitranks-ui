import { describe, expect, it } from 'vitest';

import { timeOrInfinity, timeOrMinusInfinity } from './time';

const AT = '2026-03-04T05:06:07.000Z';

describe('timeOrInfinity', () => {
  it('reads an ISO time as milliseconds', () => {
    expect(timeOrInfinity(AT)).toBe(Date.parse(AT));
    expect(timeOrInfinity('1970-01-01T00:00:00.000Z')).toBe(0);
  });

  it('is Infinity for a missing or unreadable time', () => {
    for (const iso of [null, undefined, '', 'not a time', '   '])
      expect(timeOrInfinity(iso)).toBe(Number.POSITIVE_INFINITY);
  });

  it('sorts an unknown time after every known one', () => {
    const sorted = [null, AT, '1999-01-01T00:00:00.000Z'].sort((a, b) => timeOrInfinity(a) - timeOrInfinity(b));
    expect(sorted).toEqual(['1999-01-01T00:00:00.000Z', AT, null]);
  });
});

describe('timeOrMinusInfinity', () => {
  it('reads an ISO time as milliseconds', () => {
    expect(timeOrMinusInfinity(AT)).toBe(Date.parse(AT));
    expect(timeOrMinusInfinity('1970-01-01T00:00:00.000Z')).toBe(0);
  });

  it('is -Infinity for a missing or unreadable time', () => {
    for (const iso of [null, undefined, '', 'not a time', '   ']) {
      expect(timeOrMinusInfinity(iso)).toBe(Number.NEGATIVE_INFINITY);
    }
  });

  it('sorts an unknown time after every known one, newest first', () => {
    const sorted = [null, '1999-01-01T00:00:00.000Z', AT].sort(
      (a, b) => timeOrMinusInfinity(b) - timeOrMinusInfinity(a),
    );
    expect(sorted).toEqual([AT, '1999-01-01T00:00:00.000Z', null]);
  });
});
