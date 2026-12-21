'use cache';

import type { Metadata } from 'next';
import { cacheLife, cacheTag } from 'next/cache';

import { buildProfileTabSEO } from '../../seo';
import { LanguagesPage } from '../components/languages-page';
import { fetchProfilePageLanguages } from '@/graphql/helpers/fetch-profile-page-languages';
import { profileCacheTag } from '@/lib/profile/profile-refresh';
import { loadShareCard } from '@/lib/profile-share/share-card.data';

export async function generateMetadata({ params }: PageProps<'/profile/[login]/languages/country'>): Promise<Metadata> {
  const { login } = await params;
  const [user, { card }] = await Promise.all([fetchProfilePageLanguages(login, 'country'), loadShareCard(login)]);

  if (!user) {
    return {};
  }

  return buildProfileTabSEO('languages', user, card, 'country').metadata;
}

export default async function ProfileLanguages({ params }: PageProps<'/profile/[login]/languages/country'>) {
  const { login } = await params;
  cacheTag(profileCacheTag(login));

  const [user, { card, failed }] = await Promise.all([
    fetchProfilePageLanguages(login, 'country'),
    loadShareCard(login),
  ]);
  // A page drawn without its share picture, because the read failed, is kept briefly so the picture comes back soon.
  if (failed) {
    cacheLife('minutes');
  } else {
    cacheLife('hours');
  }

  return <LanguagesPage user={user} shareCard={card} />;
}
