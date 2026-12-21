import { describe, expect, it } from 'vitest';

import {
  changeText,
  downloadsHistoryOf,
  downloadsPerStar,
  monthPeriodOf,
  percentChange,
  yearOfDownloads,
  yearOverYearChange,
} from './package-downloads';
import { months, rankedPackage } from '@/app/package/[registry]/[...name]/__fixtures__/package';

const downloads = rankedPackage.downloads!;

describe('the downloads helper', () => {
  it('words a change in whole percent, with nothing to set it against when the base is missing or zero', () => {
    expect(percentChange(97, 100)).toBe(-3);
    expect(percentChange(116, 100)).toBe(16);
    expect(percentChange(5, 0)).toBeNull();
    expect(percentChange(5, null)).toBeNull();
    expect([changeText(16), changeText(-3), changeText(0)]).toEqual(['↑16%', '↓3%', '0%']);
  });

  it("sets the API's month against the month before and the same month a year before, from the months series", () => {
    const period = monthPeriodOf(downloads);

    expect(period?.total).toBe(7_712_400);
    expect(period?.label).toBe('in November 2026');
    // November 2025 is the 12th point: 4,200,000 + 11 × 140,000.
    expect(period?.changes).toEqual([
      { change: 3, against: 'vs October' },
      { change: Math.round(((7_712_400 - 5_740_000) / 5_740_000) * 100), against: 'vs November 2025' },
    ]);
    expect(period?.series).toHaveLength(12);
    expect(period?.series.at(-1)?.downloads).toBe(7_712_400);
  });

  it('never shows a history point after the month the counts name', () => {
    const ahead = { ...downloads, month: { month: '2026-10', count: 7_480_000, prev: 7_280_000 } };
    expect(monthPeriodOf(ahead)?.series.at(-1)?.downloads).toBe(7_480_000);
    expect(downloadsHistoryOf(ahead).range).toBe('Nov 2025 – Oct 2026');
  });

  it('leaves out what a young package’s history does not reach, and has no month before the first is read', () => {
    const young = { ...downloads, month: { month: '2026-11', count: 7_712_400, prev: null }, months: months.slice(-2) };

    expect(monthPeriodOf(young)?.changes).toEqual([]);
    expect(monthPeriodOf({ ...young, month: null })).toBeNull();
  });

  it('says what the 12-month line covers and its total', () => {
    expect(downloadsHistoryOf(downloads)).toMatchObject({
      total: yearOfDownloads(downloads),
      totalLabel: 'in the 12 months to November 2026',
      range: 'Dec 2025 – Nov 2026',
    });
    expect(downloadsHistoryOf({ ...downloads, months: [] })).toMatchObject({ range: null, total: 0 });
  });
});

describe('year over year and per star, as the page and the badges say them', () => {
  it('sets the last 12 months against the 12 before, once the history reaches back that far', () => {
    const flat = (count: number, value: number) =>
      Array.from({ length: count }, (_, i) => ({
        start: new Date(Date.UTC(2024, 11 + i, 1)).toISOString(),
        downloads: i < count - 12 ? 100 : value,
      }));
    expect(yearOverYearChange({ months: flat(24, 116) })).toBe(16);
    expect(yearOverYearChange({ months: flat(23, 116) })).toBeNull();
  });

  it('gives downloads a month per star only with a repository that has stars', () => {
    expect(downloadsPerStar({ perStar: 1380.2 }, { stars: 1302 })).toBe(1380.2);
    expect(downloadsPerStar({ perStar: 1380.2 }, null)).toBeNull();
    expect(downloadsPerStar({ perStar: 12 }, { stars: 0 })).toBeNull();
    expect(downloadsPerStar({ perStar: null }, { stars: 10 })).toBeNull();
    expect(downloadsPerStar(null, { stars: 10 })).toBeNull();
  });
});
