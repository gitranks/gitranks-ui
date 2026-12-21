import Link from 'next/link';
import type { FC } from 'react';

import { LandingSection } from './landing-ui';
import { Flag } from '@/components/flag/flag';
import { seriesColor } from '@/components/pulse/pulse.utils';
import { RankDelta } from '@/components/rank-delta/rank-delta';
import { GithubAvatar } from '@/components/shared/github-avatar';
import { StarTotalCount } from '@/components/star-count/star-count';
import { FEATURED_ORG } from '@/lib/home/landing-data';
import type { OrgRankingsQuery, PageOrgQuery } from '@/types/generated/operations';
import { formatCompact, formatFull } from '@/utils/format-compact';

type OrgRow = OrgRankingsQuery['orgRankings'][number];
type FeaturedOrg = NonNullable<PageOrgQuery['organization']>;

const SNAPSHOT_SEGMENTS = 6;

export const OrganizationsSection: FC<{
  orgs: OrgRow[];
  flags: Map<string, string>;
  featured: FeaturedOrg | null;
}> = ({ orgs, flags, featured }) => {
  const pulse = featured?.pulse;
  const segments = pulse?.snapshot.slice(0, SNAPSHOT_SEGMENTS) ?? [];
  const facts = pulse
    ? [
        { label: 'Active contributors, last 12 months', value: formatFull(pulse.last12.activeContributors) },
        { label: 'First-time contributors', value: formatFull(pulse.last12.newContributors) },
        { label: 'Pull requests merged', value: formatFull(pulse.last12.pullRequests) },
        { label: 'Net lines of code', value: `${pulse.last12.net > 0 ? '+' : ''}${formatCompact(pulse.last12.net)}` },
      ]
    : [];

  return (
    <LandingSection
      id="organizations"
      eyebrow="Organizations"
      title="Organizations, ranked and analysed"
      intro="Who leads by stars, and what their code looks like: the mix of languages and file types, and the people behind it."
      action={
        <Link href="/orgs/1" prefetch={false} className="text-link underline">
          All organizations
        </Link>
      }
    >
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground">
              <tr className="border-b">
                <th scope="col" className="w-20 px-4 py-2 text-left font-medium">
                  #
                </th>
                <th scope="col" className="px-2 py-2 text-left font-medium">
                  Organization
                </th>
                <th scope="col" className="px-4 py-2 text-right font-medium">
                  Stars
                </th>
              </tr>
            </thead>
            <tbody>
              {orgs.map((row) => {
                const org = row.organization;
                if (!org) return null;
                const flag = org.country ? flags.get(org.country) : undefined;
                return (
                  <tr key={row.githubId} className="border-b last:border-0 hover:bg-accent/60">
                    <td className="px-4 py-2.5 font-mono whitespace-nowrap tabular-nums">
                      {row.s} <RankDelta current={row.s} previous={row.sM} className="ml-1 font-mono" />
                    </td>
                    <td className="max-w-0 px-2 py-2.5 sm:max-w-none">
                      <Link
                        href={`/org/${org.login}`}
                        prefetch={false}
                        className="flex min-w-0 items-center gap-2 font-medium hover:underline"
                      >
                        <GithubAvatar url={org.avatarUrl} size={24} className="rounded-md" />
                        <Flag flag={flag} label={org.country} />
                        <span className="truncate" translate="no">
                          {org.login}
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                      {typeof org.s === 'number' && <StarTotalCount stars={org.s} notCounted={org.starsNotCounted} />}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {featured && pulse && (
          <div className="flex min-w-0 flex-col gap-5 rounded-xl border bg-card p-5 shadow-sm md:p-6">
            <div className="flex items-center justify-between gap-3">
              <Link href={`/org/${FEATURED_ORG}`} prefetch={false} className="flex items-center gap-3 hover:underline">
                <GithubAvatar url={featured.avatarUrl} size={32} className="rounded-md" />
                <span className="font-semibold">{featured.name || featured.login}</span>
              </Link>
              <span className="text-xs text-muted-foreground">Example analysis</span>
            </div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
              {facts.map((fact) => (
                <div key={fact.label} className="flex flex-col-reverse gap-0.5">
                  <dt className="text-xs text-muted-foreground">{fact.label}</dt>
                  <dd className="font-mono text-xl font-semibold tabular-nums">{fact.value}</dd>
                </div>
              ))}
            </dl>
            <div className="hidden flex-col gap-2 sm:flex">
              <span className="text-xs text-muted-foreground">Lines of code by type</span>
              <div className="flex h-3 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                {segments.map((segment, index) => (
                  <span
                    key={segment.label}
                    style={{ width: `${segment.share * 100}%`, background: seriesColor(segment.label, index) }}
                  />
                ))}
              </div>
              <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                {segments.map((segment, index) => (
                  <li key={segment.label} className="flex items-center gap-1.5">
                    <i
                      className="inline-block size-2.5 rounded-sm"
                      style={{ background: seriesColor(segment.label, index) }}
                    />
                    {segment.label}
                    <span className="font-mono text-muted-foreground tabular-nums">
                      {(segment.share * 100).toFixed(1)}%
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <Link href={`/org/${FEATURED_ORG}`} prefetch={false} className="self-start text-sm text-link underline">
              Open the full analysis
            </Link>
          </div>
        )}
      </div>
    </LandingSection>
  );
};
