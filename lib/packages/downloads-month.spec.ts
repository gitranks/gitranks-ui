import { describe, expect, it } from 'vitest';

import {
  dependentsReadText,
  downloadsNextUpdateText,
  formatReadDay,
  isDownloadsMonth,
  monthBefore,
  monthLong,
  monthName,
  monthOfDay,
  monthShort,
} from './downloads-month';

describe('a month of downloads, as the site names it', () => {
  it('reads only a month as the API writes it', () => {
    expect(isDownloadsMonth('2026-11')).toBe(true);
    expect(isDownloadsMonth('2026-13')).toBe(false);
    expect(isDownloadsMonth('2026-11-01')).toBe(false);
    expect(isDownloadsMonth(null)).toBe(false);
  });

  it('names it long, short and by its name alone, and nothing for what is no month', () => {
    expect(monthLong('2026-11')).toBe('November 2026');
    expect(monthShort('2026-11')).toBe('Nov 2026');
    expect(monthName('2026-11')).toBe('November');
    expect(monthLong(null)).toBeNull();
    expect(monthShort('soon')).toBeNull();
  });

  it('counts back across a year end', () => {
    expect(monthBefore('2026-11')).toBe('2026-10');
    expect(monthBefore('2027-01')).toBe('2026-12');
    expect(monthBefore('2026-11', 12)).toBe('2025-11');
    expect(monthBefore('nope')).toBeNull();
  });

  it("reads the month of a history point's first day", () => {
    expect(monthOfDay('2026-11-01T00:00:00.000Z')).toBe('2026-11');
    expect(monthOfDay('garbage')).toBeNull();
  });
});

describe('when the next month arrives', () => {
  const now = new Date('2026-12-05T00:00:00Z');

  it('says the date the API gives, and "in progress" once it has passed', () => {
    expect(downloadsNextUpdateText('2027-01-03T07:30:00.000Z', now)).toBe('Next update January 3, 2027');
    expect(downloadsNextUpdateText('2026-12-03T07:30:00.000Z', now)).toBe('Next update in progress');
  });

  it('says nothing without a date', () => {
    expect(downloadsNextUpdateText(null, now)).toBeNull();
    expect(downloadsNextUpdateText('soon', now)).toBeNull();
  });
});

describe('when dependents were read and are read next', () => {
  const now = new Date('2026-11-28T00:00:00Z');

  it("says the read and the next read's start, its year only where it differs", () => {
    expect(dependentsReadText('2026-11-16T04:12:00Z', '2026-12-17T04:00:00Z', now)).toBe(
      'Read November 16, 2026 · Next read starts December 17',
    );
    expect(dependentsReadText('2026-12-16T04:12:00Z', '2027-01-17T04:00:00Z', new Date('2026-12-20T00:00:00Z'))).toBe(
      'Read December 16, 2026 · Next read starts January 17, 2027',
    );
  });

  it('says the next read is in progress with no date, or one that has passed', () => {
    expect(dependentsReadText('2026-11-16T04:12:00Z', null, now)).toBe(
      'Read November 16, 2026 · Next read in progress',
    );
    expect(dependentsReadText('2026-11-16T04:12:00Z', '2026-11-20T04:00:00Z', now)).toBe(
      'Read November 16, 2026 · Next read in progress',
    );
    expect(dependentsReadText(null, '2026-12-17T04:00:00Z', now)).toBe('Next read starts December 17');
  });

  it('writes a read day in full, in UTC', () => {
    expect(formatReadDay('2026-12-03T23:30:00Z')).toBe('December 3, 2026');
    expect(formatReadDay(undefined)).toBeNull();
  });
});
