import { profileCardPath, profileSharePath } from './paths';
import { MIN_PROFILES_THRESHOLD, TIER_FRACTIONS, TIER_NAMES } from '@/app/app.consts';
import { isRankedIn } from '@/badge/utils/is-ranked-in';
import type { TierTable, UserListFacts } from '@/badge/v3/facts';
import { formatCompact, formatFull, topShare } from '@/badge/v3/format';
import { userTierOf } from '@/badge/v3/shields';
import type { By, Scope } from '@/badge/v3/types';
import { UserRankProp } from '@/types/ranking.types';
import { countryInSentence } from '@/utils/country-in-sentence';
import { getPercentileRank } from '@/utils/get-percentile-rank';

/*
 * The picture a posted link to a profile shows: the person's strongest fact, large, then the next one, then their
 * numbers. Pure, from the profile's public numbers alone, so the picture, the page's link preview and the design
 * catalogue use the same rules; this file is their only home.
 *
 * The facts, first match wins (rungs 1–6): a world rank of 1,000 or better; a country rank of 100 or better in the
 * top 10% of that country's list; a language rank worldwide of 100 or better in the top 10% of its list; a language
 * rank in the country of 10 or better on a list of 100 or more; a tier of Pro or above on some list; else the
 * person's own counts. While the profile's stars are held back, nothing that rests on stars leads.
 */

/** The three lists: stars on own repositories, contribution stars, followers. */
export type ShareCardList = 's' | 'c' | 'f';

const LISTS: readonly ShareCardList[] = ['s', 'c', 'f'];

/** A language the profile is ranked in by stars, worldwide and in its country, with the sizes of both lists. */
export type ShareCardLanguage = {
  name: string;
  rankGlobal: number | null;
  rankCountry: number | null;
  usersGlobal: number | null;
  usersCountry: number | null;
};

/** What a profile's picture is decided from. */
export type ShareCardFacts = UserListFacts & {
  login: string;
  avatarUrl: string | null;
  /** The profile's stars are under review or do not count: no fact that rests on stars leads. */
  starsHeld: boolean;
  /** The profile's top languages by stars, its biggest first. */
  languages: ShareCardLanguage[];
};

/** Which fact a picture leads with: the ids a link may name to choose one. */
export type ShareCardVariant =
  | `global-${ShareCardList}`
  | `country-${ShareCardList}`
  | `lang:${string}`
  | `country-lang:${string}`
  | 'tier'
  | 'numbers';

/** A rank or a tier: the large text, the words under it and the size of its list. */
export type ShareCardFact = {
  variant: Exclude<ShareCardVariant, 'numbers'>;
  /** 1–4 a rank, 5 a tier. */
  rung: 1 | 2 | 3 | 4 | 5;
  /** `#850`, or a tier's name. */
  big: string;
  /** "in the world by stars", "top 8% by contributions". */
  words: string;
  /** "of 1.2M developers". */
  size: string;
};

/** One of the person's counts: "412" over "stars". */
export type ShareCardCount = { list: ShareCardList; value: string; label: string };

/** The card of a profile with no rank, rank or tier, to lead with: its counts and its top language. */
export type ShareCardNumbers = { variant: 'numbers'; counts: ShareCardCount[]; topLanguage: string | null };

/** What the picture draws. */
export type ShareCard = {
  login: string;
  avatarUrl: string | null;
  lead: ShareCardFact | ShareCardNumbers;
  /** The next fact, smaller; never on the numbers card. */
  second: ShareCardFact | null;
  /** The counts under a rank or a tier; empty on the numbers card, whose counts are its lead. */
  numbers: ShareCardCount[];
  /** Every fact that may lead this profile's picture, in rung order: the automatic lead first. */
  variants: ShareCardVariant[];
  /** The lead a link chose instead of the automatic one; null when the automatic one leads. */
  chosen: ShareCardVariant | null;
  theme: ShareCardTheme;
  /** The profile's address, as the picture prints it. */
  address: string;
};

