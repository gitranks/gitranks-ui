import { ExternalLink } from 'lucide-react';
import { type FC, useMemo } from 'react';

import { RepositoryCard } from './repository-card';
import { Badge } from '@/components/ui/badge';
import { hasLinesChanged } from '@/lib/profile/has-lines-changed';
import { getContributionPrsUrl } from '@/lib/profile/repositories';
import type { Repository } from '@/types/generated/graphql';
import { pluralize } from '@/utils/pluralize';

type RepositoryCardProps = {
  repository?: Repository | null;
  prsCount?: number | null;
  mergedPrsCount?: number | null;
  linesAdded?: number | null;
  linesRemoved?: number | null;
  login: string;
  year: number;
};

const PR_FETCH_LIMIT = 5;

export const ContributionRepositoryCard: FC<RepositoryCardProps> = ({
  repository,
  prsCount,
  mergedPrsCount,
  linesAdded,
  linesRemoved,
  login,
  year,
}) => {
  const badgeLabel = useMemo(
    () =>
      (prsCount ?? 0) > PR_FETCH_LIMIT
        ? `${prsCount} PRs`
        : `${mergedPrsCount} merged ${pluralize('PR', mergedPrsCount ?? 0)}`,
    [prsCount, mergedPrsCount],
  );

  const showLinesChanged = useMemo(
    // The counts have to exist, not just be plausible: a row fetched without them renders `+ -` with
    // nothing between it, which is what this guard is for.
    () => hasLinesChanged(linesAdded, linesRemoved) && (prsCount ?? 0) <= PR_FETCH_LIMIT && (mergedPrsCount ?? 0) > 0,
    [linesAdded, linesRemoved, prsCount, mergedPrsCount],
  );

  if (!repository) {
    return null;
  }

  const contributionUrl = getContributionPrsUrl({ url: repository.url, login, year });

  return (
    <RepositoryCard
      type="contribution"
      repository={repository}
      meta={
        // The pull requests on GitHub, the row's most wanted link: marked external like the profile's GitHub button.
        <Badge variant="secondary" className="font-mono tabular-nums" asChild>
          <a
            href={contributionUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="These pull requests on GitHub"
            aria-label={`${badgeLabel} on GitHub (opens in a new tab)`}
            className="hover:underline"
          >
            {badgeLabel}{' '}
            {showLinesChanged && (
              <>
                <span className="text-positive">+{linesAdded?.toLocaleString('en-US')}</span>
                <span className="text-negative">-{linesRemoved?.toLocaleString('en-US')}</span>
              </>
            )}
            <ExternalLink className="size-3 text-muted-foreground" aria-hidden />
          </a>
        </Badge>
      }
      className="px-0 py-3"
    />
  );
};
