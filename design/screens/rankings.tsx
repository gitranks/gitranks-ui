import type { Screen } from '../registry';
import {
  GlobalRankingFrame,
  GlobalRankingScreen,
} from '@/app/(rankings)/by/[rankingType]/components/global-ranking-view';
import { CountryRankingScreen } from '@/app/(rankings)/countries/[orderBy]/[page]/components/country-ranking-screen';
import { buildCountryRanking } from '@/app/(rankings)/countries/[orderBy]/[page]/country-ranking';
import { LanguageRankingScreen } from '@/app/(rankings)/languages/[country]/[orderBy]/[page]/components/language-ranking-screen';
import { buildLanguageRanking } from '@/app/(rankings)/languages/[country]/[orderBy]/[page]/language-ranking';
import {
  dependentsRanking,
  dependentsStarsRanking,
  downloadsRanking,
  goDependentsStarsRanking,
  packageRankingFacts,
  packageRankingFactsNoDownloads,
} from '@/app/(rankings)/packages/__fixtures__/package-rankings';
import { PackageRankingFrame, PackageRankingScreen } from '@/app/(rankings)/packages/components/package-ranking-view';
import { repoRankingPage } from '@/app/(rankings)/repos/__fixtures__/repo-rankings';
import { RepoRankingTable } from '@/app/(rankings)/repos/components/repo-ranking-table';
import { Header } from '@/components/header/header';
import { Page } from '@/components/page/page';
import { Pagination } from '@/components/pagination/pagination';
import {
  countries,
  globalRankings,
  leadingLanguages,
  rankedCounts,
} from '@/components/ranking-table/__fixtures__/global-rankings';
import { REPO_LANGUAGES_LINK, RepoRankingHeader } from '@/components/shared/repo-ranking-header';
import {
  belgiumLanguagePage,
  belgiumLanguages,
  countrySummaries,
  pickerCountries,
  previousBelgiumLanguages,
  previousCountries,
  previousWorldLanguages,
  worldLanguagePage,
  worldLanguages,
} from '@/components/summary-ranking/__fixtures__/summary-rankings';
import type { PackageRankRows } from '@/graphql/helpers/fetch-package-rankings';
import type { PackageRankingOrder } from '@/lib/packages/package-rankings';
import { REGISTRIES, type RegistryId, registryHasDownloads } from '@/lib/packages/registries';
import { CountrySummaryOrder, LanguageSummaryOrder } from '@/types/generated/graphql';
import { RankingTypeClient } from '@/types/ranking.types';
import { packageRankingPath } from '@/utils/package-paths';
import { getRepoRankingPath } from '@/utils/repo-paths';

const countryRanking = () => {
  const order = CountrySummaryOrder.Stars;
  const ranking = buildCountryRanking(order, 1, countrySummaries, previousCountries);
  return (
    <>
      <Header section="rankings" />
      <Page className="max-w-5xl gap-6">
        {ranking && <CountryRankingScreen order={order} page={1} ranking={ranking} />}
      </Page>
    </>
  );
};

const languageRanking = (scope: 'global' | 'Belgium') => () => {
  const order = LanguageSummaryOrder.Score;
  const isGlobal = scope === 'global';
  const ranking = buildLanguageRanking({
    scope,
    order,
    page: 1,
    all: isGlobal ? worldLanguages : belgiumLanguages,
    pageRows: isGlobal ? worldLanguagePage : belgiumLanguagePage,
    previous: isGlobal ? previousWorldLanguages : previousBelgiumLanguages,
    world: isGlobal ? null : worldLanguages,
  });
  return (
    <>
      <Header section="rankings" />
      <Page className="max-w-5xl gap-6">
        {ranking && (
          <LanguageRankingScreen scope={scope} order={order} page={1} ranking={ranking} countries={pickerCountries} />
        )}
      </Page>
    </>
  );
};

const COUNTRY_SOURCES = [
  'app/(rankings)/countries/[orderBy]/[page]/page.tsx',
  'app/(rankings)/countries/[orderBy]/[page]/country-ranking.ts',
  'app/(rankings)/countries/[orderBy]/[page]/components/country-ranking-screen.tsx',
  'app/(rankings)/countries/[orderBy]/[page]/components/country-ranking-tools.tsx',
  'components/summary-ranking/share-bar.tsx',
];

const LANGUAGE_SOURCES = [
  'app/(rankings)/languages/[country]/[orderBy]/[page]/page.tsx',
  'app/(rankings)/languages/[country]/[orderBy]/[page]/language-ranking.ts',
  'app/(rankings)/languages/[country]/[orderBy]/[page]/components/language-ranking-screen.tsx',
  'app/(rankings)/languages/[country]/[orderBy]/[page]/components/language-scope-picker.tsx',
  'components/summary-ranking/share-bar.tsx',
];

/**
 * Page 1 of a package ranking, as its layout and page draw it: rows, none yet, or `undefined` when not readable (then
 * its facts are not either, and the note line names no date). A registry without downloads has no month.
 */
const packageRanking =
  (order: PackageRankingOrder, rows: PackageRankRows | undefined, registry: RegistryId = 'npm') =>
  () => {
    const facts = rows
      ? registryHasDownloads(registry)
        ? packageRankingFacts
        : packageRankingFactsNoDownloads
      : undefined;
    return (
      <PackageRankingFrame registry={registry} order={order} dates={facts} now={new Date()}>
        <PackageRankingScreen
          registry={registry}
          registryLabel={REGISTRIES[registry].label}
          order={order}
          page={1}
          rows={rows}
          facts={facts}
          now={new Date()}
        />
      </PackageRankingFrame>
    );
  };

