import type { FC } from 'react';

import { DependentsTable } from '@/components/dependents/dependents-table';
import { MoreLink, ProfileCard, ProfileCardHeader } from '@/components/shared/profile-card';
import { OVERVIEW_DEPENDENTS } from '@/lib/packages/dependents.consts';
import { usedByCardLine } from '@/lib/packages/used-by-summary';
import { repoTabPath } from '@/lib/repo/repo-tabs';
import type { RepoPackagesFieldsFragment, RepoUsedByItemFieldsFragment } from '@/types/generated/operations';

type UsedByCardProps = {
  nameWithOwner: string;
  packages: RepoPackagesFieldsFragment;
  /** Its most-starred dependents. */
  rows: readonly RepoUsedByItemFieldsFragment[];
};

/** The Overview's "Used by": how many repositories with 100+ stars use its packages, and the five most-starred. */
export const UsedByCard: FC<UsedByCardProps> = ({ nameWithOwner, packages, rows }) => {
  const line = usedByCardLine(packages);

  return (
    <ProfileCard className="gap-3">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <div className="flex min-w-0 flex-col gap-1">
          <ProfileCardHeader>
            <h2>Used by</h2>
          </ProfileCardHeader>
          <p className="text-sm text-muted-foreground">
            <span className="font-mono tabular-nums text-foreground">{line.dependents}</span> {line.what}
            {line.downloads !== null && (
              <>
                <span className="font-mono tabular-nums text-foreground">{line.downloads}</span> {line.downloadsPer}.
              </>
            )}
          </p>
        </div>
        <MoreLink href={repoTabPath(nameWithOwner, 'used-by')} className="shrink-0">
          All {line.dependents}
        </MoreLink>
      </div>
      <DependentsTable rows={rows.slice(0, OVERVIEW_DEPENDENTS)} />
    </ProfileCard>
  );
};
