import { describe, expect, it } from 'vitest';

import { getLatestSnapshot } from './get-latest-snapshot';

describe('getLatestSnapshot', () => {
  it('returns the entry of the latest date', () => {
    expect(getLatestSnapshot({ '2026-10-01': { s: 1 }, '2026-11-01': { s: 2 }, '2026-09-01': { s: 0 } })).toEqual({
      s: 2,
    });
  });

  it('has none without a map or a date', () => {
    expect(getLatestSnapshot(null)).toBeNull();
    expect(getLatestSnapshot(undefined)).toBeNull();
    expect(getLatestSnapshot('2026-10-01')).toBeNull();
    expect(getLatestSnapshot(12)).toBeNull();
    expect(getLatestSnapshot({})).toBeNull();
  });

  // Malformed JSON, read as it always was (kept as it is, fixed later in its own change).
  it('returns a malformed entry as it is', () => {
    expect(getLatestSnapshot({ '2026-10-01': 'text' })).toBe('text');
    expect(getLatestSnapshot({ '2026-10-01': { s: '12' } })).toEqual({ s: '12' });
    expect(getLatestSnapshot([{ s: 1 }, { s: 2 }])).toEqual({ s: 2 });
  });

  it('has none when the latest key is empty', () => {
    expect(getLatestSnapshot({ '': { s: 1 } })).toBeNull();
  });
});