/** The picture's colours: light, or dark when a link asks for it. */
export type ShareCardTheme = 'light' | 'dark';

/** A fact the picture may lead with, as the Share dialog lists it: its id in a link, and its words. */
export type ShareCardOption = { variant: ShareCardVariant; label: string };

/** The choice a link carries; a lead that does not qualify is ignored, and any theme but dark is light. */
export type ShareCardChoice = { lead?: string | null; theme?: string | null };

/** A world rank leads from here up. */
const GLOBAL_TOP = 1_000;
/** A country rank leads from here up, and a language rank worldwide. */
const LIST_TOP = 100;
/** A country's or a language's rank leads only in the top tenth of its list: `rank × 10 ≤ size`. */
const LIST_SHARE = 10;
/** A language rank in the country leads from here up, on a list of `MIN_PROFILES_THRESHOLD` or more. */
const COUNTRY_LANGUAGE_TOP = 10;
/** The lowest tier that leads: Pro, the top 25%. */
const LEAD_TIER = TIER_NAMES.indexOf('Pro') + 1;

/** Markup, style, notebook and build-file languages: never a language fact. */
const NOT_PROGRAMMING = new Set(
  [
    'HTML',
    'CSS',
    'SCSS',
    'Sass',
    'Less',
    'Stylus',
    'Jupyter Notebook',
    'TeX',
    'Markdown',
    'MDX',
    'Dockerfile',
    'Makefile',
    'CMake',
    'Batchfile',
    'Roff',
    'Rich Text Format',
  ].map((name) => name.toLowerCase()),
);

/** Whether a language can be a language fact: a programming language. Shell is one. */
export const isProgrammingLanguage = (name: string) => !NOT_PROGRAMMING.has(name.toLowerCase());

const BY: Record<ShareCardList, By> = { s: 'stars', c: 'contributions', f: 'followers' };

/** "412", "4,120", "18.4k": counts compact from 10,000. */
export const shareCardCountText = (value: number) => (value >= 10_000 ? formatCompact(value) : formatFull(value));

/** "of 41,200 developers", "of 1.2M developers": a list's size, compact from a million. */
const sizeText = (users: number) => `of ${users >= 1_000_000 ? formatCompact(users) : formatFull(users)} developers`;

const COUNT_LABELS: Record<ShareCardList, [one: string, many: string]> = {
  s: ['star', 'stars'],
  c: ['contribution star', 'contribution stars'],
  f: ['follower', 'followers'],
};

/** The person's counts above zero: stars, contribution stars, followers. */
function countsOf(facts: Pick<ShareCardFacts, ShareCardList>): ShareCardCount[] {
  return LISTS.flatMap((list) => {
    const value = facts[list] ?? 0;
    if (value <= 0) return [];
    return [{ list, value: shareCardCountText(value), label: COUNT_LABELS[list][value === 1 ? 0 : 1] }];
  });
}

/** A rank fact with the number that orders it within its rung. */
type Ranked = { fact: ShareCardFact; rank: number };

const byRank = (a: Ranked, b: Ranked) => a.rank - b.rank;

/** Rungs 1 and 2: a real rank (never a provisional one) on a list the profile is in, with the list's size. */
function listRanks(facts: ShareCardFacts, scope: Scope): Ranked[] {
  const ranks = scope === 'country' ? (facts.country ? facts.rankCountry : null) : facts.rankGlobal;
  const lists = scope === 'country' ? facts.tiersCountry : facts.tiersGlobal;
  if (!ranks || !lists) return [];
  return LISTS.flatMap((list): Ranked[] => {
    if (list === 's' && facts.starsHeld) return [];
    const rank = ranks[list];
    const users = lists.users[list];
    if (!rank || !users || !isRankedIn(UserRankProp[list], facts, ranks)) return [];
    const qualifies = scope === 'global' ? rank <= GLOBAL_TOP : rank <= LIST_TOP && rank * LIST_SHARE <= users;
    if (!qualifies) return [];
    const where = scope === 'global' ? 'in the world' : `in ${countryInSentence(facts.country ?? '')}`;
    return [
      {
        rank,
        fact: {
          variant: `${scope}-${list}`,
          rung: scope === 'global' ? 1 : 2,
          big: `#${formatFull(rank)}`,
          words: `${where} by ${BY[list]}`,
          size: sizeText(users),
        },
      },
    ];
  }).sort(byRank);
}

