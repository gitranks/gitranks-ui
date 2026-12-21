import type { FC } from 'react';

import { changeText, type DownloadsPeriod, downloadsPerStar, monthPeriodOf } from '../utils/package-downloads';
import { Sparkline } from './sparkline';
import { ProfileCard } from '@/app/profile/[login]/components/profile-card';
import { formatCount } from '@/app/repo/[owner]/[name]/utils/used-by-summary';
import { downloadsNextUpdateText } from '@/lib/packages/downloads-month';
import { REGISTRIES, type RegistryId, registryOf } from '@/lib/packages/registries';
import { cn } from '@/lib/utils';
import type { PackageDownloadsFieldsFragment } from '@/types/generated/graphql';

type PackageDownloadsCardProps = {
  /** The registry the package is on. */
  registry: RegistryId;
  /** The package's name, for the link to its weekly downloads on the registry's own page. */
  name: string;
  downloads: PackageDownloadsFieldsFragment;
  /** The repository that publishes it, for the per-star line. */
  repo?: { nameWithOwner: string; stars: number } | null;
  /** The time the page is drawn at: a next update whose date has passed is in progress. */
  now: Date;
};

const Period: FC<{ period: DownloadsPeriod }> = ({ period }) => (
  <div className="flex flex-col gap-2">
    <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
      <span className="font-mono text-2xl font-semibold tracking-tight tabular-nums">{formatCount(period.total)}</span>
      <span className="text-sm text-muted-foreground">{period.label}</span>
    </p>
    {period.changes.length > 0 && (
      <p className="flex flex-wrap gap-x-3 text-sm">
        {period.changes.map(({ change, against }) => (
          <span key={against}>
            <span
              className={cn('font-mono tabular-nums', {
                'text-positive': change > 0,
                'text-negative': change < 0,
              })}
            >
              {changeText(change)}
            </span>{' '}
            <span className="text-muted-foreground">{against}</span>
          </span>
        ))}
      </p>
    )}
    <Sparkline values={period.series.map(({ downloads }) => downloads)} className="h-10 w-full" />
  </div>
);

/** Whether the card has a month to show: none before the package's first month is read. */
export const hasDownloadsMonth = (downloads: PackageDownloadsFieldsFragment | null | undefined) =>
  !!downloads && monthPeriodOf(downloads) !== null;

/**
 * The package's downloads in the newest whole calendar month counted, against the month before and the same month a
 * year before, with a small line of the last 12 months; where the registry's own page shows weekly downloads, a link
 * to them. Its note line: the month's downloads per star of its repository and when the next month arrives.
 */
export const PackageDownloadsCard: FC<PackageDownloadsCardProps> = ({ registry, name, downloads, repo, now }) => {
  const period = monthPeriodOf(downloads);
  if (!period) return null;
  const perStar = downloadsPerStar(downloads, repo);
  const next = downloadsNextUpdateText(downloads.nextAt, now);
  const perStarShown = perStar !== null && Math.round(perStar) >= 1 && !!repo;
  const { label, weeklyOnSite } = registryOf(registry);

  return (
    <ProfileCard className="@container gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="text-base font-semibold">Downloads</h2>
        {weeklyOnSite && (
          <a
            href={REGISTRIES[registry].pageUrl(name)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-muted-foreground hover:text-foreground hover:underline max-sm:min-h-11 max-sm:content-center"
          >
            {`Weekly on ${label} ↗`}
          </a>
        )}
      </div>
      <Period period={period} />
      {(perStarShown || next) && (
        <p className="text-xs text-muted-foreground">
          {perStarShown && (
            <>
              <span className="font-mono tabular-nums">{formatCount(Math.round(perStar))}</span>
              {' downloads a month per GitHub star of its repository'}
            </>
          )}
          {perStarShown && next && ' · '}
          {next}
        </p>
      )}
    </ProfileCard>
  );
};
