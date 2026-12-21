import type { TierTable, UserRanks, UserTierLists } from '@/badge/v3/facts';
import { TIER_FRACTIONS } from '@/lib/app-consts';
import type { ShareCardFacts, ShareCardLanguage } from '@/lib/profile-share/share-card';

/*
 * Made-up profiles for the share picture's specs and the design catalogue, one per lead and edge. Tier tables follow
 * the site's shares (`TIER_FRACTIONS`), five levels a tier, best first.
 */

/** A list's tier table for this many developers: Legend's levels first, Rookie's last. */
export function tierTable(users: number): TierTable {
  const rows: TierTable = [];
  let from = 0;
  for (let tier: number = TIER_FRACTIONS.length; tier >= 1; tier--) {
    const to = tier === 1 ? users : from + TIER_FRACTIONS[tier - 1] * users;
    for (let level = 5; level >= 1; level--) {
      const end = level === 1 ? to : from + ((to - from) * (6 - level)) / 5;
      const start = rows.length ? rows[rows.length - 1].maxRank + 1 : 1;
      rows.push({ tier, level, minRank: start, maxRank: Math.max(start, Math.round(end)), minValue: 5 });
    }
    from = to;
  }
  return rows;
}

/** The three lists' sizes and tier tables. */
export const listsOf = (users: { s: number; c: number; f: number }): UserTierLists => ({
  users,
  tiers: { s: tierTable(users.s), c: tierTable(users.c), f: tierTable(users.f) },
});

/** Ranks in one list; null where the profile has none. */
export const ranksOf = (ranks: Partial<UserRanks> = {}): UserRanks => ({
  s: null,
  c: null,
  f: null,
  sM: null,
  cM: null,
  fM: null,
  sProvisional: null,
  cProvisional: null,
  fProvisional: null,
  ...ranks,
});

/** A language with its ranks and list sizes. */
export const languageOf = (name: string, language: Partial<Omit<ShareCardLanguage, 'name'>> = {}) => ({
  name,
  rankGlobal: null,
  rankCountry: null,
  usersGlobal: null,
  usersCountry: null,
  ...language,
});

export const GLOBAL_USERS = { s: 1_200_000, c: 860_000, f: 2_400_000 };
export const VIETNAM_USERS = { s: 41_200, c: 30_400, f: 52_100 };

/**
 * A profile far down every list in Vietnam: ranked, below Pro, no language fact. Each case below changes what it
 * needs.
 */
export const baseFacts: ShareCardFacts = {
  login: 'lan-tran',
  avatarUrl: 'https://avatars.githubusercontent.com/u/1001?v=4',
  country: 'Vietnam',
  s: 412,
  c: 37,
  f: 120,
  starsHeld: false,
  rankGlobal: ranksOf({ s: 504_343, c: 600_100, f: 1_900_000 }),
  rankCountry: ranksOf({ s: 22_000, c: 21_000, f: 40_000 }),
  tiersGlobal: listsOf(GLOBAL_USERS),
  tiersCountry: listsOf(VIETNAM_USERS),
  languages: [
    languageOf('TypeScript', { rankGlobal: 180_000, rankCountry: 4_100, usersGlobal: 610_000, usersCountry: 9_800 }),
    languageOf('HTML', { rankGlobal: 220_000, rankCountry: 5_200, usersGlobal: 700_000, usersCountry: 11_000 }),
  ],
};

/** #850 in the world by stars, #3 in Vietnam by stars. */
export const globalFacts: ShareCardFacts = {
  ...baseFacts,
  login: 'minh-nguyen',
  s: 18_420,
  c: 2_310,
  f: 1_204,
  rankGlobal: ranksOf({ s: 850, c: 41_000, f: 60_000 }),
  rankCountry: ranksOf({ s: 3, c: 900, f: 1_100 }),
};

/** Strong on many lists: a lead from every rung, eight in all, the world's stars first. */
export const manyFacts: ShareCardFacts = {
  ...globalFacts,
  rankCountry: ranksOf({ s: 3, c: 900, f: 88 }),
  languages: [
    languageOf('TypeScript', { rankGlobal: 41, rankCountry: 2, usersGlobal: 610_000, usersCountry: 9_800 }),
    languageOf('Rust', { rankGlobal: 9_200, rankCountry: 6, usersGlobal: 88_000, usersCountry: 1_200 }),
  ],
};

/**
 * #92 of 52,100 in Vietnam by followers, and #36,000 worldwide by followers: the second line is that list's tier, never
 * Vietnam's followers again.
 */
