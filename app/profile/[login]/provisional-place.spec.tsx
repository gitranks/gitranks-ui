import { NextRequest } from 'next/server';
import type { PropsWithChildren } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { graphqlDirect, fetchGlobalTiers } = vi.hoisted(() => ({ graphqlDirect: vi.fn(), fetchGlobalTiers: vi.fn() }));

vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect }));
vi.mock('@/lib/home/landing-data', () => ({ fetchGlobalTiers }));
vi.mock('next/cache', () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));
vi.mock('@/auth', () => ({
  auth: (handler: (req: unknown) => unknown) => (req: object) =>
    handler(Object.assign(req, { auth: { user: { githubLogin: 'octo-dev' }, expires: '2099-01-01T00:00:00.000Z' } })),
}));
vi.mock('next-auth/react', () => ({ useSession: () => ({ data: null, status: 'unauthenticated' }) }));
vi.mock('@/lib/workspace/issue/masked-issue.actions', () => ({
  lookAtIssue: vi.fn(),
  signInToSeeIssue: vi.fn(),
  skipMaskedIssue: vi.fn(),
}));
vi.mock('@/badge/v3/avatars', () => ({ fetchAvatar: async () => null }));
vi.mock('./components/layout-left-column', () => ({ LayoutLeftColumn: ({ children }: PropsWithChildren) => children }));
vi.mock('./components/profile-ranking-switcher', () => ({ ProfileRankingSwitcher: () => null }));

import { type ProfileUser, strongProfile } from './__fixtures__/overview';
import { OverviewPage } from './components/overview-page';
import { RanksPage } from './ranks/components/ranks-page';
import { GET } from '@/app/api/me/rank-card/route';
import { badgeDataLoader } from '@/badge/badge.loader';
import { getCanonicalBadgeParams } from '@/badge/canonical-badge';
import { getRankByRankingType } from '@/badge/utils/get-rank-by-ranking-type';
import { findBadge } from '@/badge/v3/catalogue';
import type { UserFacts } from '@/badge/v3/facts';
import { NOW, userBig } from '@/badge/v3/fixtures';
import { toRanks } from '@/badge/v3/load-user';
import { resolveParams } from '@/badge/v3/params';
import { userProfileCard } from '@/badge/v3/profile-card';
import { NIGHT_CARD } from '@/badge/v3/schemes';
import { shieldContent } from '@/badge/v3/shields';
import { badgeAlt } from '@/badge/v3/tiles';
import { GLOBAL_USERS, listsOf } from '@/lib/profile-share/__fixtures__/share-card';
import { RankingType } from '@/lib/rankings/ranking.types';

/** Placed 13th by the last run, 15th at the start of the month, 11th since the score changed. */
const STARS = { s: 13, sM: 15, sProvisional: 11 };

const rankGlobal = { ...strongProfile.rankGlobal, ...STARS };
const user = { ...strongProfile, rankGlobal };
const facts = { ...userBig, rankGlobal: toRanks(rankGlobal), rankSnapshots: { '2026-10-01': { s: 15 } } };
/** The 11th place and the 13th stand in different levels. */
const tiers = {
  sUsers: 1_000,
  sTiers: [
    { tier: 7, level: 5, minRank: 1, maxRank: 12, minValue: 900 },
    { tier: 7, level: 4, minRank: 13, maxRank: 1_000, minValue: 5 },
  ],
};

const textOf = (markup: string) =>
  markup
    .replaceAll('<!-- -->', '')
    .replace(/<script[^>]*>.*?<\/script>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ');

const badge = (id: string) => {
  const found = findBadge('user', id);
  if (!found) throw new Error(`No badge ${id}`);
  return found;
};

const shieldText = (id: string, query: string, of: UserFacts = facts) => {
  const content = shieldContent(of, badge(id), resolveParams(badge(id), new URLSearchParams(query)), NOW);
  return JSON.stringify(content);
};

const overviewText = (of: ProfileUser) =>
  textOf(renderToStaticMarkup(<OverviewPage shareCard={null} now={NOW} user={of} isGlobalContext />));

const ranksText = (of: ProfileUser) =>
  textOf(renderToStaticMarkup(<RanksPage shareCard={null} user={of} isGlobalContext />));

/** The signed-in visitor's stars entry on the landing page. */
const landingStars = async (ranks: ProfileUser['rankGlobal']) => {
  graphqlDirect.mockResolvedValue({ globalRankByLogin: { githubId: '1', ...ranks, user } });
  const get = GET as unknown as (req: NextRequest) => Promise<Response>;
  const response = await get(new NextRequest('https://gitranks.com/api/me/rank-card?login=octo-dev'));

  return (await response.json()).rankings.s;
};

describe('one person, whose score changed since the last ranking run', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    fetchGlobalTiers.mockResolvedValue(tiers);
  });

  it('has the same place and monthly change on the overview and the ranks page', () => {
    const overview = overviewText(user);
    const ranks = ranksText(user);

    expect(overview).toContain('Stars Rank worldwide (provisional): #11 ↑4');
    expect(overview).toContain('Current #11 (provisional)');
    expect(overview).toContain('is ranked #11 (provisional)');
    expect(ranks).toMatch(/\b11\b.*This month change: ↑4/);
  });

  it.each([0, -1])("has the last run's place on the ranks page when the provisional one is %i", (sProvisional) => {
    const settled = { ...user, rankGlobal: { ...rankGlobal, sProvisional } };
    const ranks = ranksText(settled);

    expect(ranks).toMatch(/\b13\b.*This month change: ↑2/);
  });

  it('has them on the badges', async () => {
    expect(shieldText('rank', 'extra=month')).toMatch(/#11".*↑4"/);
    expect(shieldText('climb', 'extra=rank')).toMatch(/↑4".*#11"/);
    const card = badge('profile-card');
    const params = resolveParams(card, new URLSearchParams());
    expect(badgeAlt(facts, card, params, NOW)).toContain('#11 by stars');
    const drawing = await userProfileCard(
      { ...facts, rankGlobal: toRanks({ ...rankGlobal, cProvisional: 90 }), rankCountry: toRanks({ sProvisional: 1 }) },
      params,
    );
    const drawn = textOf(renderToStaticMarkup(drawing!.draw(NIGHT_CARD)));
    expect(drawn).toContain('#11 by stars');
    expect(drawn).toContain('#90 contributions');
    expect(drawn).toContain('#1 Ukraine');

    graphqlDirect.mockResolvedValue({ user });
    await expect(badgeDataLoader('octo-dev', getCanonicalBadgeParams('stars-rank'))).resolves.toMatchObject({
      position: 11,
      positionM: 15,
    });
    expect(getRankByRankingType({ githubId: '1', ...STARS }, RankingType.Star)).toMatchObject({
      rank: 11,
      delta: 4,
    });
  });

  it("has them on the signed-in visitor's rank card", async () => {
    expect(await landingStars(rankGlobal)).toMatchObject({
      position: 11,
      previous: 15,
      tier: { tier: 7, level: 5 },
    });
  });

  it('has the provisional place on the ranks page of a list without tiers', () => {
    const small = { ...user.tiersGlobal!, sUsers: 40, sTiers: [] };

    expect(ranksText({ ...user, tiersGlobal: small })).toContain('Position: #11 / 40');
  });
});

