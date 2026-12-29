'use cache';

import type { Metadata } from 'next';
import { cacheLife } from 'next/cache';
import { notFound } from 'next/navigation';

import { repoLanguageRankingMetadata, repoLanguageRankingTitle } from '../../../components/repo-language-ranking';
import { RankingsFrame } from '@/app/(rankings)/components/rankings-frame';
import { REPO_LANGUAGES_LINK, RepoRankingHeader } from '@/components/shared/repo-ranking-header';
import { fetchRepoLanguages } from '@/graphql/helpers/fetch-repo-languages';
import { decodeRouteSegment } from '@/lib/routing/decode-route-segment';
import { parsePageParam } from '@/lib/routing/parse-page-param';
import { resolveRepoLanguageName } from '@/lib/routing/resolve-route-names';

// Params not listed in generateStaticParams render on request as a whole page, which is then
// cached; there is no fallback shell, so the route is allowed to block and an unknown language
// answers 404. The page says the same.
export const instant = false;

export async function generateStaticParams() {
  const [top] = (await fetchRepoLanguages()).filter(({ language }) => !!language);
  return [{ language: top?.language ?? 'JavaScript', page: '1' }];
}

export async function generateMetadata({
  params,
}: LayoutProps<'/repos/language/[language]/[page]'>): Promise<Metadata> {
  const { language, page: pageParam } = await params;
  const page = parsePageParam(pageParam);
  const decodedLanguage = decodeRouteSegment(language);
  const languageName = decodedLanguage === null ? undefined : await resolveRepoLanguageName(decodedLanguage);

  if (!page || !languageName) {
    notFound();
  }

  return repoLanguageRankingMetadata(languageName, page);
}

export default async function RepoLanguageRankingLayout({
  children,
  params,
}: LayoutProps<'/repos/language/[language]/[page]'>) {
  cacheLife('hours');
  const { language } = await params;
  const decodedLanguage = decodeRouteSegment(language);
  const languageName = decodedLanguage === null ? undefined : await resolveRepoLanguageName(decodedLanguage);

  if (!languageName) {
    notFound();
  }

  return (
    <RankingsFrame>
      <RepoRankingHeader title={repoLanguageRankingTitle(languageName)} link={REPO_LANGUAGES_LINK} />
      {children}
    </RankingsFrame>
  );
}
