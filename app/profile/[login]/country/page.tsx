'use cache';

import type { Metadata } from 'next';

import { overviewRoute } from '../components/overview-route';
import { buildProfileTabSEO } from '../seo';
import { fetchProfilePageOverview } from '@/graphql/helpers/fetch-profile-page-overview';
import { loadShareCard } from '@/lib/profile-share/share-card.data';

export async function generateMetadata({ params }: PageProps<'/profile/[login]/country'>): Promise<Metadata> {
  const { login } = await params;
  const [user, { card }] = await Promise.all([fetchProfilePageOverview(login, 'country'), loadShareCard(login)]);

  if (!user) {
    return {};
  }

  return buildProfileTabSEO('overview', user, card, 'country').metadata;
}

export default async function ProfileOverviewPage({ params }: PageProps<'/profile/[login]/country'>) {
  const { login } = await params;
  return overviewRoute(login, 'country');
}