/** Rungs 3 and 4: a programming language's rank by stars, worldwide or in the country. */
function languageRanks(facts: ShareCardFacts, scope: Scope): Ranked[] {
  if (facts.starsHeld || (scope === 'country' && !facts.country)) return [];
  return facts.languages
    .flatMap((language): Ranked[] => {
      if (!isProgrammingLanguage(language.name)) return [];
      const rank = scope === 'country' ? language.rankCountry : language.rankGlobal;
      const users = scope === 'country' ? language.usersCountry : language.usersGlobal;
      if (!rank || !users) return [];
      const qualifies =
        scope === 'global'
          ? rank <= LIST_TOP && rank * LIST_SHARE <= users
          : rank <= COUNTRY_LANGUAGE_TOP && users >= MIN_PROFILES_THRESHOLD;
      if (!qualifies) return [];
      return [
        {
          rank,
          fact: {
            variant: scope === 'global' ? `lang:${language.name}` : `country-lang:${language.name}`,
            rung: scope === 'global' ? 3 : 4,
            big: `#${formatFull(rank)}`,
            words:
              scope === 'global'
                ? `in ${language.name} worldwide`
                : `in ${language.name} in ${countryInSentence(facts.country ?? '')}`,
            size: sizeText(users),
          },
        },
      ];
    })
    .sort(byRank);
}

/**
 * The share a tier covers, in percent, so the share shown beside it never reads wider than the tier: its own fraction
 * and every tier above it ("Pro" is the top 25%), or, where the list's own table reaches further down, as a small
 * list's does, the share of the table's last rank in that tier (rank 15 of 100 is the top 15%). A hair over a whole
 * percent is read as that percent.
 */
function tierShareOf(tier: number, table: TierTable, users: number): number {
  const fractions = Math.round(TIER_FRACTIONS.slice(tier - 1).reduce((sum, fraction) => sum + fraction, 0) * 1000) / 10;
  const last = Math.max(0, ...table.filter((row) => row.tier === tier).map((row) => row.maxRank));
  return Math.max(fractions, Math.ceil((last / users) * 100 - 0.05));
}

/**
 * Rung 5: the list with the highest tier, Pro or above, as the site computes tiers (a provisional rank counts here);
 * on a tie the smaller share, then worldwide before the country, then stars, contributions, followers. A country's
 * list needs `MIN_PROFILES_THRESHOLD` developers. The share shown is that list's own. `skip` leaves one list out.
 */
function bestTier(facts: ShareCardFacts, skip?: string): ShareCardFact | null {
  const found = (['global', 'country'] as const).flatMap((scope) => {
    const ranks = scope === 'country' ? facts.rankCountry : facts.rankGlobal;
    const lists = scope === 'country' ? facts.tiersCountry : facts.tiersGlobal;
    return LISTS.flatMap((list) => {
      if (list === 's' && facts.starsHeld) return [];
      if (`${scope}-${list}` === skip) return [];
      const users = lists?.users[list] ?? 0;
      if (scope === 'country' && users < MIN_PROFILES_THRESHOLD) return [];
      const tier = userTierOf(facts, BY[list], scope);
      if (!tier || tier.tier < LEAD_TIER) return [];
      const rank = ranks?.[`${list}Provisional`] ?? ranks?.[list];
      const percentile = getPercentileRank(rank, users);
      if (!topShare(rank, users) || percentile === null) return [];
      const share = `top ${Math.min(percentile, tierShareOf(tier.tier, lists?.tiers[list] ?? [], users))}%`;
      const where = scope === 'country' ? ` in ${countryInSentence(facts.country ?? '')}` : '';
      const fact: ShareCardFact = {
        variant: 'tier',
        rung: 5,
        big: TIER_NAMES[tier.tier - 1],
        words: `${share}${where} by ${BY[list]}`,
        size: sizeText(users),
      };
      return [{ tier: tier.tier, percentile, fact }];
    });
  });
  found.sort((a, b) => b.tier - a.tier || a.percentile - b.percentile);
  return found[0]?.fact ?? null;
}

