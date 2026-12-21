'use cache';

import type { Metadata } from 'next';
import { cacheLife } from 'next/cache';
import { notFound } from 'next/navigation';

import { GlobalRankingFrame } from '../components/global-ranking-view';
import { getRankingTitle } from '@/lib/rankings/get-ranking-title';
import { isRankingType } from '@/lib/rankings/is-ranking-type';
import { parsePageParam } from '@/lib/routing/parse-page-param';
import { pageClause, pageMetadata, pageSuffix } from '@/lib/seo/page-metadata';

// Params not listed in generateStaticParams render on request as a whole page, which is then
// cached; there is no fallback shell, so the route is allowed to block. The page says the same.
export const instant = false;

export async function generateMetadata({ params }: LayoutProps<'/by/[rankingType]/[page]'>): Promise<Metadata> {
  const { rankingType, page: pageParam } = await params;
  const page = parsePageParam(pageParam);

  if (!isRankingType(rankingType) || !page) {
    notFound();
  }

  const [title, subtitle] = getRankingTitle(rankingType);

  return pageMetadata({
    title: `${title}${pageSuffix(page)}`,
    description: `${title} of GitHub developers worldwide${pageClause(page)}. ${subtitle}`,
    path: `/by/${rankingType}/${page}`,
  });
}

export async function generateStaticParams() {
  const page = '1';
  return [
    { rankingType: 'contributions', page },
    { rankingType: 'followers', page },
    { rankingType: 'stars', page },
  ];
}

export default async function RankingListLayout({ children, params }: LayoutProps<'/by/[rankingType]/[page]'>) {
  cacheLife('hours');
  const { rankingType } = await params;

  if (!isRankingType(rankingType)) {
    return notFound();
  }

  return <GlobalRankingFrame rankingType={rankingType}>{children}</GlobalRankingFrame>;
}
