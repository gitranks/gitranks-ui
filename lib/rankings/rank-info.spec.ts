import { describe, expect, it } from 'vitest';

import { rankInfo } from './rank-info';
import { UserRankProp } from './ranking.types';

describe('rankInfo', () => {
  it('gives the provisional place first', () => {
    expect(rankInfo({ s: 40, sProvisional: 35 }, UserRankProp.s)).toEqual({
      rank: 35,
      provisional: true,
      ranked: true,
    });
  });

  it("says when the profile has no place from the last run, or gives the last run's place", () => {
    expect(rankInfo({ c: null, cProvisional: 35 }, UserRankProp.c)).toEqual({
      rank: 35,
      provisional: true,
      ranked: false,
    });
    expect(rankInfo({ f: 40 }, UserRankProp.f)).toEqual({ rank: 40, provisional: false, ranked: true });
  });

  it.each([0, -1, null, undefined])('never gives a provisional place of %s', (sProvisional) => {
    expect(rankInfo({ s: 40, sProvisional }, UserRankProp.s)).toEqual({ rank: 40, provisional: false, ranked: true });
    expect(rankInfo({ sProvisional }, UserRankProp.s)).toBeUndefined();
  });

  it('has nothing for a profile without ranks', () => {
    expect(rankInfo(null, UserRankProp.s)).toBeUndefined();
    expect(rankInfo({ c: 3 }, UserRankProp.s)).toBeUndefined();
  });
});
