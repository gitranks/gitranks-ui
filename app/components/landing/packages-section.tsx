import { ArrowRight, Bell, ListOrdered, Package } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import type { FC } from 'react';

import { formatCompact, formatFull, GithubAvatar } from './landing-ui';
import { TABLET_SCROLL } from '@/components/nav-tabs/tabs-bar';
import { RankDelta } from '@/components/rank-delta/rank-delta';
import { buttonVariants } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { PackageRankRows } from '@/graphql/helpers/fetch-package-rankings';
import { FOLLOW_CARD_TITLE } from '@/lib/follow/follow-copy';
import { dependentsReadText, downloadsNextUpdateText, monthName } from '@/lib/packages/downloads-month';
import {
  DEPENDENT_MIN_STARS,
  downloadsMonthText,
  PACKAGE_RANKINGS,
  type PackageRankingDates,
  type PackageRankingOrder,
} from '@/lib/packages/package-rankings';
import { REGISTRIES, type RegistryId, registryLabelList, spelledNameOf } from '@/lib/packages/registries';
import { REGISTRY_ICONS } from '@/lib/packages/registry-icons';
import { cn } from '@/lib/utils';
import { packagePath, packageRankingPath } from '@/utils/package-paths';

/** One ranking's first rows, as the home page shows them. */
export type PackageBoard = { order: PackageRankingOrder; rows: PackageRankRows };

/** One registry's boards on the home page: each of its rankings' top rows, how many it ranks, its numbers' dates. */
export type LandingRegistry = {
  registry: RegistryId;
  /** Its rankings in the menu's order; a registry without downloads has no downloads board. */
  boards: PackageBoard[];
  /** How many packages it ranks; null when it could not be read. */
  ranked: number | null;
  /** The dates of its numbers, as its ranking facts give them. */
  dates: PackageRankingDates | null;
};

/** What the home page's package block reads: every listed registry's boards, and when they were read. */
export type LandingPackages = {
  /** In the registry table's order; a registry with no board to show is left out. */
  registries: LandingRegistry[];
  /** When the block was read (ISO): a next update whose date has passed then is in progress. */
  readAt: string;
  /** The registry the card opens on; the first by default. */
  open?: RegistryId;
};

export const LANDING_PACKAGE_ROWS = 5;

const PACKAGES_PATH = '/packages' as Route;
const ACTION_CLASS = cn(buttonVariants({ size: 'lg' }), 'min-h-11 px-5 text-base font-semibold max-sm:w-full');
/** The card the registries' boards sit in. */
const CARD_CLASS = 'min-w-0 gap-0 overflow-hidden rounded-xl border bg-card shadow-sm';

/** The tabs' names: the rankings' own labels, as the ranking pages' "Rank by" names them. */
const tabOf = (order: PackageRankingOrder) => PACKAGE_RANKINGS[order].label;

const POINTS = [
  {
    icon: ListOrdered,
    title: 'Three rankings',
    text: 'By downloads in each calendar month, by the stars of the repositories that use a package, and by how many of them use it.',
  },
  {
    icon: Package,
    title: 'A page for every package',
    text: `Its ranks, the repositories with ${DEPENDENT_MIN_STARS}+ stars that depend on it, and a badge for its README.`,
  },
  { icon: Bell, title: 'Follow a package', text: `${FOLLOW_CARD_TITLE}.` },
];

/** The metric's column head on the home page: "Downloads in November" (the month's year is in the foot). */
function metricOf(order: PackageRankingOrder, dates: PackageRankingDates | null) {
  if (order !== 'downloads') return PACKAGE_RANKINGS[order].metric;
  const month = monthName(dates?.downloadsMonth);
  return month ? `Downloads in ${month}` : 'Downloads';
}

/**
 * What a board's numbers count, under its rows: "Downloads in November 2026 · Next update January 3, 2027"; the
 * dependents rankings with when their dependents were read and are read next.
 */
