'use cache';

import type { Metadata } from 'next';
import { cacheLife } from 'next/cache';
import { notFound } from 'next/navigation';

import { RankingsFrame } from '@/app/(rankings)/components/rankings-frame';
import { DeveloperRankingHeaderSection } from '@/components/rankings/ranking-header-section';
import { fetchCountries } from '@/graphql/helpers/fetch-countries';
import { getRankingTitle } from '@/lib/rankings/get-ranking-title';
import { isRankingType } from '@/lib/rankings/is-ranking-type';
import { RankingTypeClient } from '@/lib/rankings/ranking.types';
import { decodeRouteSegment } from '@/lib/routing/decode-route-segment';
import { parsePageParam } from '@/lib/routing/parse-page-param';
import { resolveCountryName } from '@/lib/routing/resolve-route-names';
import { pageClause, pageMetadata, pageSuffix } from '@/lib/seo/page-metadata';

// Params not listed in generateStaticParams render on request as a whole page, which is then
// cached; there is no fallback shell, so the route is allowed to block. The page says the same.
export const instant = false;

export async function generateMetadata({
  params,
}: LayoutProps<'/country/[name]/[rankingType]/[page]'>): Promise<Metadata> {
  const { rankingType, page: pageParam, name } = await params;
  const page = parsePageParam(pageParam);
  const decodedName = decodeRouteSegment(name);
  const countryName = decodedName === null ? undefined : await resolveCountryName(decodedName);

  if (!isRankingType(rankingType) || !page || !countryName) {
    notFound();
  }

  const [title] = getRankingTitle(rankingType, countryName);
  const [rankingName, subtitle] = getRankingTitle(rankingType);

  return pageMetadata({
    title: `${title}${pageSuffix(page)}`,
    description: `${rankingName} of GitHub developers in ${countryName}${pageClause(page)}. ${subtitle}`,
    path: `/country/${encodeURIComponent(countryName)}/${rankingType}/${page}`,
  });
}

export async function generateStaticParams() {
  const countries = await fetchCountries();
  const page = '1';

  return countries.slice(0, 24).flatMap((country) => {
    return [
      { name: country.name, rankingType: RankingTypeClient.Contribution, page },
      { name: country.name, rankingType: RankingTypeClient.Follower, page },
      { name: country.name, rankingType: RankingTypeClient.Star, page },
    ];
  });
}

export default async function RankingListLayout({
  children,
  params,
}: LayoutProps<'/country/[name]/[rankingType]/[page]'>) {
  cacheLife('hours');
  const { rankingType, name } = await params;
  const decodedName = decodeRouteSegment(name);
  const countryName = decodedName === null ? undefined : await resolveCountryName(decodedName);

  if (!isRankingType(rankingType) || !countryName) {
    return notFound();
  }

  return (
    <RankingsFrame>
      <DeveloperRankingHeaderSection rankingType={rankingType} countryName={countryName} />
      {children}
    </RankingsFrame>
  );
}