/** A fact as one line of running text: "#3 in Vietnam by stars", "Expert · top 8% by contributions". */
export const shareCardFactText = (fact: ShareCardFact) =>
  fact.variant === 'tier' ? `${fact.big} · ${fact.words}` : `${fact.big} ${fact.words}`;

/** The counts as one line of running text: "412 stars · 37 contribution stars · 120 followers". */
export const shareCardCountsText = (counts: ShareCardCount[]) =>
  counts.map(({ value, label }) => `${value} ${label}`).join(' · ');

/** The lead as one line of running text, for the picture's alt text and the preview's description. */
export const shareCardLeadText = (card: Pick<ShareCard, 'lead'>) =>
  card.lead.variant === 'numbers' ? shareCardCountsText(card.lead.counts) : shareCardFactText(card.lead);

/** The address printed on the picture: the profile, without the scheme. */
export const shareCardAddressOf = (login: string) => `gitranks.com/profile/${login}`;

/** The facts that qualify, rung by rung, the best first in each. */
function rungsOf(facts: ShareCardFacts): ShareCardFact[][] {
  const tier = bestTier(facts);
  return [
    listRanks(facts, 'global'),
    listRanks(facts, 'country'),
    languageRanks(facts, 'global'),
    languageRanks(facts, 'country'),
  ]
    .map((ranked) => ranked.map(({ fact }) => fact))
    .concat([tier ? [tier] : []]);
}

/** Every lead this profile's picture may have, the automatic one first; empty for a profile with no picture. */
export function shareCardOptionsOf(facts: ShareCardFacts): ShareCardOption[] {
  const counts = countsOf(facts);
  if (!counts.length) return [];
  return [
    ...rungsOf(facts)
      .flat()
      .map((fact): ShareCardOption => ({ variant: fact.variant, label: shareCardFactText(fact) })),
    { variant: 'numbers', label: shareCardCountsText(counts) },
  ];
}

/**
 * A profile's picture: the strongest fact leads, the best fact of the nearest rung below it comes second (else the
 * next of its own rung; never the lead's own list again), and the counts close it. A chosen lead that qualifies leads
 * instead. Null when the profile has no count above zero: no picture, the avatar instead.
 */
export function shareCardOf(facts: ShareCardFacts, choice?: ShareCardChoice): ShareCard | null {
  const rungs = rungsOf(facts);
  const counts = countsOf(facts);
  const numbers: ShareCardNumbers | null = counts.length
    ? { variant: 'numbers', counts, topLanguage: facts.languages[0]?.name ?? null }
    : null;
  if (!numbers) return null;

  const all = rungs.flat();
  const variants: ShareCardVariant[] = [...all.map((fact) => fact.variant), 'numbers'];
  const chosen = choice?.lead ? (all.find((fact) => fact.variant === choice.lead) ?? null) : null;
  const lead = choice?.lead === 'numbers' ? numbers : (chosen ?? all[0] ?? numbers);

  return {
    login: facts.login,
    avatarUrl: facts.avatarUrl,
    lead,
    second: lead.variant === 'numbers' ? null : secondOf(secondRungsOf(facts, rungs, lead), lead),
    numbers: lead.variant === 'numbers' ? [] : counts,
    variants,
    chosen: lead.variant === variants[0] ? null : lead.variant,
    theme: choice?.theme === 'dark' ? 'dark' : 'light',
    address: shareCardAddressOf(facts.login),
  };
}

