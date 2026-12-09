'use cache';

import type { Metadata } from 'next';
import { cacheLife, cacheTag } from 'next/cache';

import { buildProfileTabSEO } from '../seo';
import { RanksPage } from './components/ranks-page';
import { fetchProfilePageRanks } from '@/graphql/helpers/fetch-profile-page-ranks';
import { loadShareCard } from '@/lib/profile-share/share-card.data';
import { profileCacheTag } from '@/utils/profile-refresh';

export async function generateMetadata({ params }: PageProps<'/profile/[login]/ranks'>): Promise<Metadata> {
  const { login } = await params;
  const [user, card] = await Promise.all([fetchProfilePageRanks(login), loadShareCard(login)]);

  if (!user) {
    return {};
  }

  return buildProfileTabSEO('ranks', user, card).metadata;
}

export default async function ProfileRanks({ params }: PageProps<'/profile/[login]/ranks'>) {
  const { login } = await params;
  cacheLife('hours');
  cacheTag(profileCacheTag(login));

  const [user, card] = await Promise.all([fetchProfilePageRanks(login), loadShareCard(login)]);

  return <RanksPage user={user} shareCard={card} isGlobalContext />;
}