function footOf(order: PackageRankingOrder, dates: PackageRankingDates | null, now: Date) {
  if (order === 'downloads') {
    const next = dates?.downloadsMonth ? downloadsNextUpdateText(dates.downloadsNextAt, now) : null;
    return [`Downloads ${downloadsMonthText(dates?.downloadsMonth)}`, next].filter(Boolean).join(' · ');
  }
  const basis =
    order === 'dependents'
      ? `Repositories with ${DEPENDENT_MIN_STARS}+ stars that use it directly`
      : `Stars of the repositories with ${DEPENDENT_MIN_STARS}+ stars that use it, added up`;
  return dates ? `${basis} · ${dependentsReadText(dates.dependentsReadAt, dates.nextDependentsReadAt, now)}` : basis;
}

/**
 * A registry's button in the row, drawn like a ranking page's registry tab: its mark and name, underlined when shown.
 * Its own classes: those tabs are links with a page's padding, these are buttons in a card.
 */
const REGISTRY_TRIGGER_CLASS =
  'h-auto flex-none rounded-none border-0 border-b-2 border-transparent bg-transparent px-3 pt-3 pb-3 font-normal text-muted-foreground shadow-none hover:border-muted-foreground data-[state=active]:border-foreground data-[state=active]:bg-transparent data-[state=active]:font-semibold data-[state=active]:text-foreground data-[state=active]:shadow-none dark:data-[state=active]:border-foreground dark:data-[state=active]:bg-transparent max-sm:min-h-11';

/** The owner's avatar, or the registry's mark for a package with no repository. */
const PackageMark: FC<{ url: string | null | undefined; registry: RegistryId }> = ({ url, registry }) => {
  if (url) return <GithubAvatar url={url} size={28} className="rounded-md" />;
  const Icon = REGISTRY_ICONS[registry];
  return (
    <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
      <Icon aria-hidden className="size-3.5" />
    </span>
  );
};

/** One package: its rank and move, its name and description, the ranking's number (compact; in full on hover). */
const PackageRow: FC<{ row: PackageRankRows[number]; registry: RegistryId }> = ({ row, registry }) => (
  <li className="flex items-center gap-3 px-4 py-2.5 hover:bg-accent/60">
    <span className="w-12 shrink-0 font-mono text-sm whitespace-nowrap tabular-nums">
      {row.rank}
      <RankDelta current={row.rank} previous={row.previousRank} className="ml-1 font-mono" />
    </span>
    <Link
      href={packagePath(row.name, registry)}
      prefetch={false}
      className="flex min-w-0 flex-1 items-center gap-2.5 hover:underline"
    >
      <PackageMark url={row.ownerAvatarUrl} registry={registry} />
      <span className="flex min-w-0 flex-col">
        <span className="truncate font-medium" translate="no">
          {spelledNameOf(row)}
        </span>
        {row.description && <span className="truncate text-xs text-muted-foreground">{row.description}</span>}
      </span>
    </Link>
    <span className="shrink-0 text-right font-mono text-sm tabular-nums" title={formatFull(row.value)}>
      {formatCompact(row.value)}
    </span>
  </li>
);