/**
 * The rungs the second line is taken from. Never the lead's own list again: a rank on a list nearly always carries
 * the top tier on that list, so under a rank on one of the six lists the tier is the best on the other five.
 */
function secondRungsOf(facts: ShareCardFacts, rungs: ShareCardFact[][], lead: ShareCardFact): ShareCardFact[][] {
  if (lead.rung > 2) return rungs;
  const tier = bestTier(facts, lead.variant);
  return [...rungs.slice(0, 4), tier ? [tier] : []];
}

/** The best fact of the nearest rung below the lead's that has one, else the next fact of its own rung. */
function secondOf(rungs: ShareCardFact[][], lead: ShareCardFact): ShareCardFact | null {
  for (const rung of rungs.slice(lead.rung)) {
    if (rung.length) return rung[0];
  }
  return rungs[lead.rung - 1].find((fact) => fact !== lead) ?? null;
}

/*
 * The type's steps. The picture is drawn without measuring its text, so widths are estimated from Inter's bold
 * letters.
 */

/** Inter Bold's advance widths, in ems, of the letters that differ most from the rest. */
const NARROW = 0.3;
const WIDTHS: Record<string, number> = {
  ' ': 0.26,
  f: 0.4,
  m: 0.9,
  r: 0.41,
  t: 0.37,
  w: 0.8,
  M: 0.88,
  W: 0.98,
  '#': 0.66,
  '%': 0.86,
};

/** Estimates run this much wide, so a line that is estimated to fit does. */
const MARGIN = 1.05;

/** A line's estimated width at a size. */
export function textWidthOf(text: string, size: number): number {
  let ems = 0;
  for (const letter of text) {
    if (letter in WIDTHS) ems += WIDTHS[letter];
    else if ("ijlI.,·:;'’".includes(letter)) ems += NARROW;
    else if (/[0-9]/.test(letter)) ems += 0.63;
    else if (letter !== letter.toLowerCase()) ems += 0.72;
    else ems += 0.6;
  }
  return ems * size * MARGIN;
}

/** The login's steps, largest first: the avatar, the gap and the login. */
const IDENTITY_STEPS = [
  { size: 40, avatar: 76, gap: 20 },
  { size: 30, avatar: 76, gap: 20 },
  { size: 24, avatar: 56, gap: 16 },
] as const;

/**
 * The login's type: the largest step whose avatar and login stay inside the centre square, by estimated width; the
 * smallest when none does (a login is never wrapped or cut).
 */
export function shareCardIdentityOf(login: string): { size: number; avatar: number; gap: number } {
  return (
    IDENTITY_STEPS.find(({ size, avatar, gap }) => avatar + gap + textWidthOf(login, size) <= SHARE_CARD_SAFE_WIDTH) ??
    IDENTITY_STEPS[IDENTITY_STEPS.length - 1]
  );
}

/** The widest the lead's words may be: the centre square, inside its margins. */
export const SHARE_CARD_WORDS_WIDTH = 624;

/** The lead's words: 44px on one line, else 36px on up to two lines. */
export const shareCardWordsSize = (words: string) => (textWidthOf(words, 44) <= SHARE_CARD_WORDS_WIDTH ? 44 : 36);

/** The width inside the picture's side margins. */
export const SHARE_CARD_INNER_WIDTH = 1200 - 2 * 72;

/**
 * The second line: the fact and its list's size at 26px, else at 24px; when neither fits the picture's width, the fact
 * alone at 24px, so it stays on one line.
 */
export function shareCardSecondOf(fact: ShareCardFact): { size: number; withListSize: boolean } {
  const full = `${shareCardFactText(fact)} · ${fact.size}`;
  if (textWidthOf(full, 26) <= SHARE_CARD_INNER_WIDTH) return { size: 26, withListSize: true };
  if (textWidthOf(full, 24) <= SHARE_CARD_INNER_WIDTH) return { size: 24, withListSize: true };
  return { size: 24, withListSize: false };
}

