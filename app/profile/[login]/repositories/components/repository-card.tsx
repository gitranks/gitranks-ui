import { Clock, Medal, Package, Split, Star } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import type { FC, ReactNode } from 'react';

import { RepositoryDetail } from './repository-detail';
import { RepositoryLanguages } from './repository-languages';
import { RepositoryTopLanguage } from './repository-top-language';
import { repoTierLabel } from '@/components/repo-tier-chip/repo-tier-chip';
import { RepoTierIcon } from '@/components/repo-tier-icon/repo-tier-icon';
import { StarCount } from '@/components/star-count/star-count';
import { tierTextClass } from '@/components/tier-chip/tier-chip';
import { Badge } from '@/components/ui/badge';
import { REPO_PAGE_MIN_STARS } from '@/lib/app-consts';
import { getRepoName } from '@/lib/profile/repositories';
import { getRankingPageOf, getRepoPath, getRepoRankingPath, isRankListed } from '@/lib/repo/repo-paths';
import { cn } from '@/lib/utils';
import type { Repository } from '@/types/generated/graphql';
import { distanceToNow } from '@/utils/distance-to-now';

type RepositoryCardProps = {
  repository?: Repository | null;
  meta?: ReactNode;
  className?: string;
  type?: 'contribution' | 'repository';
};

/** A link when there is somewhere to go, else the same content as plain text. */
const MaybeLink: FC<{ href: string | null; title: string; children: ReactNode }> = ({ href, title, children }) =>
  href ? (
    <Link href={href as Route} prefetch={false} className="flex gap-1 items-center hover:underline" title={title}>
      {children}
    </Link>
  ) : (
    <span className="flex gap-1 items-center" title={title}>
      {children}
    </span>
  );

export const RepositoryCard: FC<RepositoryCardProps> = ({ repository, meta, className, type = 'repository' }) => {
  if (!repository) {
    return null;
  }

  const { name, url, pushedAt, createdAt, stargazerCount, forkCount, releasesCount, isArchived, rank } = repository;
  // Read only for a repository's own card: the clock is read here, and a contribution's card (also drawn by client
  // components during prerender) must not read it. An unknown date (null from the API) leaves its part out.
  const dates =
    type === 'repository'
      ? [distanceToNow(pushedAt, { addSuffix: true }), distanceToNow(createdAt)]
          .map((distance, i) => distance && `${i === 0 ? 'updated' : 'age'} ${distance}`)
          .filter(Boolean)
          .join(' · ')
      : '';

  const title = type === 'repository' ? name : getRepoName({ name: name ?? '', url });
  // A repository, own or contributed to, opens its page here once it has one; below that, GitHub. A contribution's
  // pull requests are its badge's link.
  const repoPath = stargazerCount >= REPO_PAGE_MIN_STARS ? getRepoPath(getRepoName({ name: name ?? '', url })) : null;
  const titleUrl = repoPath ?? url;
  const isExternal = titleUrl !== repoPath;

  const getMeta = () => {
    if (meta) {
      return meta;
    }

    if (isArchived) {
      return <Badge variant="secondary">Archived</Badge>;
    }

    return null;
  };

  return (
    <article className={cn('flex flex-col md:flex-row gap-x-4 gap-y-3 justify-between p-4', className)}>
      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <div className="min-w-0 font-semibold [overflow-wrap:anywhere]">
            <Link
              href={titleUrl as Route}
              {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : { prefetch: false })}
              className="hover:underline"
            >
              {title}
            </Link>
          </div>
          {getMeta()}
        </div>

        <div className="flex gap-x-4 gap-y-1 flex-wrap text-sm">
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {type === 'contribution' && <RepositoryTopLanguage languages={repository.languages} />}
            {!!rank?.s && (
              // A rank past the listed pages is shown, not linked: page 1 is not where this repository is.
              <MaybeLink
                href={isRankListed(rank.s) ? getRepoRankingPath(getRankingPageOf(rank.s)) : null}
                title={rank.tier ? `${repoTierLabel(rank.tier)} · global repository rank` : 'Global repository rank'}
              >
                {rank.tier ? (
                  <RepoTierIcon tier={rank.tier.tier} className={cn('size-4', tierTextClass(rank.tier.tier))} />
                ) : (
                  <Medal className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                )}
                <span className="sr-only">
                  {rank.tier ? `${repoTierLabel(rank.tier)}, ` : ''}Global repository rank:
                </span>
                <span className="font-mono tabular-nums">#{rank.s.toLocaleString('en-US')}</span>
              </MaybeLink>
            )}
            <RepositoryDetail Icon={Star} value={stargazerCount} label="Stars">
              {repository.githubStars && repository.githubStars > stargazerCount ? (
                <StarCount
                  stars={stargazerCount}
                  githubStars={repository.githubStars}
                  notCounted={repository.starsNotCounted}
                  numberClassName="font-mono tabular-nums"
                />
              ) : undefined}
            </RepositoryDetail>
            <RepositoryDetail Icon={Split} value={forkCount ?? 0} label="Forks" />
            {!!releasesCount && <RepositoryDetail Icon={Package} value={releasesCount} label="Releases" />}
          </div>

          {!!dates && (
            <div className="flex gap-1 items-center text-muted-foreground">
              <Clock className="size-4 shrink-0" aria-hidden />
              <span>{dates}</span>
            </div>
          )}
        </div>
      </div>
      {type === 'repository' && <RepositoryLanguages languages={repository.languages} />}
    </article>
  );
};