describe('one person with a stored provisional place of zero or below', () => {
  const lists = listsOf(GLOBAL_USERS);
  const tierLists = {
    sUsers: GLOBAL_USERS.s,
    cUsers: GLOBAL_USERS.c,
    fUsers: GLOBAL_USERS.f,
    sTiers: [...lists.tiers.s],
    cTiers: [...lists.tiers.c],
    fTiers: [...lists.tiers.f],
  };
  const withRanks = (ranks: NonNullable<ProfileUser['rankGlobal']>) => ({
    ...strongProfile,
    rankGlobal: ranks,
    tiersGlobal: tierLists,
  });
  const factsOf = (ranks: NonNullable<ProfileUser['rankGlobal']>): UserFacts => ({
    ...userBig,
    rankGlobal: toRanks(ranks),
    tiersGlobal: lists,
  });

  it.each([0, -1])("has the last run's tier and share with it, for %i", (sProvisional) => {
    const ranks = { s: 400_000, sProvisional };
    const settled = { s: 400_000 };

    expect(overviewText(withRanks(ranks))).toBe(overviewText(withRanks(settled)));
    expect(overviewText(withRanks(ranks))).toContain('Top 33.3% of ranked profiles');
    expect(ranksText(withRanks(ranks))).toBe(ranksText(withRanks(settled)));
    expect(ranksText(withRanks(ranks))).toContain('Position: #400,000 / 1.2M');
    expect(ranksText(withRanks(ranks))).not.toMatch(/Legend 5|provisional/);
    expect(shieldText('tier', 'extra=level', factsOf(ranks))).toBe(shieldText('tier', 'extra=level', factsOf(settled)));
    expect(shieldText('tier', '', factsOf(ranks))).not.toContain('Legend');
  });

  it.each([0, -1])('has no place and no tier with %i alone', (sProvisional) => {
    expect(overviewText(withRanks({ sProvisional }))).toContain('Stars Rank worldwide: N/A');
    expect(overviewText(withRanks({ sProvisional }))).toContain('No rank yet!');
    expect(overviewText(withRanks({ sProvisional }))).not.toMatch(/(Top|Bottom) [\d.]+% of ranked profiles/);
    expect(ranksText(withRanks({ sProvisional }))).not.toMatch(/Position:|Legend 5/);
    expect(shieldText('tier', '', factsOf({ sProvisional }))).toBe('null');
  });
});

describe('one person, whom the last ranking run gave no place', () => {
  const place = { sProvisional: 800_000 };

  it.each([
    ['a month place', { ...place, sM: 850_000 }],
    ["a place in the month's snapshot alone", place],
  ])('has no monthly change anywhere, with %s', async (_, ranks) => {
    const newcomer = { ...strongProfile, rankGlobal: ranks };
    const newcomerFacts = {
      ...userBig,
      rankGlobal: toRanks(ranks),
      rankSnapshots: { '2026-09-01': { s: 950_000 }, '2026-10-01': { s: 900_000 } },
    };

    expect(overviewText(newcomer)).toContain('Stars Rank worldwide (provisional): #800,000 Stars');
    expect(ranksText(newcomer)).toContain('#800,000');
    expect(ranksText(newcomer)).not.toContain('This month change');
    expect(shieldText('rank', 'extra=month', newcomerFacts)).toContain('#800,000');
    expect(shieldText('rank', 'extra=month', newcomerFacts)).not.toMatch(/[↑↓]/);
    expect(shieldText('climb', 'extra=rank', newcomerFacts)).not.toMatch(/[↑↓]|800,000/);
    expect(getRankByRankingType({ githubId: '1', ...ranks }, RankingType.Star)).toMatchObject({
      rank: 800_000,
      delta: undefined,
    });
    expect(await landingStars(ranks)).toMatchObject({ position: 800_000, previous: null });

    graphqlDirect.mockResolvedValue({ user: newcomer });
    await expect(badgeDataLoader('octo-dev', getCanonicalBadgeParams('stars-rank'))).resolves.toMatchObject({
      position: 800_000,
      positionM: null,
    });
  });
});
