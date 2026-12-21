import { Info } from 'lucide-react';
import type { Route } from 'next';
import type { FC, ReactNode } from 'react';

import { buildPackageRankingJsonLd, buildPackageRankingQuestions } from '../seo';
import { GoToPackageField } from './go-to-package-field';
import { PackageRankingTable } from './package-ranking-table';
import { type PackageRegistryTab, PackageRegistryTabs } from './package-registry-tabs';
import { Header } from '@/components/header/header';
import { JsonLd } from '@/components/json-ld/json-ld';
import { Link } from '@/components/link/link';
import { Page } from '@/components/page/page';
import { Pagination } from '@/components/pagination/pagination';
import { Pill } from '@/components/pill/pill';
import { QuestionsBlock } from '@/components/questions-block/questions-block';
import { RankingTypeSwitcher } from '@/components/rank-type-switcher/ranking-type-switcher';
import { RankingStats } from '@/components/ranking-stats/ranking-stats';
import { buildPackageRankingStats } from '@/components/ranking-stats/ranking-stats.utils';
import type { PackageRankingFactsData, PackageRankRows } from '@/graphql/helpers/fetch-package-rankings';
import { ITEMS_PER_PAGE, MAX_PAGES } from '@/lib/app-consts';
import { downloadsNextUpdateText, monthLong } from '@/lib/packages/downloads-month';
import {
  DEPENDENT_MIN_STARS,
  formatPackageDate,
  PACKAGE_RANKINGS,
  type PackageRankingDates,
  type PackageRankingOrder,
  packageRankingFirstOrder,
  packageRankingNoteParts,
  packageRankingOf,
  packageRankingOrdersOf,
} from '@/lib/packages/package-rankings';
import { REGISTRIES, REGISTRY_IDS, type RegistryId, registryHasDownloads } from '@/lib/packages/registries';
import { PACKAGE_METHODOLOGY_PATH, packageRankingPath } from '@/utils/package-paths';

type PackageRankingProps = {
  /** The registry's name in URLs, `npm`, and as written, `npm`. */
  registry: RegistryId;
  registryLabel: string;
  order: PackageRankingOrder;
};

type PackageRankingFrameProps = Omit<PackageRankingProps, 'registryLabel'> & {
  /** The dates of the ranking's numbers, as its facts give them; no dates when unknown. */
  dates?: PackageRankingDates | null;
  /** The time the frame is drawn at: a next update whose date has passed is in progress. */
  now: Date;
  children: ReactNode;
};

/**
 * The ranking a registry tab opens: the shown one where that registry has it, else that registry's first. From a
 * registry with no downloads ranking on its first ranking (where a registry with downloads sends a visitor), each tab
 * opens its registry's first, so npm's downloads → Go → npm opens npm's downloads again, not Go's fallback.
 */
export function registryTabOrderOf(from: RegistryId, order: PackageRankingOrder, to: RegistryId): PackageRankingOrder {
  const fallback = !registryHasDownloads(from) && order === packageRankingFirstOrder(from);
  return !fallback && packageRankingOrdersOf(to).includes(order) ? order : packageRankingFirstOrder(to);
}

/** The registry tabs, each opening `registryTabOrderOf`; none with one registry listed. */
function registryTabsOf(registry: RegistryId, order: PackageRankingOrder): PackageRegistryTab[] {
  if (REGISTRY_IDS.length < 2) return [];
  return REGISTRY_IDS.map((id) => ({
    registry: id,
    href: packageRankingPath(registryTabOrderOf(registry, order, id), 1, id),
    label: REGISTRIES[id].label,
    active: id === registry,
  }));
}

/**
 * The ranking's note line, small and grey with an info mark: what the rank counts, the dates of its numbers, and the
 * link to how the registry's packages are ranked, at the registry's own section of the methodology.
 */
const RankingNote: FC<{
  registry: RegistryId;
  order: PackageRankingOrder;
  dates?: PackageRankingDates | null;
  now: Date;
}> = ({ registry, order, dates, now }) => (
  <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
    <Info className="mt-px size-3.5 shrink-0" aria-hidden />
    <span>
      {packageRankingNoteParts(order, registry, dates, now).join(' · ')} ·{' '}
      <Link
        href={`${PACKAGE_METHODOLOGY_PATH}#${registry}` as Route}
        className="text-inherit underline hover:text-foreground"
      >
        {`How we rank ${REGISTRIES[registry].label} packages`}
      </Link>
    </span>
  </p>
);

/**
 * A package ranking's frame, as its layout draws it: the title with its Beta pill, the registries as tabs (with more
 * than one), under them one row with the registry's own "Rank by" (its orders only: no Downloads where it has no
 * downloads) and the package search on the right (under it on a phone), then the note line, around a page of the
 * ranking.
 */
