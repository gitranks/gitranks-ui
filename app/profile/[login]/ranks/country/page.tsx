'use cache';

import type { Metadata } from 'next';
import { cacheLife, cacheTag } from 'next/cache';

import { buildProfileTabSEO } from '../../seo';
import { RanksPage } from '../components/ranks-page';
import { fetchProfilePageRanks } from '@/graphql/helpers/fetch-profile-page-ranks';
import { profileCacheTag } from '@/lib/profile/profile-refresh';
import { loadShareCard } from '@/lib/profile-share/share-card.data';

export async function generateMetadata({ params }: PageProps<'/profile/[login]/ranks/country'>): Promise<Metadata> {
  const { login } = await params;
  const [user, { card }] = await Promise.all([fetchProfilePageRanks(login, 'country'), loadShareCard(login)]);

  if (!user) {
    return {};
  }

  return buildProfileTabSEO('ranks', user, card, 'country').metadata;
}

export default async function ProfileRanks({ params }: PageProps<'/profile/[login]/ranks/country'>) {
  const { login } = await params;
  cacheTag(profileCacheTag(login));

  const [user, { card, failed }] = await Promise.all([fetchProfilePageRanks(login, 'country'), loadShareCard(login)]);
  // A page drawn without its share picture, because the read failed, is kept briefly so the picture comes back soon.
  if (failed) {
    cacheLife('minutes');
  } else {
    cacheLife('hours');
  }

  return <RanksPage user={user} shareCard={card} />;
}
