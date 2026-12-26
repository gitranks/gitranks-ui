import { NextRequest } from 'next/server';
import type { PropsWithChildren } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { graphqlDirect } = vi.hoisted(() => ({ graphqlDirect: vi.fn() }));

vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect }));
vi.mock('@/lib/home/landing-data', () => ({ fetchGlobalTiers: async () => null }));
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

import { strongProfile } from './__fixtures__/overview';
import { OverviewPage } from './components/overview-page';
import { RanksPage } from './ranks/components/ranks-page';
import { GET } from '@/app/api/me/rank-card/route';
import { badgeDataLoader } from '@/badge/badge.loader';
import { getCanonicalBadgeParams } from '@/badge/canonical-badge';
import { getRankByRankingType } from '@/badge/utils/get-rank-by-ranking-type';
import { findBadge } from '@/badge/v3/catalogue';
import { NOW, userBig } from '@/badge/v3/fixtures';
import { toRanks } from '@/badge/v3/load-user';
import { resolveParams } from '@/badge/v3/params';
import { userProfileCard } from '@/badge/v3/profile-card';
import { NIGHT_CARD } from '@/badge/v3/schemes';
import { shieldContent } from '@/badge/v3/shields';
import { badgeAlt } from '@/badge/v3/tiles';
import { RankingType } from '@/lib/rankings/ranking.types';

/** Placed 13th by the last run, 15th at the start of the month, 11th since the score changed. */
const STARS = { s: 13, sM: 15, sProvisional: 11 };

const rankGlobal = { ...strongProfile.rankGlobal, ...STARS };
const user = { ...strongProfile, rankGlobal };
const facts = { ...userBig, rankGlobal: toRanks(rankGlobal), rankSnapshots: { '2026-10-01': { s: 15 } } };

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

const shieldText = (id: string, query: string) => {
  const content = shieldContent(facts, badge(id), resolveParams(badge(id), new URLSearchParams(query)), NOW);
  return JSON.stringify(content);
};

describe('one person, whose score changed since the last ranking run', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
  });

  it('has the same place and monthly change on the overview and the ranks page', () => {
    const overview = textOf(
      renderToStaticMarkup(<OverviewPage shareCard={null} now={NOW} user={user} isGlobalContext />),
    );
    const ranks = textOf(renderToStaticMarkup(<RanksPage shareCard={null} user={user} isGlobalContext />));

    expect(overview).toContain('Stars Rank worldwide (provisional): #11 ↑4');
    expect(overview).toContain('Current #11 (provisional)');
    expect(overview).toContain('is ranked #11 (provisional)');
    expect(ranks).toMatch(/\b11\b.*This month change: ↑4/);
  });

  it.each([0, -1])("has the last run's place on the ranks page when the provisional one is %i", (sProvisional) => {
    const settled = { ...user, rankGlobal: { ...rankGlobal, sProvisional } };
    const ranks = textOf(renderToStaticMarkup(<RanksPage shareCard={null} user={settled} isGlobalContext />));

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
    graphqlDirect.mockResolvedValue({ globalRankByLogin: { githubId: '1', ...rankGlobal, user } });

    const get = GET as unknown as (req: NextRequest) => Promise<Response>;
    const response = await get(new NextRequest('https://gitranks.com/api/me/rank-card?login=octo-dev'));

    expect((await response.json()).rankings.s).toMatchObject({ position: 11, previous: 15 });
  });
});