const PACKAGE_RANKING_SOURCES = [
  'app/(rankings)/packages/[registry]/[by]/[page]/layout.tsx',
  'app/(rankings)/packages/[registry]/[by]/[page]/page.tsx',
  'app/(rankings)/packages/components/package-ranking-view.tsx',
  'app/(rankings)/packages/components/package-ranking-table.tsx',
  'app/(rankings)/packages/components/go-to-package-field.tsx',
];

export const RANKINGS_SCREENS: Screen[] = [
  {
    id: 'rankings-global',
    title: 'Developer ranking',
    area: 'rankings',
    route: '/by/[rankingType]/[page]',
    sources: [
      'app/(rankings)/by/[rankingType]/components/global-ranking-view.tsx',
      'components/ranking-table/ranking-table.tsx',
      'components/ranking-header-section/ranking-header-section.tsx',
      'components/ranking-stats/ranking-stats.tsx',
    ],
    states: [
      {
        id: 'stars-1',
        title: 'By stars, page 1',
        path: '/by/stars/1',
        height: 5300,
        render: () => (
          <GlobalRankingFrame rankingType={RankingTypeClient.Star}>
            <GlobalRankingScreen
              rankingType={RankingTypeClient.Star}
              page={1}
              rows={globalRankings('s')}
              countries={countries}
              rankedCounts={rankedCounts}
              languages={leadingLanguages}
            />
          </GlobalRankingFrame>
        ),
      },
    ],
  },
  {
    id: 'repo-ranking',
    title: 'Repository ranking',
    area: 'rankings',
    route: '/repos/[page]',
    sources: [
      'app/(rankings)/repos/[page]/layout.tsx',
      'app/(rankings)/repos/[page]/page.tsx',
      'app/(rankings)/repos/components/repo-ranking-table.tsx',
    ],
    states: [
      {
        id: 'page-40',
        title: 'Page 40, a row with stars not counted',
        path: getRepoRankingPath(40),
        height: 1500,
        // The layout and the page, from their parts: the page reads its rows in a server component.
        render: () => (
          <>
            <Header section="rankings" />
            <Page className="max-w-5xl gap-6">
              <RepoRankingHeader title="Repository Ranking" link={REPO_LANGUAGES_LINK} />
              <RepoRankingTable data={repoRankingPage} />
              <Pagination prev={getRepoRankingPath(39)} next={getRepoRankingPath(41)} />
            </Page>
          </>
        ),
      },
    ],
  },
  {
    id: 'country-ranking',
    title: 'Country ranking',
    area: 'rankings',
    route: '/countries/[orderBy]/[page]',
    sources: COUNTRY_SOURCES,
    states: [
      { id: 'stars-1', title: 'By stars, page 1', path: '/countries/stars/1', height: 1600, render: countryRanking },
      {
        id: 'stars-1-phone',
        title: 'By stars, page 1 · phone',
        path: '/countries/stars/1',
        width: 390,
        height: 2100,
        render: countryRanking,
      },
    ],
  },
  {
    id: 'language-ranking',
    title: 'Language ranking',
    area: 'rankings',
    route: '/languages/[country]/[orderBy]/[page]',
    sources: LANGUAGE_SOURCES,
    states: [
      {
        id: 'global-stars-1',
        title: 'Worldwide, by stars',
        path: '/languages/global/score/1',
        height: 1400,
        render: languageRanking('global'),
      },
      {
        id: 'belgium-stars-1',
        title: 'Belgium, by stars: what stands out',
        path: '/languages/Belgium/score/1',
        height: 1400,
        render: languageRanking('Belgium'),
      },
      {
        id: 'belgium-stars-1-phone',
        title: 'Belgium, by stars · phone',
        path: '/languages/Belgium/score/1',
        width: 390,
        height: 2000,
        render: languageRanking('Belgium'),
      },
    ],
  },
  {
    id: 'package-ranking',
    title: 'Package ranking',
    area: 'rankings',
    route: '/packages/[registry]/[by]/[page]',
    sources: PACKAGE_RANKING_SOURCES,
    states: [
      {
        id: 'downloads-1',
        title: 'By downloads, page 1',
        path: packageRankingPath('downloads'),
        height: 1800,
        render: packageRanking('downloads', downloadsRanking),
      },
      {
        id: 'dependents-stars-1',
        title: "By dependents' stars, page 1",
        path: packageRankingPath('dependents-stars'),
        height: 1200,
        render: packageRanking('dependents-stars', dependentsStarsRanking),
      },
      {
        id: 'dependents-1',
        title: 'By dependents, page 1',
        path: packageRankingPath('dependents'),
        height: 1200,
        render: packageRanking('dependents', dependentsRanking),
      },
      {
        id: 'empty',
        title: 'No package ranked yet',
        path: packageRankingPath('downloads'),
        height: 800,
        render: packageRanking('downloads', []),
      },
      {
        id: 'unavailable',
        title: 'The ranking not available right now',
        path: packageRankingPath('downloads'),
        height: 800,
        render: packageRanking('downloads', undefined),
      },
      {
        id: 'go-dependents-stars-1',
        title: "Go, by dependents' stars (no downloads ranking)",
        path: packageRankingPath('dependents-stars', 1, 'go'),
        height: 1200,
        render: packageRanking('dependents-stars', goDependentsStarsRanking, 'go'),
      },
      {
        id: 'downloads-1-phone',
        title: 'By downloads, page 1 · phone',
        path: packageRankingPath('downloads'),
        width: 390,
        height: 2400,
        render: packageRanking('downloads', downloadsRanking),
      },
    ],
  },
];
