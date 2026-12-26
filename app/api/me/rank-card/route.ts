import { cacheLife } from 'next/cache';
import { NextResponse } from 'next/server';

import { auth } from '@/auth';
import { noStoreJson, signedOut } from '@/lib/api/respond';
import { type AuthRequest, viewerOf } from '@/lib/auth/route-viewer';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import { fetchGlobalTiers } from '@/lib/home/landing-data';
import type { RankCardData, RankCardEntry } from '@/lib/rankings/rank-card.types';
import { type Ranks, rankInfo } from '@/lib/rankings/rank-info';
import { UserRankProp } from '@/lib/rankings/ranking.types';
import { tierAt } from '@/lib/rankings/tier-at';
import { GlobalRankByLoginDocument } from '@/types/generated/operations';

// The browser may reuse the answer for 5 minutes; it is the viewer's own data, so never a shared cache. The browser
// keys its copy by URL, so the URL carries the login (`?login=`): an account switch asks anew instead of reusing the
// previous account's card. The proxy leaves this route's header as it is; every answer here sets one.
const CACHE_CONTROL = 'private, max-age=300';
/** One user's three global ranks with their tiers. Cached per login for 5 minutes. */
const readRankCard = async (login: string): Promise<RankCardData | null> => {
  'use cache';
  cacheLife('fiveMinutes');

  const [{ globalRankByLogin: rank }, tiers] = await Promise.all([
    graphqlDirect(GlobalRankByLoginDocument, { login }),
    fetchGlobalTiers(),
  ]);

  if (!rank?.user) {
    return null;
  }

  const ranks: Ranks = rank;

  const entry = (
    prop: UserRankProp,
    previous: number | null | undefined,
    value: number | null | undefined,
    rankedCount: number | null | undefined,
    cutOffs: Parameters<typeof tierAt>[0],
  ): RankCardEntry => {
    // As the profile's rank card: the same place, and no monthly change for a profile the last ranking run gave none.
    const info = rankInfo(ranks, prop);
    const tier = tierAt(cutOffs, info?.rank);
    return {
      position: info?.rank ?? null,
      previous: (info?.ranked && previous) || null,
      value: value ?? null,
      rankedCount: rankedCount ?? null,
      tier: tier ? { tier: tier.tier, level: tier.level } : null,
    };
  };

  return {
    login: rank.user.login,
    avatarUrl: rank.user.avatarUrl ?? null,
    country: rank.user.country ?? null,
    rankings: {
      s: entry(UserRankProp.s, rank.sM, rank.user.s, tiers?.sUsers, tiers?.sTiers),
      c: entry(UserRankProp.c, rank.cM, rank.user.c, tiers?.cUsers, tiers?.cTiers),
      f: entry(UserRankProp.f, rank.fM, rank.user.f, tiers?.fUsers, tiers?.fTiers),
    },
  };
};

/**
 * The signed-in visitor's rank card for the landing page, at `?login=<their own login>`. The login only keys the
 * browser's copy: the card is always the session's, and any other login is refused.
 */
export const GET = auth(async function GET(req: AuthRequest) {
  const login = viewerOf(req);
  if (!login) {
    return signedOut();
  }

  if (req.nextUrl.searchParams.get('login')?.toLowerCase() !== login.toLowerCase()) {
    return noStoreJson({ message: 'Not your login' }, 400);
  }

  try {
    const card = await readRankCard(login);
    if (!card) {
      return NextResponse.json(
        { message: 'Not ranked yet' },
        { status: 404, headers: { 'Cache-Control': CACHE_CONTROL } },
      );
    }

    return NextResponse.json(card, { headers: { 'Cache-Control': CACHE_CONTROL } });
  } catch {
    return noStoreJson({ message: 'Failed to load the rank card' }, 502);
  }
});
