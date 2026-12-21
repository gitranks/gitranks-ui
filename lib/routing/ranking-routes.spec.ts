import { describe, expect, it } from 'vitest';

import {
  COUNTRY_SUMMARY_ORDERS,
  isInvalidRankingPath,
  LANGUAGE_SUMMARY_ORDERS,
  RANKING_MAX_PAGE,
  RANKING_TYPES,
} from './ranking-routes';
import { RankingTypeClient } from '@/lib/rankings/ranking.types';
import { CountrySummaryOrder, LanguageSummaryOrder } from '@/types/generated/graphql';

describe('isInvalidRankingPath', () => {
  it('keeps the literal sets in sync with the enums', () => {
    expect([...RANKING_TYPES].sort()).toEqual(Object.values(RankingTypeClient).sort());
    expect([...COUNTRY_SUMMARY_ORDERS].sort()).toEqual(
      Object.values(CountrySummaryOrder)
        .map((o) => o.toLowerCase())
        .sort(),
    );
    expect([...LANGUAGE_SUMMARY_ORDERS].sort()).toEqual(
      Object.values(LanguageSummaryOrder)
        .map((o) => o.toLowerCase())
        .sort(),
    );
  });

  it.each([
    '/',
    '/by/stars',
    '/by/stars/1',
    '/by/followers/1001',
    '/country/Germany/contributions/3',
    '/country/United%20States/stars/1001',
    '/country/germany/stars/1',
    '/language/C%23/global/51',
    '/language/Rust/Germany/1',
    '/languages/global/score/1',
    '/languages/Germany/SIZE/40',
    '/languages/global/users/1000',
    '/countries/users/2',
    '/countries/STARS/1',
    '/orgs/51',
    '/repos',
    '/repos/1',
    '/repos/51',
    '/repos/languages',
    '/repos/language/C%23/51',
    '/repos/no-language/3',
    '/repo/vercel/next.js',
    '/repo/facebook/.github',
    `/repo/${'a'.repeat(39)}/${'b'.repeat(100)}`,
    // A repository's tabs.
    '/repo/vercel/next.js/used-by',
    '/repo/vercel/next.js/used-by/',
    '/repo/vercel/next.js/contributors',
    // Package rankings; `/packages` and `/packages/npm` are left to their pages.
    '/packages',
    '/packages/npm',
    '/packages/npm/',
    '/packages/npm/downloads/1',
    '/packages/npm/dependents-stars/2',
    '/packages/npm/dependents/51',
    '/packages/pypi',
    '/packages/pypi/downloads/1',
    '/packages/pypi/dependents/3',
    '/profile/karpathy',
    '/org/openai',
    '/insights/abc',
    // Not a ranking route at all: routing answers these already.
    '/by/stars/1/extra',
  ])('lets %s through', (path) => {
    expect(isInvalidRankingPath(path)).toBe(false);
  });

  it.each([
    '/by/bogus',
    '/by/bogus/1',
    '/by/Stars/1',
    '/by/stars/0',
    '/by/stars/01',
    '/by/stars/abc',
    '/by/stars/1002',
    '/by/stars/99999',
    '/country/Germany/bogus/1',
    '/country/Germany/stars/1002',
    '/language/Rust/global/52',
    '/language/Rust/global/x',
    '/languages/global/bogus/1',
    '/languages/global/score/0',
    '/languages/global/score/1001',
    '/languages/global/score/999999999',
    '/countries/bogus/1',
    '/countries/stars/1.5',
    '/orgs/52',
    '/orgs/abc',
    '/repos/0',
    '/repos/52',
    '/repos/bogus',
    '/repos/language/Rust/52',
    '/repos/language/Rust/x',
    '/repos/no-language/52',
    '/repos/no-language/01',
    `/repo/${'a'.repeat(40)}/x`,
    `/repo/a/${'b'.repeat(101)}`,
    '/repo/a/%25',
    '/repo/a/b%20c',
    '/repo/-a/b',
    '/repo/vercel',
    '/repo/vercel/next.js/extra',
    '/repo/vercel/next.js/overview',
    '/repo/vercel/next.js/Used-By',
    '/repo/vercel/next.js/used-by/x',
    '/repo/vercel/next.js/contributors/1',
    '/repo/-vercel/next.js/used-by',
    '/repo/vercel/next.js%20x/contributors',
    '/packages/cargo',
    '/packages/NPM',
    '/packages/cargo/downloads/1',
    '/packages/npm/downloads',
    '/packages/npm/downloads/0',
    '/packages/npm/downloads/01',
    '/packages/npm/downloads/52',
    '/packages/npm/dependents/x',
    '/packages/npm/stars/1',
    '/packages/npm/Downloads/1',
    '/packages/npm/downloads/1/extra',
  ])('rejects %s', (path) => {
    expect(isInvalidRankingPath(path)).toBe(true);
  });

  it('serves package rankings to page 51', () => {
    expect(RANKING_MAX_PAGE.package).toBe(51);
  });
});