export const countryFacts: ShareCardFacts = {
  ...baseFacts,
  login: 'thu-ha',
  f: 2_890,
  rankGlobal: ranksOf({ s: 504_343, c: 600_100, f: 36_000 }),
  rankCountry: ranksOf({ s: 22_000, c: 21_000, f: 92 }),
};

/** #64 of 88,000 in Rust worldwide; #60 of 120 in a small country, which does not lead; nothing to add. */
export const languageFacts: ShareCardFacts = {
  ...baseFacts,
  login: 'kalle-virtanen',
  country: 'Iceland',
  s: 3_105,
  rankGlobal: ranksOf({ s: 504_343, c: 600_100, f: 1_900_000 }),
  rankCountry: ranksOf({ s: 60, c: 70, f: 90 }),
  tiersCountry: listsOf({ s: 120, c: 110, f: 140 }),
  languages: [
    languageOf('Rust', { rankGlobal: 64, rankCountry: 2, usersGlobal: 88_000, usersCountry: 40 }),
    languageOf('Python', { rankGlobal: 30_000, rankCountry: 9, usersGlobal: 900_000, usersCountry: 80 }),
  ],
};

/** #7 of 3,100 in Python in Vietnam, Pro by stars. */
export const countryLanguageFacts: ShareCardFacts = {
  ...baseFacts,
  login: 'quang-le',
  s: 1_840,
  rankGlobal: ranksOf({ s: 180_000, c: 600_100, f: 1_900_000 }),
  languages: [
    languageOf('Python', { rankGlobal: 40_000, rankCountry: 7, usersGlobal: 900_000, usersCountry: 3_100 }),
    languageOf('TypeScript', { rankGlobal: 180_000, rankCountry: 4_100, usersGlobal: 610_000, usersCountry: 9_800 }),
  ],
};

/** Expert by contributions, top 8% worldwide, nothing better. */
export const tierFacts: ShareCardFacts = {
  ...baseFacts,
  login: 'ana-souza',
  country: 'Brazil',
  c: 940,
  rankGlobal: ranksOf({ s: 504_343, c: 68_800, f: 1_900_000 }),
  rankCountry: ranksOf({ s: 9_000, c: 4_000, f: 14_000 }),
  tiersCountry: listsOf({ s: 38_000, c: 28_000, f: 50_000 }),
};

/** A Rookie with 12 stars and 6 followers, no tier to lead with. */
export const numbersFacts: ShareCardFacts = {
  ...baseFacts,
  login: 'new-dev-2026',
  s: 12,
  c: 0,
  f: 6,
  rankGlobal: ranksOf({ s: 900_000, f: 2_300_000 }),
  rankCountry: ranksOf({ s: 38_000, f: 51_000 }),
  languages: [languageOf('Go')],
};

/** Three counts, none ranked well. */
export const numbersThreeFacts: ShareCardFacts = {
  ...numbersFacts,
  login: 'tomas-novak',
  country: null,
  s: 412,
  c: 37,
  f: 120,
  rankGlobal: ranksOf({ s: 504_343, c: 600_100, f: 1_900_000 }),
  rankCountry: null,
  tiersCountry: null,
  languages: [languageOf('TypeScript')],
};

/** One count, under the five a list needs: on no list at all. */
export const numbersOneFacts: ShareCardFacts = {
  ...numbersFacts,
  login: 'jo',
  s: 3,
  c: 0,
  f: 0,
  rankGlobal: null,
  rankCountry: null,
  languages: [],
};

/** #40 in Vietnam by stars while the stars are under review; Pro by followers leads. */
export const heldFacts: ShareCardFacts = {
  ...baseFacts,
  login: 'held-stars',
  s: 2_100,
  f: 640,
  starsHeld: true,
  rankGlobal: ranksOf({ s: 900, c: 600_100, f: 410_000 }),
  rankCountry: ranksOf({ s: 40, c: 21_000, f: 9_900 }),
  languages: [languageOf('Go', { rankGlobal: 12, usersGlobal: 400_000, rankCountry: 1, usersCountry: 2_000 })],
};

/**
 * The longest login, 39 characters, first in Bosnia and Herzegovina by contributions; the second line is the world's
 * contributions tier, not the country's.
 */
export const longFacts: ShareCardFacts = {
  ...baseFacts,
  login: 'a-very-long-github-login-of-39-chars-xy',
  country: 'Bosnia and Herzegovina',
  c: 61_400,
  rankGlobal: ranksOf({ s: 504_343, c: 4_100, f: 1_900_000 }),
  rankCountry: ranksOf({ s: 2_000, c: 1, f: 3_000 }),
  tiersCountry: listsOf({ s: 4_100, c: 2_950, f: 5_600 }),
};
