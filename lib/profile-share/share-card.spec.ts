import { describe, expect, it, vi } from 'vitest';

import {
  baseFacts,
  countryFacts,
  countryLanguageFacts,
  GLOBAL_USERS,
  globalFacts,
  heldFacts,
  languageFacts,
  languageOf,
  listsOf,
  longFacts,
  manyFacts,
  numbersFacts,
  numbersOneFacts,
  numbersThreeFacts,
  ranksOf,
  tierFacts,
  VIETNAM_USERS,
} from './__fixtures__/share-card';
import {
  isProgrammingLanguage,
  type ShareCard,
  type ShareCardFacts,
  type ShareCardNumbers,
  shareCardAltOf,
  shareCardCountText,
  shareCardFactText,
  shareCardLeadText,
  shareCardLinkOf,
  shareCardOf,
  shareCardOptionsOf,
  shareCardUrlOf,
  shareCardVersionOf,
} from './share-card';
import { toShareCardFacts } from './share-card.data';
import {
  SHARE_CARD_INNER_WIDTH,
  SHARE_CARD_SAFE_WIDTH,
  shareCardFiguresOf,
  shareCardFiguresWidthOf,
  shareCardIdentityOf,
  shareCardSecondOf,
  shareCardWordsSize,
  textWidthOf,
} from './share-card-layout';
import type { TierTable } from '@/badge/v3/facts';
import { StarsReviewStatus } from '@/types/generated/graphql';

// The read's module reads the API on the server; only its mapping is tested here.
vi.mock('server-only', () => ({}));

/** A profile ranked far down every list, below Pro, with no language: each case adds the fact it tests. */
const nobody: ShareCardFacts = {
  ...baseFacts,
  login: 'octo',
  s: 400,
  c: 300,
  f: 200,
  rankGlobal: ranksOf({ s: 900_000, c: 700_000, f: 2_000_000 }),
  rankCountry: ranksOf({ s: 40_000, c: 29_000, f: 50_000 }),
  languages: [],
};

const cardOf = (facts: Partial<ShareCardFacts>, choice?: { lead?: string }) =>
  shareCardOf({ ...nobody, ...facts }, choice) as ShareCard;

const leadOf = (facts: Partial<ShareCardFacts>) => cardOf(facts).lead.variant;
const leadText = (facts: Partial<ShareCardFacts>) => shareCardLeadText(cardOf(facts));
const secondText = (card: ShareCard) =>
  card.second ? `${shareCardFactText(card.second)} · ${card.second.size}` : null;

