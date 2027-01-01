import { describe, expect, it } from 'vitest';

import { monthRankOf, rankInfo } from './rank-info';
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

describe('monthRankOf', () => {
  it('gives the month place of a profile the last run gave a place', () => {
    expect(monthRankOf({ s: 40, sM: 50 }, UserRankProp.s)).toBe(50);
    expect(monthRankOf({ s: 40, sM: 50, sProvisional: 35 }, UserRankProp.s)).toBe(50);
  });

  it('gives none without a place from the last run, or without a month place', () => {
    expect(monthRankOf({ sM: 50, sProvisional: 35 }, UserRankProp.s)).toBeNull();
    expect(monthRankOf({ s: 0, sM: 50 }, UserRankProp.s)).toBeNull();
    expect(monthRankOf({ s: 40 }, UserRankProp.s)).toBeNull();
    expect(monthRankOf({ s: 40, sM: 0 }, UserRankProp.s)).toBeNull();
    expect(monthRankOf(null, UserRankProp.s)).toBeNull();
  });
});