export const PackageRankingFrame: FC<PackageRankingFrameProps> = ({ registry, order, dates, now, children }) => {
  const tabs = registryTabsOf(registry, order);
  return (
    <>
      <Header section="rankings" />
      <Page className="max-w-5xl gap-6">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold">{`Package Ranking · ${PACKAGE_RANKINGS[order].label}`}</h1>
            <Pill tone="violet" size="small">
              Beta
            </Pill>
          </div>
          {tabs.length ? <PackageRegistryTabs tabs={tabs} /> : null}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <RankingTypeSwitcher
              beside
              label="Rank by"
              options={packageRankingOrdersOf(registry).map((option) => ({
                href: packageRankingPath(option, 1, registry),
                label: PACKAGE_RANKINGS[option].label,
                active: option === order,
              }))}
            />
            <GoToPackageField registry={registry} />
          </div>
          <RankingNote registry={registry} order={order} dates={dates} now={now} />
        </div>
        {children}
      </Page>
    </>
  );
};

/** The one state a page draws when its ranking cannot be read now. */
const RankingNotice: FC<{ title: string; children: ReactNode }> = ({ title, children }) => (
  <div className="flex flex-col gap-2 py-10 text-center">
    <p className="text-lg font-semibold">{title}</p>
    <p className="text-muted-foreground">{children}</p>
  </div>
);

type PackageRankingScreenProps = PackageRankingProps & {
  page: number;
  /** The page's rows; `undefined` when the ranking cannot be read now. */
  rows: PackageRankRows | undefined;
  /** The ranking's facts; `undefined` when they cannot be read now. */
  facts?: PackageRankingFactsData | null;
  /** The time the page is drawn at: a next update whose date has passed is in progress. */
  now: Date;
};

/**
 * A page of a package ranking: the table, the way to the next page, and on the first page the ranking's facts in words
 * and its questions.
 */
export const PackageRankingScreen: FC<PackageRankingScreenProps> = ({
  registry,
  registryLabel,
  order,
  page,
  rows,
  facts,
  now,
}) => {
  if (!rows) {
    return (
      <RankingNotice title="Package rankings are not available right now">Try again in a few minutes.</RankingNotice>
    );
  }

  if (!rows.length) {
    return (
      <RankingNotice title="No packages are ranked yet">
        Packages are ranked once the first monthly read of their dependents is done.
      </RankingNotice>
    );
  }

  const downloadsMonth = facts?.downloadsMonth ?? null;
  const ranking = packageRankingOf(order, downloadsMonth);
  const pageProps = { registry, registryLabel, order, page };
  const readOn = formatPackageDate(facts?.dependentsReadAt);
  const nextRead = facts?.nextDependentsReadAt ? new Date(facts.nextDependentsReadAt) : null;
  // A next read whose date has passed is in progress: no date is said for it.
  const nextReadOn = nextRead && nextRead.getTime() > now.getTime() ? formatPackageDate(nextRead) : null;
  const ranksOn = formatPackageDate(facts?.ranksAt);
  const isDownloads = order === 'downloads';
  const downloadsNext = downloadsMonth ? downloadsNextUpdateText(facts?.downloadsNextAt, now) : null;
  const isFirstPage = page === 1;
  const stats = isFirstPage
    ? buildPackageRankingStats({
        registry: registryLabel,
        registrySlug: registry,
        metric: ranking.metricInSentence,
        minStars: DEPENDENT_MIN_STARS,
        ranked: facts?.ranked,
        // The downloads ranking's numbers are of their own month, not of the monthly read.
        readOn: isDownloads ? null : readOn,
        downloadsMonth: isDownloads ? monthLong(downloadsMonth) : null,
        nextUpdate: isDownloads ? downloadsNext : null,
        ranksOn,
        leaders: rows.slice(0, 3).map(({ name, displayName, value }) => ({ name, displayName, value })),
      })
    : [];

  return (
    <>
      <JsonLd payloads={buildPackageRankingJsonLd({ ...pageProps, rows })} />
      <PackageRankingTable ranking={ranking} data={rows} registry={registry} />
      <Pagination
        prev={page > 1 ? packageRankingPath(order, page - 1, registry) : undefined}
        next={
          rows.length === ITEMS_PER_PAGE && page < MAX_PAGES ? packageRankingPath(order, page + 1, registry) : undefined
        }
      />
      <RankingStats parts={stats} />
      {isFirstPage && (
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold">Questions</h2>
          <QuestionsBlock
            items={buildPackageRankingQuestions({
              ...pageProps,
              rows,
              readOn,
              nextReadOn,
              ranksOn,
              downloadsMonth,
              downloadsNext,
            })}
            jsonLd
            className="flex flex-col gap-4 text-sm"
          />
        </section>
      )}
    </>
  );
};