describe('shareCardOf: which fact leads', () => {
  it('leads with each rung as the examples in the design say', () => {
    expect(shareCardLeadText(shareCardOf(globalFacts) as ShareCard)).toBe('#850 in the world by stars');
    expect(secondText(shareCardOf(globalFacts) as ShareCard)).toBe('#3 in Vietnam by stars · of 41,200 developers');
    expect(shareCardLeadText(shareCardOf(countryFacts) as ShareCard)).toBe('#92 in Vietnam by followers');
    const language = shareCardOf(languageFacts) as ShareCard;
    expect(shareCardLeadText(language)).toBe('#64 in Rust worldwide');
    expect(language.lead).toMatchObject({ size: 'of 88,000 developers' });
    expect(language.second).toBeNull();
    const countryLanguage = shareCardOf(countryLanguageFacts) as ShareCard;
    expect(shareCardLeadText(countryLanguage)).toBe('#7 in Python in Vietnam');
    expect(secondText(countryLanguage)).toBe('Pro · top 20% by stars · of 1.2M developers');
    const tier = shareCardOf(tierFacts) as ShareCard;
    expect(shareCardLeadText(tier)).toBe('Expert · top 8% by contributions');
    expect(tier.second).toBeNull();
    expect(shareCardLeadText(shareCardOf(numbersFacts) as ShareCard)).toBe('12 stars · 6 followers');
    expect(shareCardLeadText(shareCardOf(heldFacts) as ShareCard)).toBe('Pro · top 20% by followers');
  });

  it('takes a world rank up to 1,000, a real one', () => {
    expect(leadText({ rankGlobal: ranksOf({ s: 1_000, c: 700_000, f: 2_000_000 }) })).toBe(
      '#1,000 in the world by stars',
    );
    expect(leadOf({ rankGlobal: ranksOf({ s: 1_001, c: 700_000, f: 2_000_000 }) })).toBe('tier');
    expect(leadOf({ rankGlobal: ranksOf({ sProvisional: 40, c: 700_000, f: 2_000_000 }) })).toBe('tier');
  });

  it('takes a country rank up to 100 in the top tenth of its list', () => {
    const country = (rank: number, users: number) => ({
      rankCountry: ranksOf({ s: 40_000, c: rank, f: 50_000 }),
      tiersCountry: listsOf({ s: 41_200, c: users, f: 52_100 }),
    });
    expect(leadText(country(100, 1_000))).toBe('#100 in Vietnam by contributions');
    expect(leadOf(country(100, 999))).not.toBe('country-c');
    expect(leadOf(country(101, 100_000))).not.toBe('country-c');
    expect(leadOf(country(1, 10))).toBe('country-c');
    expect(leadOf(country(1, 9))).not.toBe('country-c');
    expect(leadOf({ ...country(1, 1_000), rankCountry: ranksOf({ cProvisional: 1 }) })).not.toBe('country-c');
  });

  it('takes a language rank worldwide up to 100 in the top tenth of its list', () => {
    const rust = (rank: number, users: number) => ({
      languages: [languageOf('Rust', { rankGlobal: rank, usersGlobal: users })],
    });
    expect(leadText(rust(100, 1_000))).toBe('#100 in Rust worldwide');
    expect(leadOf(rust(100, 999))).toBe('numbers');
    expect(leadOf(rust(101, 1_000_000))).toBe('numbers');
  });

  it('takes a language rank in the country up to 10, on a list of 100 or more', () => {
    const python = (rank: number, users: number) => ({
      languages: [languageOf('Python', { rankCountry: rank, usersCountry: users })],
    });
    expect(leadText(python(10, 100))).toBe('#10 in Python in Vietnam');
    expect(leadOf(python(10, 99))).toBe('numbers');
    expect(leadOf(python(11, 5_000))).toBe('numbers');
    expect(leadOf({ ...python(1, 5_000), country: null })).toBe('numbers');
  });

  it('takes a tier of Pro or above, never Skilled', () => {
    // Pro is the top 12–25% of the list; Skilled the 25–50% below it.
    const users = GLOBAL_USERS.c;
    expect(leadText({ rankGlobal: ranksOf({ s: 900_000, c: Math.round(users * 0.2), f: 2_000_000 }) })).toBe(
      'Pro · top 20% by contributions',
    );
    expect(leadOf({ rankGlobal: ranksOf({ s: 900_000, c: Math.round(users * 0.3), f: 2_000_000 }) })).toBe('numbers');
  });

  it('never shows a share wider than its tier', () => {
    // The share rounds up past 10%: 22% would read "top 30%", wider than Pro's 25%, and 11% "top 20%", wider than
    // Expert's 12%. The share is held at the tier's own bound.
    const stars = (share: number) => ({ rankGlobal: ranksOf({ s: Math.round(GLOBAL_USERS.s * share) }) });
    expect(leadText(stars(0.22))).toBe('Pro · top 25% by stars');
    expect(leadText(stars(0.11))).toBe('Expert · top 12% by stars');
    // Within the bound the share is as rounded.
    expect(leadText(stars(0.2))).toBe('Pro · top 20% by stars');
    expect(leadText(stars(0.08))).toBe('Expert · top 8% by stars');
    expect(leadText(stars(0.005))).toBe('Legend · top 0.5% by stars');
  });

  it('never shows a share narrower than its tier reaches on the list’s own table', () => {
    // A small list's table: every tier holds at least five ranks, so on 100 developers Legend to Pro end at ranks 5,
    // 10, 15, 21 and 33, wider than the fractions (Master's 6% would be rank 6).
    const ends = [5, 10, 15, 21, 33, 60, 100];
    const smallTable: TierTable = ends.map((maxRank, at) => ({
      tier: 7 - at,
      level: 1,
      minRank: at ? ends[at - 1] + 1 : 1,
      maxRank,
      minValue: 5,
    }));
    const small = (rank: number) => ({
      rankCountry: ranksOf({ s: 40_000, c: rank, f: 50_000 }),
      tiersCountry: { users: { ...VIETNAM_USERS, c: 100 }, tiers: { ...listsOf(VIETNAM_USERS).tiers, c: smallTable } },
    });
    expect(leadText(small(15))).toBe('Master · top 15% in Vietnam by contributions');
    expect(leadText(small(12))).toBe('Master · top 15% in Vietnam by contributions');
    expect(leadText(small(18))).toBe('Expert · top 20% in Vietnam by contributions');
    expect(leadText(small(22))).toBe('Pro · top 30% in Vietnam by contributions');
    // As the second line, under a world rank on another list.
    const second = cardOf({ ...small(15), rankGlobal: ranksOf({ s: 850, c: 700_000, f: 2_000_000 }) });
    expect(shareCardLeadText(second)).toBe('#850 in the world by stars');
    expect(secondText(second)).toBe('Master · top 15% in Vietnam by contributions · of 100 developers');
    // On a large list the table follows the fractions, and the fraction's bound holds.
    const large = cardOf({ rankGlobal: ranksOf({ s: 850, c: Math.round(GLOBAL_USERS.c * 0.22), f: 2_000_000 }) });
    expect(secondText(large)).toBe('Pro · top 25% by contributions · of 860,000 developers');
  });

  it('takes a country tier only on a list of 100 or more, a provisional rank too', () => {
    const country = (users: number) => ({
      rankCountry: ranksOf({ fProvisional: Math.round(users * 0.05) }),
      tiersCountry: listsOf({ s: 41_200, c: 30_400, f: users }),
    });
    expect(leadText(country(2_000))).toBe('Master · top 5% in Vietnam by followers');
    expect(cardOf(country(2_000)).lead).toMatchObject({ size: 'of 2,000 developers' });
    expect(leadOf(country(99))).toBe('numbers');
  });

  it.each([0, -1])("takes the last run's tier when the provisional rank is %i", (sProvisional) => {
    const run = Math.round(GLOBAL_USERS.s * 0.1);
    expect(leadText({ rankGlobal: ranksOf({ s: run, sProvisional }) })).toBe('Expert · top 10% by stars');
    expect(leadOf({ rankGlobal: ranksOf({ s: 400_000, sProvisional }) })).toBe('numbers');
    expect(leadOf({ rankGlobal: ranksOf({ sProvisional }) })).toBe('numbers');
  });

  it('picks the highest tier, then the smaller share, then worldwide, then stars, contributions, followers', () => {
    const at = (share: number, users: number) => Math.round(users * share);
    // Expert by stars worldwide beats Pro by contributions.
    expect(
      leadText({
        rankGlobal: ranksOf({ s: at(0.1, GLOBAL_USERS.s), c: at(0.2, GLOBAL_USERS.c), f: 2_000_000 }),
      }),
    ).toBe('Expert · top 10% by stars');
    // Two Experts: the smaller share leads.
    expect(
      leadText({
        rankGlobal: ranksOf({ s: at(0.1, GLOBAL_USERS.s), c: at(0.065, GLOBAL_USERS.c), f: 2_000_000 }),
      }),
    ).toBe('Expert · top 7% by contributions');
    // The same share worldwide and in the country: worldwide.
    expect(
      leadText({
        rankGlobal: ranksOf({ s: at(0.1, GLOBAL_USERS.s), c: 700_000, f: 2_000_000 }),
        rankCountry: ranksOf({ s: 40_000, c: at(0.1, 30_400), f: 50_000 }),
      }),
    ).toBe('Expert · top 10% by stars');
  });

  it('breaks a tie between ranks: stars, contributions, followers; a language earlier in the profile', () => {
    expect(leadText({ rankGlobal: ranksOf({ s: 500, c: 500, f: 500 }) })).toBe('#500 in the world by stars');
    expect(cardOf({ rankGlobal: ranksOf({ s: 2_000_000, c: 500, f: 500 }) }).lead.variant).toBe('global-c');
    expect(
      leadText({
        languages: [
          languageOf('Go', { rankGlobal: 9, usersGlobal: 400_000 }),
          languageOf('Rust', { rankGlobal: 9, usersGlobal: 100_000 }),
        ],
      }),
    ).toBe('#9 in Go worldwide');
    expect(
      leadText({
        languages: [
          languageOf('Go', { rankGlobal: 9, usersGlobal: 400_000 }),
          languageOf('Rust', { rankGlobal: 8, usersGlobal: 100_000 }),
        ],
      }),
    ).toBe('#8 in Rust worldwide');
  });

  it('skips languages that are not programming languages', () => {
    for (const name of ['HTML', 'CSS', 'Jupyter Notebook', 'Dockerfile', 'tex', 'Rich Text Format']) {
      expect(isProgrammingLanguage(name), name).toBe(false);
      expect(leadOf({ languages: [languageOf(name, { rankGlobal: 1, usersGlobal: 100_000 })] }), name).toBe('numbers');
    }
    expect(isProgrammingLanguage('Shell')).toBe(true);
    expect(
      leadText({
        languages: [
          languageOf('HTML', { rankGlobal: 1, usersGlobal: 100_000 }),
          languageOf('Shell', { rankGlobal: 3, usersGlobal: 100_000 }),
        ],
      }),
    ).toBe('#3 in Shell worldwide');
  });

  it('does not take a fact whose list size is missing', () => {
    expect(leadOf({ rankGlobal: ranksOf({ s: 10 }), tiersGlobal: null })).toBe('numbers');
    expect(leadOf({ rankCountry: ranksOf({ s: 1 }), tiersCountry: null })).toBe('numbers');
    expect(leadOf({ languages: [languageOf('Rust', { rankGlobal: 1 })] })).toBe('numbers');
    expect(leadOf({ languages: [languageOf('Rust', { rankCountry: 1 })] })).toBe('numbers');
  });

  it('takes no country fact for a profile with no country', () => {
    const card = cardOf({
      country: null,
      rankCountry: ranksOf({ s: 1 }),
      languages: [languageOf('Rust', { rankCountry: 1, usersCountry: 5_000 })],
    });
    expect(card.lead.variant).toBe('numbers');
  });

  it('while the stars are held, takes nothing that rests on stars, and draws the counted stars', () => {
    const held: Partial<ShareCardFacts> = {
      starsHeld: true,
      rankGlobal: ranksOf({ s: 3, c: 700_000, f: 2_000_000 }),
      rankCountry: ranksOf({ s: 1, c: 29_000, f: 50_000 }),
      languages: [languageOf('Rust', { rankGlobal: 1, usersGlobal: 100_000, rankCountry: 1, usersCountry: 5_000 })],
    };
    const card = cardOf(held);
    expect(card.lead.variant).toBe('numbers');
    expect(card.variants).toEqual(['numbers']);
    expect(shareCardLeadText(card)).toBe('400 stars · 300 contribution stars · 200 followers');
    expect(cardOf({ ...held, starsHeld: false }).lead.variant).toBe('global-s');
    // Contributions and followers still lead.
    expect(leadText({ ...held, rankGlobal: ranksOf({ s: 3, c: 70, f: 2_000_000 }) })).toBe(
      '#70 in the world by contributions',
    );
  });

  it('holds the stars under either status of a review', () => {
    const read = (status: StarsReviewStatus | null) =>
      toShareCardFacts({
        user: {
          login: 'octo',
          s: 10,
          starsReview: status ? { status } : null,
          sLangs: [{ name: 'Rust', rankGlobal: { s: 3 }, tiersGlobal: { sUsers: 100 } }],
        },
      });
    expect(read(StarsReviewStatus.Reviewing)?.starsHeld).toBe(true);
    expect(read(StarsReviewStatus.NotCounted)?.starsHeld).toBe(true);
    expect(read(null)?.starsHeld).toBe(false);
    expect(read(null)?.languages).toEqual([
      { name: 'Rust', rankGlobal: 3, rankCountry: null, usersGlobal: 100, usersCountry: null },
    ]);
    expect(toShareCardFacts({ user: null })).toBeNull();
  });

  it('draws the numbers card for a profile on no list, and nothing for one with no count', () => {
    expect(shareCardLeadText(shareCardOf(numbersOneFacts) as ShareCard)).toBe('3 stars');
    expect(shareCardOf({ ...numbersOneFacts, s: 0 })).toBeNull();
    expect(shareCardOf({ ...numbersOneFacts, s: null, c: null, f: null })).toBeNull();
  });
});

