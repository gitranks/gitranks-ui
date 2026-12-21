import { describe, expect, it } from 'vitest';

import {
  buildLanguageRankingStats,
  buildPackageRankingStats,
  buildRankingStats,
  type StatsPart,
} from './ranking-stats.utils';
import { RankingTypeClient } from '@/lib/rankings/ranking.types';

const text = (parts: StatsPart[]) => parts.map((part) => (typeof part === 'string' ? part : part.text)).join('');
const links = (parts: StatsPart[]) => parts.flatMap((part) => (typeof part === 'string' ? [] : [part.href]));

const leaders = [
  { login: 'alice', score: 264651 },
  { login: 'bob', score: 1 },
  { login: 'carol', score: 900 },
  { login: 'dave', score: 800 },
];

describe('buildRankingStats', () => {
  it('states the worldwide count, the entry rule, the top three and the leading languages', () => {
    const parts = buildRankingStats({
      rankingType: RankingTypeClient.Star,
      rankedCount: 1657241,
      leaders,
      languages: { names: ['TypeScript', 'Python', 'Rust'], date: '2026-10-01' },
    });

    expect(text(parts)).toBe(
      'At the latest weekly count, 1,657,241 developers are in the worldwide stars ranking. Entry takes 5+ stars on repositories the developer owns. ' +
        'The top three are @alice (264,651 stars), @bob (1 star) and @carol (900 stars). ' +
        'By stars, the leading languages on GitRanks are TypeScript, Python and Rust (summary of October 1, 2026). ' +
        'How rankings work.',
    );
    expect(links(parts)).toEqual([
      '/profile/alice',
      '/profile/bob',
      '/profile/carol',
      '/language/TypeScript/global/1',
      '/language/Python/global/1',
      '/language/Rust/global/1',
      '/methodology',
    ]);
  });

  it('names a country with its article and links its language rankings', () => {
    const parts = buildRankingStats({
      rankingType: RankingTypeClient.Contribution,
      country: 'United States',
      rankedCount: 275264,
      leaders: leaders.slice(0, 2),
      languages: { names: ['C#'], date: '2026-10-01' },
    });

    expect(text(parts)).toContain(
      '275,264 developers are in the contributor ranking for the United States. Entry takes 5+ stars in total on other accounts',
    );
    expect(text(parts)).toContain('The top two are @alice (264,651 stars) and @bob (1 star). ');
    expect(text(parts)).toContain('the leading languages among developers in the United States are C# ');
    expect(links(parts)).toContain('/language/C%23/United%20States/1');
  });

  it('counts followers in followers', () => {
    const parts = buildRankingStats({
      rankingType: RankingTypeClient.Follower,
      rankedCount: 1,
      leaders: [{ login: 'alice', score: 7 }],
    });

    expect(text(parts)).toBe(
      'At the latest weekly count, 1 developer is in the worldwide followers ranking. Entry takes 5+ followers. ' +
        'The top developer is @alice (7 followers). How rankings work.',
    );
  });

  it('leaves out facts without data, and says nothing when there is none', () => {
    const parts = buildRankingStats({
      rankingType: RankingTypeClient.Star,
      rankedCount: null,
      leaders: [{ login: 'alice', score: null }],
      languages: { names: [], date: '2026-10-01' },
    });

    expect(text(parts)).toBe('The top developer is @alice. How rankings work.');
    expect(buildRankingStats({ rankingType: RankingTypeClient.Star, leaders: [] })).toEqual([]);
  });

  it('encodes logins in profile links', () => {
    const parts = buildRankingStats({ rankingType: RankingTypeClient.Star, leaders: [{ login: 'a-b', score: 5 }] });

    expect(links(parts)).toContain('/profile/a-b');
  });
});

describe('buildLanguageRankingStats', () => {
  it('places the language and counts its developers worldwide', () => {
    const parts = buildLanguageRankingStats({
      language: 'TypeScript',
      summary: { position: 3, usersCount: 123456, date: '2026-10-01' },
      leaders,
    });

    expect(text(parts)).toBe(
      'TypeScript is the #3 language by stars on GitRanks, and one of the top 5 languages of 123,456 developers (summary of October 1, 2026). ' +
        'Developers who have TypeScript among their top 5 languages are ranked by its share of the stars on repositories they own. ' +
        'The top three are @alice (264,651 TypeScript stars), @bob (1 TypeScript star) and @carol (900 TypeScript stars). ' +
        'How rankings work.',
    );
  });

  it('scopes the place to a country and skips a missing summary', () => {
    expect(
      text(
        buildLanguageRankingStats({
          language: 'Go',
          country: 'Netherlands',
          summary: { position: 7, usersCount: 1, date: '2026-10-01' },
          leaders: [],
        }),
      ),
    ).toContain(
      'Go is the #7 language by stars among developers in the Netherlands, and one of the top 5 languages of 1 developer there (',
    );

    expect(text(buildLanguageRankingStats({ language: 'Go', summary: null, leaders: [] }))).toBe(
      'Developers who have Go among their top 5 languages are ranked by its share of the stars on repositories they own. How rankings work.',
    );
  });
});

describe('buildPackageRankingStats', () => {
  const input = {
    registry: 'npm',
    registrySlug: 'npm' as const,
    metric: 'downloads in November 2026',
    minStars: 100,
    leaders: [
      { name: 'moss-date', value: 5_806_310 },
      { name: '@orbit/fetch', value: 3_120_664 },
      { name: 'kite-router', value: 2_410_552.4 },
      { name: 'cobalt-forms', value: 2_204_118 },
    ],
  };

  it('states the ranked count, the top three, what is counted and the dates', () => {
    const parts = buildPackageRankingStats({
      ...input,
      ranked: 41_870,
      readOn: 'November 16, 2026',
      ranksOn: 'November 17, 2026',
    });

    expect(text(parts)).toBe(
      'At the latest monthly read, 41,870 npm packages are used directly by at least one repository with 100+ stars. ' +
        'By downloads in November 2026, the top three are moss-date (5,806,310), @orbit/fetch (3,120,664) and kite-router (2,410,552). ' +
        'Only npm, only direct dependents, read November 16, 2026. Ranks as of November 17, 2026. ' +
        'How package rankings work.',
    );
    expect(links(parts)).toEqual([
      '/package/npm/moss-date',
      '/package/npm/@orbit/fetch',
      '/package/npm/kite-router',
      '/methodology/packages',
    ]);
  });

  it("says a downloads ranking's month in place of the read, and its next update", () => {
    expect(
      text(
        buildPackageRankingStats({
          ...input,
          downloadsMonth: 'November 2026',
          ranksOn: 'December 3, 2026',
          nextUpdate: 'Next update January 3, 2027',
        }),
      ),
    ).toContain(
      'Only npm, only direct dependents, downloads in November 2026. Ranks as of December 3, 2026. Next update January 3, 2027. ',
    );
  });

  it('leaves out the facts it has no data for', () => {
    expect(text(buildPackageRankingStats({ ...input, leaders: input.leaders.slice(0, 1) }))).toBe(
      'By downloads in November 2026, the top package is moss-date (5,806,310). Only npm, only direct dependents. How package rankings work.',
    );
    expect(text(buildPackageRankingStats({ ...input, ranked: 1, leaders: [] }))).toBe(
      'At the latest monthly read, 1 npm package is used directly by at least one repository with 100+ stars. ' +
        'Only npm, only direct dependents. How package rankings work.',
    );
  });
});