/** One registry's boards: its title and its rankings as tabs, each with its top rows, what they count and its full ranking. */
const RegistryBoards: FC<{ entry: LandingRegistry; now: Date }> = ({ entry: { registry, boards, dates }, now }) => (
  <Tabs defaultValue={boards[0].order} className="gap-0">
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b px-4 py-3">
      <h3 className="font-semibold">{`Top ${REGISTRIES[registry].label} packages`}</h3>
      <div className="-mx-4 max-w-[calc(100%+2rem)] overflow-x-auto px-4 sm:mx-0 sm:max-w-full sm:px-0">
        <TabsList>
          {boards.map(({ order }) => (
            <TabsTrigger key={order} value={order}>
              {tabOf(order)}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
    </div>
    {boards.map(({ order, rows }) => (
      <TabsContent key={order} value={order} forceMount className="data-[state=inactive]:hidden">
        <div className="flex items-center justify-between px-4 pt-3 pb-1 text-xs text-muted-foreground">
          <span aria-hidden="true">#</span>
          <span>{metricOf(order, dates)}</span>
        </div>
        <ol className="flex flex-col divide-y">
          {rows.slice(0, LANDING_PACKAGE_ROWS).map((row) => (
            <PackageRow key={row.name} row={row} registry={registry} />
          ))}
        </ol>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
          <span>{footOf(order, dates, now)}</span>
          <Link
            href={packageRankingPath(order, 1, registry)}
            prefetch={false}
            className="inline-flex items-center text-sm font-medium text-link max-sm:min-h-11"
          >
            Full ranking →
          </Link>
        </div>
      </TabsContent>
    ))}
  </Tabs>
);

/**
 * The package rankings on the home page, in the place of a product section: the pitch with one call to action into
 * the rankings, and beside it a card with the registries in a row, as the ranking pages have them, and under it the
 * shown registry's rankings in tabs. Every registry's rows arrive with the page, so a press sends no request; a
 * registry without downloads opens on its dependents' stars. Renders nothing when no ranking could be read.
 */
export const PackagesSection: FC<LandingPackages> = ({ registries, readAt, open }) => {
  if (!registries.length) return null;
  const now = new Date(readAt);
  const known = registries.flatMap(({ ranked }) => (ranked === null ? [] : [ranked]));
  const ranked = known.length ? known.reduce((sum, count) => sum + count, 0) : null;

  return (
    <section
      aria-labelledby="packages"
      className="grid items-center gap-10 py-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:py-20"
    >
      <div className="flex min-w-0 flex-col gap-5">
        <div className="flex items-center gap-2">
          <span className="rounded-sm bg-brand-soft px-1.5 text-[11px] font-semibold tracking-wide text-brand-soft-foreground uppercase">
            New
          </span>
          <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Package rankings</span>
        </div>
        <h2 id="packages" className="text-2xl font-semibold tracking-tight text-balance md:text-3xl lg:text-4xl">
          The packages open source runs on
        </h2>
        <p className="max-w-prose text-muted-foreground lg:text-lg">
          {ranked ? `${formatFull(ranked)} packages` : 'Packages'}, ranked by downloads and by the GitHub repositories
          that depend on them.
        </p>
        <ul className="flex flex-col gap-4">
          {POINTS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="grid grid-cols-[2rem_minmax(0,1fr)] items-start gap-3">
              <span className="flex size-8 items-center justify-center rounded-lg bg-brand-soft text-brand-soft-foreground">
                <Icon aria-hidden className="size-4" />
              </span>
              <div className="flex flex-col gap-0.5">
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm text-muted-foreground">{text}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="flex flex-col items-start gap-2">
          <Link href={PACKAGES_PATH} prefetch={false} className={ACTION_CLASS}>
            See package rankings
            <ArrowRight aria-hidden />
          </Link>
          <span className="text-sm text-muted-foreground">
            {registryLabelList()} for now. More registries are on the way.
          </span>
        </div>
      </div>

      {registries.length > 1 ? (
        <Tabs
          defaultValue={registries.find(({ registry }) => registry === open)?.registry ?? registries[0].registry}
          className={CARD_CLASS}
        >
          <div className="border-b">
            <TabsList
              aria-label="Registry"
              className={cn(
                '-mb-px flex h-auto w-full justify-start overflow-x-auto rounded-none bg-transparent p-0 px-1 text-sm [scrollbar-width:none]',
                // The registry row's faded right edge while it scrolls sideways, as the ranking pages' registry tabs.
                TABLET_SCROLL,
              )}
            >
              {registries.map(({ registry }) => {
                const Icon = REGISTRY_ICONS[registry];
                return (
                  <TabsTrigger key={registry} value={registry} className={REGISTRY_TRIGGER_CLASS}>
                    <Icon aria-hidden className="size-4 shrink-0" />
                    {REGISTRIES[registry].label}
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </div>
          {registries.map((entry) => (
            <TabsContent
              key={entry.registry}
              value={entry.registry}
              forceMount
              className="data-[state=inactive]:hidden"
            >
              <RegistryBoards entry={entry} now={now} />
            </TabsContent>
          ))}
        </Tabs>
      ) : (
        // One registry: no row, so no registry panel either; its boards sit in the card as they are.
        <div className={cn('flex flex-col', CARD_CLASS)}>
          <RegistryBoards entry={registries[0]} now={now} />
        </div>
      )}
    </section>
  );
};
