import type { FC } from 'react';

import { LoadMoreRepositories } from './load-more-repositories';
import { RepositoryCard } from './repository-card';
import type { Repository } from '@/types/generated/graphql';
import type { PageProfileRepositoriesQuery } from '@/types/generated/operations';

type UserRepositoriesListProps = {
  repositories?: NonNullable<PageProfileRepositoriesQuery['user']>['repositories'] | null;
  login: string;
  repositoriesCount?: number | null;
  loadMore?: boolean;
};

export const UserRepositoriesList: FC<UserRepositoriesListProps> = ({
  login,
  repositories,
  repositoriesCount,
  loadMore,
}) => {
  if (!repositories?.length) {
    return null;
  }

  return (
    <div className="flex flex-col divide-y rounded-xl border bg-card text-card-foreground shadow-sm dark:shadow-none">
      {repositories?.map((repo) => (
        <RepositoryCard key={repo.name} repository={repo as Repository} />
      ))}
      {loadMore && <LoadMoreRepositories login={login} repositoriesCount={repositoriesCount} />}
    </div>
  );
};
