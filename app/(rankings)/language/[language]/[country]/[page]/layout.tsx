'use cache';

import type { Metadata } from 'next';
import { cacheLife } from 'next/cache';
import { notFound } from 'next/navigation';

import { LanguageRankingHeader } from './components/language-ranking-header';
import { RankingsFrame } from '@/app/(rankings)/components/rankings-frame';
import { fetchCountries } from '@/graphql/helpers/fetch-countries';
import { fetchTopLanguages } from '@/graphql/helpers/top-languages';
import { getLanguageRankingPath } from '@/lib/rankings/get-language-ranking-path';
import { decodeRouteSegment } from '@/lib/routing/decode-route-segment';
import { parsePageParam } from '@/lib/routing/parse-page-param';
import { GLOBAL_SCOPE, resolveCountryScope, resolveLanguageName } from '@/lib/routing/resolve-route-names';
import { pageMetadata, pageSuffix } from '@/lib/seo/page-metadata';

// Params not listed in generateStaticParams render on request as a whole page, which is then
// cached; there is no fallback shell, so the route is allowed to block. The page says the same.
export const instant = false;

export async function generateMetadata({
  params,
}: LayoutProps<'/language/[language]/[country]/[page]'>): Promise<Metadata> {
  const { language, country, page: pageParam } = await params;

  const page = parsePageParam(pageParam);
  const decodedLanguage = decodeRouteSegment(language);
  const decodedCountry = decodeRouteSegment(country);
  if (decodedLanguage === null || decodedCountry === null) {
    notFound();
  }
  const [languageName, countryName] = await Promise.all([
    resolveLanguageName(decodedLanguage),
    resolveCountryScope(decodedCountry),
  ]);

  if (!page || !countryName) {
    notFound();
  }

  const isGlobal = countryName === GLOBAL_SCOPE;

  return pageMetadata({
    title: `${isGlobal ? 'Global' : countryName} ${languageName} Language Ranking${pageSuffix(page)}`,
    description: `Explore the ${languageName} language ranking${isGlobal ? '' : ` in ${countryName}`}${
      page > 1 ? `, page ${page},` : ''
    } on GitRanks. See how popular ${languageName} is among GitHub developers. Compare rankings globally or within your country.`,
    path: getLanguageRankingPath(languageName, countryName, page),
  });
}

export async function generateStaticParams() {
  const [countries, summaries] = await Promise.all([fetchCountries(), fetchTopLanguages({ limit: 10 })]);
  const page = '1';

  return countries.slice(0, 10).flatMap((country) => {
    return summaries.map((summary) => ({ language: summary.language, country: country.name, page }));
  });
}

export default async function RankingListLayout({
  children,
  params,
}: LayoutProps<'/language/[language]/[country]/[page]'>) {
  cacheLife('hours');
  const { language, country } = await params;
  const decodedLanguage = decodeRouteSegment(language);
  const decodedCountry = decodeRouteSegment(country);
  if (decodedLanguage === null || decodedCountry === null) {
    notFound();
  }
  const [languageName, countryName] = await Promise.all([
    resolveLanguageName(decodedLanguage),
    resolveCountryScope(decodedCountry),
  ]);

  if (!countryName) {
    return notFound();
  }

  const countries = await fetchCountries();

  const countryNames = countries
    .slice(0, 100)
    .map((country) => country.name)
    .toSorted((a, b) => a.localeCompare(b));

  return (
    <RankingsFrame>
      <LanguageRankingHeader country={countryName} language={languageName} countryNames={countryNames} />
      {children}
    </RankingsFrame>
  );
}
