'use cache';

import type { Metadata } from 'next';
import { cacheLife, cacheTag } from 'next/cache';

import { OverviewPage } from './components/overview-page';
import { buildProfileTabSEO } from './seo';
import { readBadgeFacts } from '@/badge/v3/card-facts';
import { loadBadgeUserCard } from '@/badge/v3/load';
import { fetchProfileOverviewExtras } from '@/graphql/helpers/fetch-profile-overview-extras';
import { fetchProfilePageOverview } from '@/graphql/helpers/fetch-profile-page-overview';
import { loadShareCard } from '@/lib/profile-share/share-card.data';
import { profileCacheTag } from '@/utils/profile-refresh';

export async function generateMetadata({ params }: PageProps<'/profile/[login]'>): Promise<Metadata> {
  const { login } = await params;
  const [user, { card }] = await Promise.all([fetchProfilePageOverview(login), loadShareCard(login)]);

  if (!user) {
    return {};
  }

  return buildProfileTabSEO('overview', user, card).metadata;
}

export default async function ProfileOverviewPage({ params }: PageProps<'/profile/[login]'>) {
  const { login } = await params;
  cacheTag(profileCacheTag(login));

  const [user, { card, failed }] = await Promise.all([fetchProfilePageOverview(login), loadShareCard(login)]);
  const [extras, badges] = await Promise.all([
    fetchProfileOverviewExtras(user),
    readBadgeFacts(user ? loadBadgeUserCard(user.login) : null),
  ]);
  // A page that rendered without a part it could not read (its extras or its share picture) is kept briefly, so the
  // part comes back soon; so is one whose badges await the profile's first read (their images carry the render's stamp).
  if (extras.complete && !badges.brief && !failed) {
    cacheLife('hours');
  } else {
    cacheLife('minutes');
  }

  return (
    <OverviewPage
      user={user}
      shareCard={card}
      extras={extras}
      badgeFacts={badges.facts}
      isGlobalContext
      now={new Date()}
    />
  );
}
