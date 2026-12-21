'use client';

import { type FC, type ReactNode, useRef, useState } from 'react';

import { PackageFilter } from './package-filter';
import { DependentsTable } from '@/components/dependents/dependents-table';
import { HideArchivedToggle } from '@/components/dependents/hide-archived-toggle';
import { ShowMore } from '@/components/dependents/show-more';
import { FollowSlot } from '@/components/package-follow/follow-slot';
import { ProfileCard } from '@/components/shared/profile-card';
import { repoPackageKeyOf, repoPackageRefOf } from '@/lib/packages/repo-package-registry';
import {
  filterOptionsOf,
  followOf,
  type ListedPackage,
  type Shown,
  usedByRouteQuery,
  usedByShownAfter,
  withSpelledUses,
} from '@/lib/packages/used-by-list';
import type { RepoUsedByFieldsFragment } from '@/types/generated/operations';

/** Where the browser reads more rows of a repository's dependents. */
const usedByRoutePath = (nameWithOwner: string) => {
  const [owner, name] = nameWithOwner.split('/');
  return `/api/repo/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/used-by`;
};

type UsedByListProps = {
  nameWithOwner: string;
  packages: ListedPackage[];
  /** How many packages it publishes. */
  total: number;
  /** The first page, unfiltered, as the page drew it. */
  initial: RepoUsedByFieldsFragment;
  /** The Questions block, between the list and Follow. */
  children?: ReactNode;
};

/**
 * A repository's dependents, a page at a time: the package filter (chips for two or three packages, a menu for more), the
 * "Hide archived" toggle when the list has an archived row, the table, "Show more", and the Follow slot at the end.
 * The filter and the toggle are this page's state, not its URL: the cached page is one, and every change reads the rows
 * from the route handler.
 */
export const UsedByList: FC<UsedByListProps> = ({ nameWithOwner, packages, total, initial, children }) => {
  const [shown, setShown] = useState<Shown>(() => usedByShownAfter(null, initial, 0, null, false));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Only the latest read is shown: a slower earlier one is dropped.
  const latest = useRef(0);

  // `pkg` is the package's `<registry>/<name>`; the rows are asked for by its registry and name.
  const read = async (offset: number, pkg: string | null, hideArchived: boolean) => {
    const id = ++latest.current;
    setLoading(true);
    setError(null);
    const cut = pkg === null ? undefined : packages.find((item) => repoPackageKeyOf(item) === pkg);
    const ref = cut ? repoPackageRefOf(cut) : null;
    try {
      const response = await fetch(`${usedByRoutePath(nameWithOwner)}${usedByRouteQuery(offset, ref, hideArchived)}`);
      const body = response.ok ? ((await response.json()) as { page?: RepoUsedByFieldsFragment | null }) : null;
      if (id !== latest.current) return;
      if (!body?.page) {
        setError('Could not load the repositories. Try again in a few minutes.');
        return;
      }
      const page = body.page;
      setShown((before) => usedByShownAfter(before, page, offset, pkg, hideArchived));
    } catch {
      if (id === latest.current) setError('Could not load the repositories. Try again in a few minutes.');
    } finally {
      if (id === latest.current) setLoading(false);
    }
  };

  const several = total > 1;
  const follow = followOf(nameWithOwner, packages, total, shown.pkg);
  const showToggle = shown.archived > 0 || shown.hideArchived;

  return (
    <>
      {/* The rows change in place: busy while a read runs, and the count below is said when it changes. */}
      <div aria-busy={loading}>
        <ProfileCard className="gap-0 p-0">
          {(several || showToggle) && (
            <div className="flex flex-wrap items-center gap-2 p-4">
              {several && (
                <PackageFilter
                  options={filterOptionsOf(packages)}
                  total={total}
                  value={shown.pkg}
                  onChange={(pkg) => read(0, pkg, shown.hideArchived)}
                  variant={total >= 4 ? 'dropdown' : 'chips'}
                  disabled={loading}
                />
              )}
              {showToggle && (
                <HideArchivedToggle
                  className="ml-auto"
                  checked={shown.hideArchived}
                  disabled={loading}
                  onChange={(hide) => read(0, shown.pkg, hide)}
                />
              )}
            </div>
          )}
          <DependentsTable rows={several ? withSpelledUses(shown.items, packages) : shown.items} showUses={several} />
          <ShowMore
            shown={shown.items.length}
            total={shown.total}
            more={shown.more}
            loading={loading}
            error={error}
            onMore={() => read(shown.nextOffset, shown.pkg, shown.hideArchived)}
          />
        </ProfileCard>
      </div>
      {children}
      <FollowSlot packages={follow.packages} label={follow.label} placement="used-by" />
    </>
  );
};
