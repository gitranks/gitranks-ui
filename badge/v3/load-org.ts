import { cacheLife, cacheTag } from 'next/cache';

import { toOrgCardFacts } from './card-facts';
import type { OrgFacts } from './facts';
import { keepFor, toPulse, toWalls } from './load-parts';
import { orgTag } from '@/lib/cache/tags';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import { BadgeOrgCardDocument, BadgeOrgDocument, type BadgeOrgQuery } from '@/types/generated/operations';

export function toOrgFacts({ organization: org, orgRankTotal }: BadgeOrgQuery, login: string): OrgFacts | null {
  if (!org) return null;
  return {
    kind: 'org',
    login: org.login ?? login,
    avatarUrl: org.avatarUrl ?? null,
    s: org.s ?? null,
    reposCount: org.reposCount ?? null,
    reposOver1k: org.reposOver1k,
    orgRankTotal: orgRankTotal || null,
    rank: org.rankOrg ? { s: org.rankOrg.s ?? null, sM: org.rankOrg.sM ?? null } : null,
    topRepos: org.topRepos.map(({ nameWithOwner, stars, rank }) => ({ nameWithOwner, stars, rank: rank?.s ?? null })),
    pulse: toPulse(org.pulse),
    pulseSeries: org.pulseSeries
      ? {
          months: org.pulseSeries.months,
          activeLinked: org.pulseSeries.activeLinked,
          activeAnonymous: org.pulseSeries.activeAnonymous,
          newContributors: org.pulseSeries.newContributors ?? [],
        }
      : null,
    contributorsWall: toWalls(org),
  };
}

/** An organization's badge data, kept for an hour; `null` when the organization is unknown. */
export async function loadBadgeOrg(login: string): Promise<OrgFacts | null> {
  'use cache';
  cacheTag(orgTag(login));
  cacheLife('hours');
  return toOrgFacts(await graphqlDirect(BadgeOrgDocument, { login }, { source: 'badge' }), login);
}

/** An organization's Badges card data (see `keepFor`); `null` when the organization is unknown. */
export async function loadBadgeOrgCard(login: string): Promise<OrgFacts | null> {
  'use cache';
  cacheTag(orgTag(login));
  const facts = toOrgCardFacts(await graphqlDirect(BadgeOrgCardDocument, { login }, { source: 'badge' }), login);
  keepFor(facts);
  return facts;
}
