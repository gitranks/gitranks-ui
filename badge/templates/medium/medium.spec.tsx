import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { BadgeMedium } from './medium';
import { ThemeType } from '@/badge/theme.types';
import { RankingType } from '@/lib/rankings/ranking.types';

const cell = (ranks: { s?: number; sM?: number; sProvisional?: number }) =>
  renderToStaticMarkup(
    <BadgeMedium
      theme={ThemeType.Light}
      rankingType={RankingType.Star}
      data={{ githubId: '1', ...ranks, user: null }}
    />,
  )
    .replace(/<[^>]+>/g, ' ')
    .match(/this month\s+(.*?)\s+total stars/)?.[1];

describe("the medium badge's monthly change", () => {
  it('is a dash for a profile the last ranking run gave no place, or with no month place', () => {
    expect(cell({ sM: 400_100, sProvisional: 399_000 })).toBe('–');
    expect(cell({ s: 399_000 })).toBe('–');
  });

  it('is the change, zero too, for a ranked one', () => {
    expect(cell({ s: 400_000, sM: 400_100, sProvisional: 399_000 })).toBe('+1,100');
    expect(cell({ s: 400_000, sM: 399_000 })).toBe('-1,000');
    expect(cell({ s: 400_000, sM: 400_000 })).toBe('0');
  });
});