describe('shareCardOf: the second line and the counts', () => {
  it('takes the nearest lower rung before a second fact of the same rung', () => {
    const card = cardOf({
      rankGlobal: ranksOf({ s: 850, c: 700_000, f: 990 }),
      rankCountry: ranksOf({ s: 3, c: 29_000, f: 50_000 }),
    });
    expect(shareCardLeadText(card)).toBe('#850 in the world by stars');
    expect(secondText(card)).toBe('#3 in Vietnam by stars · of 41,200 developers');
  });

  it('takes the next fact of the same rung when no lower rung has one', () => {
    const card = cardOf({
      rankGlobal: ranksOf({ s: 850, c: 700_000, f: 990 }),
      tiersGlobal: { ...listsOf(GLOBAL_USERS), tiers: { s: [], c: [], f: [] } },
    });
    expect(secondText(card)).toBe('#990 in the world by followers · of 2.4M developers');
  });

  it('never follows a rank with the tier on its own list: the best tier on the other five instead', () => {
    // #92 in Vietnam by followers is Legend there; that line would say the lead again.
    const own = cardOf({ rankCountry: ranksOf({ s: 40_000, c: 29_000, f: 92 }) });
    expect(shareCardLeadText(own)).toBe('#92 in Vietnam by followers');
    expect(own.second).toBeNull();
    // The tier on its own list still leads the `tier` variant, as the best of all lists.
    expect(shareCardLeadText(cardOf({ rankCountry: ranksOf({ s: 40_000, c: 29_000, f: 92 }) }, { lead: 'tier' }))).toBe(
      'Legend · top 0.5% in Vietnam by followers',
    );

    const other = shareCardOf(countryFacts) as ShareCard;
    expect(secondText(other)).toBe('Elite · top 2% by followers · of 2.4M developers');
    const long = shareCardOf(longFacts) as ShareCard;
    expect(shareCardLeadText(long)).toBe('#1 in Bosnia and Herzegovina by contributions');
    expect(secondText(long)).toBe('Legend · top 0.5% by contributions · of 860,000 developers');

    // A world rank skips the world list's tier, and takes the country's on the same count.
    const world = cardOf({
      rankGlobal: ranksOf({ s: 900_000, c: 700_000, f: 990 }),
      rankCountry: ranksOf({ s: 40_000, c: 29_000, f: 600 }),
    });
    expect(shareCardLeadText(world)).toBe('#990 in the world by followers');
    expect(world.second).toMatchObject({ variant: 'tier', words: 'top 2% in Vietnam by followers' });
  });

  it('names a country as the site’s sentences do', () => {
    const states = { country: 'United States', rankCountry: ranksOf({ s: 40_000, c: 29_000, f: 92 }) };
    expect(leadText(states)).toBe('#92 in the United States by followers');
    expect(shareCardLeadText(cardOf(states, { lead: 'tier' }))).toBe(
      'Legend · top 0.5% in the United States by followers',
    );
    const python = {
      country: 'United States',
      languages: [languageOf('Python', { rankCountry: 7, usersCountry: 3_100 })],
    };
    expect(leadText(python)).toBe('#7 in Python in the United States');
  });

  it('draws a second line too long for one line without its list’s size, at the smaller size', () => {
    const fact = (country: string) => ({
      variant: 'tier' as const,
      rung: 5 as const,
      big: 'Legend',
      words: `top 1% in ${country} by contributions`,
      size: 'of 2,950 developers',
    });
    expect(shareCardSecondOf(fact('Vietnam'))).toEqual({ size: 26, withListSize: true });
    expect(shareCardSecondOf(fact('the United Arab Emirates'))).toEqual({ size: 24, withListSize: true });
    expect(shareCardSecondOf(fact('the Democratic Republic of the Congo'))).toEqual({ size: 24, withListSize: false });
    expect(textWidthOf(shareCardFactText(fact('the Democratic Republic of the Congo')), 24)).toBeLessThanOrEqual(
      SHARE_CARD_INNER_WIDTH,
    );
  });

  it('with no tier on the other lists, takes the next fact of the lead’s own rung, else nothing', () => {
    // Lists too small for a tier: only the ranks qualify.
    const small = { country: 'Andorra', tiersCountry: listsOf({ s: 40, c: 60, f: 80 }) };
    const two = cardOf({ ...small, rankCountry: ranksOf({ s: 2, c: 3, f: 40 }) });
    expect(shareCardLeadText(two)).toBe('#2 in Andorra by stars');
    expect(secondText(two)).toBe('#3 in Andorra by contributions · of 60 developers');
    const one = cardOf({ ...small, rankCountry: ranksOf({ s: 2, c: 30, f: 40 }) });
    expect(shareCardLeadText(one)).toBe('#2 in Andorra by stars');
    expect(one.second).toBeNull();
  });

  it('leaves a language lead and a tier lead as they were', () => {
    expect(secondText(shareCardOf(countryLanguageFacts) as ShareCard)).toBe(
      'Pro · top 20% by stars · of 1.2M developers',
    );
    expect((shareCardOf(languageFacts) as ShareCard).second).toBeNull();
    const tier = shareCardOf(tierFacts) as ShareCard;
    expect(shareCardLeadText(tier)).toBe('Expert · top 8% by contributions');
    expect(tier.second).toBeNull();
  });

  it('has no second line under a tier alone, nor on the numbers card', () => {
    expect((shareCardOf(tierFacts) as ShareCard).second).toBeNull();
    expect((shareCardOf(numbersThreeFacts) as ShareCard).second).toBeNull();
  });

  it('shows the counts above zero under a rank or a tier, compact from 10,000, none on the numbers card', () => {
    expect((shareCardOf(globalFacts) as ShareCard).numbers.map(({ value, label }) => `${value} ${label}`)).toEqual([
      '18.4k stars',
      '2,310 contribution stars',
      '1,204 followers',
    ]);
    expect(cardOf({ rankGlobal: ranksOf({ s: 10 }), s: 9_999, c: 0, f: 1 }).numbers).toEqual([
      { list: 's', value: '9,999', label: 'stars' },
      { list: 'f', value: '1', label: 'follower' },
    ]);
    const numbers = shareCardOf(numbersThreeFacts) as ShareCard;
    expect(numbers.numbers).toEqual([]);
    expect(numbers.lead).toMatchObject({ topLanguage: 'TypeScript' });
  });

  it('lists every fact that qualifies, in rung order, the automatic lead first', () => {
    expect((shareCardOf(globalFacts) as ShareCard).variants).toEqual(['global-s', 'country-s', 'tier', 'numbers']);
    expect((shareCardOf(languageFacts) as ShareCard).variants).toEqual(['lang:Rust', 'numbers']);
  });

  it('leads with a chosen fact that qualifies, and ignores one that does not', () => {
    const chosen = shareCardOf(globalFacts, { lead: 'country-s' }) as ShareCard;
    expect(shareCardLeadText(chosen)).toBe('#3 in Vietnam by stars');
    expect(chosen.second?.variant).toBe('tier');
    expect((shareCardOf(globalFacts, { lead: 'numbers' }) as ShareCard).lead.variant).toBe('numbers');
    expect((shareCardOf(globalFacts, { lead: 'global-f' }) as ShareCard).lead.variant).toBe('global-s');
  });

  it('says which lead was chosen: none when the automatic one leads, asked for by name too', () => {
    const chosenOf = (lead?: string) => (shareCardOf(globalFacts, { lead }) as ShareCard).chosen;
    expect(chosenOf('country-s')).toBe('country-s');
    expect(chosenOf('numbers')).toBe('numbers');
    for (const lead of [undefined, 'global-s', 'global-f', 'nope']) expect(chosenOf(lead)).toBeNull();
    expect((shareCardOf(numbersFacts, { lead: 'numbers' }) as ShareCard).chosen).toBeNull();
  });

  it('lists its leads for the dialog in the card’s words, the automatic one first and the counts last', () => {
    expect(shareCardOptionsOf(manyFacts)).toEqual([
      { variant: 'global-s', label: '#850 in the world by stars' },
      { variant: 'country-s', label: '#3 in Vietnam by stars' },
      { variant: 'country-f', label: '#88 in Vietnam by followers' },
      { variant: 'lang:TypeScript', label: '#41 in TypeScript worldwide' },
      { variant: 'country-lang:TypeScript', label: '#2 in TypeScript in Vietnam' },
      { variant: 'country-lang:Rust', label: '#6 in Rust in Vietnam' },
      { variant: 'tier', label: 'Legend · top 0.01% in Vietnam by stars' },
      { variant: 'numbers', label: '18.4k stars · 2,310 contribution stars · 1,204 followers' },
    ]);
    for (const facts of [manyFacts, globalFacts, languageFacts, numbersFacts]) {
      expect(shareCardOptionsOf(facts).map(({ variant }) => variant)).toEqual(shareCardOf(facts)?.variants);
    }
    expect(shareCardOptionsOf({ ...numbersOneFacts, s: 0 })).toEqual([]);
  });
});

