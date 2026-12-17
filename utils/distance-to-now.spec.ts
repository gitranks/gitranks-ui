import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { distanceToNow } from './distance-to-now';

describe('distanceToNow', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-17T12:00:00Z') });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('says how long ago a date was', () => {
    expect(distanceToNow('2016-12-17T00:00:00Z')).toBe('about 10 years');
    expect(distanceToNow('2026-12-16T00:00:00Z', { addSuffix: true })).toBe('1 day ago');
  });

  it('is null for an unknown or unreadable date, never the epoch', () => {
    expect(distanceToNow(null)).toBeNull();
    expect(distanceToNow(undefined)).toBeNull();
    expect(distanceToNow('')).toBeNull();
    expect(distanceToNow('not a date')).toBeNull();
    expect(distanceToNow(0)).toBeNull();
    expect(distanceToNow('1970-01-01T00:00:00Z')).toBeNull();
  });
});
