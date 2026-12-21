'use cache';

import type { Metadata } from 'next';
import { cacheLife, cacheTag } from 'next/cache';
import { notFound } from 'next/navigation';

import { LayoutLeftColumn } from '../components/layout-left-column';
import NotFound from '../not-found';
import { buildProfileTabSEO } from '../seo';
import { UserContributionsList } from './components/user-contributions-list';
import { UserRepositoriesList } from './components/user-repositories-list';
import { JsonLd } from '@/components/json-ld/json-ld';
import { fetchProfilePageRepositories } from '@/graphql/helpers/fetch-profile-page-repositories';
import { profileCacheTag } from '@/lib/profile/profile-refresh';
import { loadShareCard } from '@/lib/profile-share/share-card.data';

export async function generateMetadata({ params }: PageProps<'/profile/[login]/repositories'>): Promise<Metadata> {
  const { login } = await params;
  const [user, { card }] = await Promise.all([fetchProfilePageRepositories(login), loadShareCard(login)]);

  if (!user) {
    return {};
  }

  return buildProfileTabSEO('repositories', user, card).metadata;
}

export default async function ProfileRepositories({ params }: PageProps<'/profile/[login]/repositories'>) {
  const { login } = await params;
  cacheTag(profileCacheTag(login));

  const [user, { card, failed }] = await Promise.all([fetchProfilePageRepositories(login), loadShareCard(login)]);
  // A page drawn without its share picture, because the read failed, is kept briefly so the picture comes back soon.
  if (failed) {
    cacheLife('minutes');
  } else {
    cacheLife('hours');
  }

  if (!user) {
    notFound();
  }

  if (user.fetchingStatus === 'FETCHING' && !user.avatarUrl) {
    // user is being fetched for the first time
    return <NotFound fetchingStatus={user.fetchingStatus} fetchingUpdatedAt={user.fetchingUpdatedAt} />;
  }

  const { repositoriesCount, repositories, contributions } = user;

  return (
    <LayoutLeftColumn user={user}>
      <JsonLd payloads={buildProfileTabSEO('repositories', user, card).jsonLd} />
      <div className="flex flex-col gap-10">
        <div className="flex flex-col gap-3">
          {!!repositories?.length && <h2 className="text-xl font-semibold">Repositories</h2>}
          <UserRepositoriesList
            repositories={repositories}
            login={login}
            repositoriesCount={repositoriesCount}
            loadMore
          />
        </div>
        <div className="flex flex-col gap-3">
          {!!contributions?.length && <h2 className="text-xl font-semibold">Contributions</h2>}
          {!!contributions?.length && <UserContributionsList contributions={contributions} login={login} loadMore />}
        </div>
      </div>
    </LayoutLeftColumn>
  );
}