describe('the words, the type and the address', () => {
  it('writes the alt text in the card’s words', () => {
    expect(shareCardAltOf(shareCardOf(globalFacts) as ShareCard)).toBe(
      'minh-nguyen on GitRanks: #850 in the world by stars',
    );
    expect(shareCardAltOf(shareCardOf(tierFacts) as ShareCard)).toBe(
      'ana-souza on GitRanks: Expert · top 8% by contributions',
    );
    expect(shareCardAltOf(shareCardOf(numbersFacts) as ShareCard)).toBe(
      'new-dev-2026 on GitRanks: 12 stars · 6 followers',
    );
  });

  it('sets long words smaller', () => {
    expect(shareCardWordsSize('in the world by stars')).toBe(44);
    expect(shareCardWordsSize('in the world by followers')).toBe(44);
    expect(shareCardWordsSize('in the world by contributions')).toBe(36);
    expect(shareCardWordsSize('in Bosnia and Herzegovina by contributions')).toBe(36);
  });

  it('steps a login down by its width, so the avatar and the login stay inside the centre square', () => {
    const widthOf = (login: string) => {
      const { size, avatar, gap } = shareCardIdentityOf(login);
      return avatar + gap + textWidthOf(login, size);
    };
    expect(shareCardIdentityOf('octocat')).toEqual({ size: 40, avatar: 76, gap: 20 });
    expect(shareCardIdentityOf('a-twenty-char-login1').size).toBe(40);
    // Twenty characters, but wide ones.
    for (const login of ['MohammedMahmoudAmmar', 'WOW-MOM-COMMUNITY-HQ']) {
      expect(shareCardIdentityOf(login).size).toBeLessThan(40);
      expect(widthOf(login)).toBeLessThanOrEqual(SHARE_CARD_SAFE_WIDTH);
    }
    // Letters that look narrow but are not.
    for (const login of ['r'.repeat(39), 'rustrustrustrustrustrustrust']) {
      expect(shareCardIdentityOf(login).size).toBeLessThan(40);
      expect(widthOf(login)).toBeLessThanOrEqual(SHARE_CARD_SAFE_WIDTH);
    }
    expect(shareCardIdentityOf('M'.repeat(28))).toEqual({ size: 24, avatar: 56, gap: 16 });
    // Past the smallest step the login keeps it, never wrapped or cut.
    expect(shareCardIdentityOf('M'.repeat(39))).toEqual({ size: 24, avatar: 56, gap: 16 });
    expect(shareCardIdentityOf(longFacts.login)).toEqual({ size: 24, avatar: 56, gap: 16 });
  });

  it('keeps the numbers inside the centre square: three counts closer, larger counts smaller, never wrapped', () => {
    const counts = ((shareCardOf(numbersThreeFacts) as ShareCard).lead as ShareCardNumbers).counts;
    expect(counts.map(({ value }) => value)).toEqual(['412', '37', '120']);
    expect(shareCardFiguresOf(counts)).toEqual({ size: 84, gap: 40 });
    expect(shareCardFiguresWidthOf(counts, 84, 40)).toBeLessThanOrEqual(SHARE_CARD_SAFE_WIDTH);
    expect(shareCardFiguresWidthOf(counts, 84, 56)).toBeGreaterThan(SHARE_CARD_SAFE_WIDTH);

    const two = ((shareCardOf(numbersFacts) as ShareCard).lead as ShareCardNumbers).counts;
    expect(shareCardFiguresOf(two)).toEqual({ size: 84, gap: 56 });
    const one = ((shareCardOf(numbersOneFacts) as ShareCard).lead as ShareCardNumbers).counts;
    expect(shareCardFiguresOf(one)).toEqual({ size: 140, gap: 0 });

    // One more figure on the stars count tips the row past the square at 84, so the figures step down.
    const wider = counts.map((count, index) => (index === 0 ? { ...count, value: '4,120' } : count));
    expect(shareCardFiguresWidthOf(wider, 84, 40)).toBeGreaterThan(SHARE_CARD_SAFE_WIDTH);
    const fitted = shareCardFiguresOf(wider);
    expect(fitted.size).toBeLessThan(84);
    expect(shareCardFiguresWidthOf(wider, fitted.size, fitted.gap)).toBeLessThanOrEqual(SHARE_CARD_SAFE_WIDTH);

    // The widest counts there are: every figure at six characters still fits.
    for (const value of [9_999, 98_700, 999_949, 1_234_567].map(shareCardCountText)) {
      const large = counts.map((count) => ({ ...count, value }));
      const { size, gap } = shareCardFiguresOf(large);
      expect(shareCardFiguresWidthOf(large, size, gap)).toBeLessThanOrEqual(SHARE_CARD_SAFE_WIDTH);
    }
  });

  it('is addressed by the stored login and a version of what it draws', () => {
    const card = shareCardOf(globalFacts) as ShareCard;
    expect(card.address).toBe('gitranks.com/profile/minh-nguyen');
    expect(shareCardUrlOf(card)).toBe(`/profile/minh-nguyen/card.png?v=${shareCardVersionOf(card)}`);
    expect(shareCardVersionOf(shareCardOf(globalFacts) as ShareCard)).toBe(shareCardVersionOf(card));
    for (const changed of [
      { ...globalFacts, f: 1_205 },
      { ...globalFacts, avatarUrl: 'https://avatars.githubusercontent.com/u/1001?v=5' },
      { ...globalFacts, rankCountry: ranksOf({ s: 4, c: 900, f: 1_100 }) },
      { ...globalFacts, login: 'Minh-Nguyen' },
    ]) {
      expect(shareCardVersionOf(shareCardOf(changed) as ShareCard)).not.toBe(shareCardVersionOf(card));
    }
  });

  it('carries a chosen lead and dark in its address and its link, each with its own version', () => {
    const versions = new Set<string>();
    for (const [choice, query, link] of [
      [{}, '?', ''],
      [{ lead: 'global-s', theme: 'light' }, '?', ''],
      [{ lead: 'country-s' }, '?lead=country-s&', '?card=country-s'],
      [{ theme: 'dark' }, '?theme=dark&', '?theme=dark'],
      [{ lead: 'country-s', theme: 'dark' }, '?lead=country-s&theme=dark&', '?card=country-s&theme=dark'],
      [{ lead: 'nope', theme: 'blue' }, '?', ''],
    ] as const) {
      const card = shareCardOf(globalFacts, choice) as ShareCard;
      versions.add(shareCardVersionOf(card));
      expect(shareCardUrlOf(card)).toBe(`/profile/minh-nguyen/card.png${query}v=${shareCardVersionOf(card)}`);
      expect(shareCardLinkOf(card)).toBe(`/profile/minh-nguyen${link}`);
    }
    expect(versions.size).toBe(4);
  });
});