/** The centre square every crop keeps: the avatar, the login and the lead stay inside it. */
export const SHARE_CARD_SAFE_WIDTH = 630;

/** JetBrains Mono's advance, in ems: every letter is as wide. */
const MONO_ADVANCE = 0.6;

/** Inter SemiBold runs this much narrower than the bold estimate, its margin included. */
const SEMIBOLD = 0.92;

/** The figures' sizes, largest first: a row that would not fit the centre square steps down, never wraps. */
const FIGURE_SIZES = [84, 72, 64, 56, 48, 40] as const;

/** The label under a figure, in Inter SemiBold. */
const FIGURE_LABEL_SIZE = 28;

/** The numbers card's row at a figure size: each column as wide as its figure or its label, the gaps between. */
export function shareCardFiguresWidthOf(counts: ShareCardCount[], size: number, gap: number): number {
  const columns = counts.map(({ value, label }) =>
    Math.max(value.length * MONO_ADVANCE * size, textWidthOf(label, FIGURE_LABEL_SIZE) * SEMIBOLD),
  );
  return columns.reduce((sum, column) => sum + column, 0) + gap * (counts.length - 1);
}

/**
 * The numbers card's figures: one count at 140px; two 56 apart, three 40 apart, at 84px, or smaller in steps when the
 * row would be wider than the centre square.
 */
export function shareCardFiguresOf(counts: ShareCardCount[]): { size: number; gap: number } {
  if (counts.length === 1) return { size: 140, gap: 0 };
  const gap = counts.length === 3 ? 40 : 56;
  const size =
    FIGURE_SIZES.find((step) => shareCardFiguresWidthOf(counts, step, gap) <= SHARE_CARD_SAFE_WIDTH) ??
    FIGURE_SIZES[FIGURE_SIZES.length - 1];
  return { size, gap };
}

/** The address's size: smaller with a long login. */
export const shareCardAddressSize = (login: string) => (login.length > 28 ? 18 : 22);

/** The picture's alt text and caption: "octocat on GitRanks: #3 in Vietnam by stars". */
export const shareCardAltOf = (card: Pick<ShareCard, 'login' | 'lead'>) =>
  `${card.login} on GitRanks: ${shareCardLeadText(card)}`;

/** A short, stable hash of a text (32-bit FNV-1a), in base 36. */
function hashOf(text: string): string {
  let hash = 0x811c9dc5;
  for (let at = 0; at < text.length; at++) {
    hash ^= text.charCodeAt(at);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(36);
}

const factLines = (fact: ShareCardFact | null) => (fact ? [fact.variant, fact.big, fact.words, fact.size] : ['']);

/** A picture's version: a hash of everything it draws. A change to any of it is a new address a site fetches again. */
export function shareCardVersionOf(card: ShareCard): string {
  const lead =
    card.lead.variant === 'numbers'
      ? ['numbers', shareCardCountsText(card.lead.counts), card.lead.topLanguage ?? '']
      : factLines(card.lead);
  return hashOf(
    [
      'profile',
      card.login,
      card.avatarUrl ?? '',
      ...lead,
      ...factLines(card.second),
      shareCardCountsText(card.numbers),
      card.address,
      // Light adds nothing, so a light picture's version is the one it had before there was a dark one.
      ...(card.theme === 'dark' ? ['dark'] : []),
    ].join('\n'),
  );
}

/** The picture under its one current address: its choice, when it is not the automatic one in light, and its version. */
export const shareCardUrlOf = (card: ShareCard) =>
  profileCardPath(card.login, { lead: card.chosen, theme: card.theme }, shareCardVersionOf(card));

/** The link whose preview is this picture: the plain profile for the automatic one in light. */
export const shareCardLinkOf = (card: ShareCard) =>
  profileSharePath(card.login, { lead: card.chosen, theme: card.theme });
