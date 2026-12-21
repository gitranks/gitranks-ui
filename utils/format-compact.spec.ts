import { describe, expect, it } from 'vitest';

import { formatCompact } from './format-compact';

describe('formatCompact', () => {
  it('keeps one decimal by default and two when precise', () => {
    expect(formatCompact(1_669_787)).toBe('1.7M');
    expect(formatCompact(1_669_787, true)).toBe('1.67M');
    expect(formatCompact(null)).toBe('');
  });
});
