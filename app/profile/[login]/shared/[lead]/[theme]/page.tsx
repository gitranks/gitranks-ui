'use cache';

import type { Metadata } from 'next';

import { overviewRoute } from '../../../components/overview-route';
import { buildProfileTabSEO } from '../../../seo';
import { fetchProfilePageOverview } from '@/graphql/helpers/fetch-profile-page-overview';
import { sharedChoiceOf } from '@/lib/profile-share/paths';
import { loadShareCard } from '@/lib/profile-share/share-card.data';

// A profile opened by a link that chose its picture, `/profile/<login>?card=<lead>&theme=dark`: the overview as it is,
// with that picture in its link preview. The proxy sends the link here, so the plain page never reads a query and stays
// cached; asked for by its own address this page is a 404.
export const instant = false;

// One choice is listed, so every other renders whole before the response starts, and a missing profile answers 404.
export async function generateStaticParams() {
  return [{ login: 'torvalds', lead: 'auto', theme: 'dark' }];
}

type Props = PageProps<'/profile/[login]/shared/[lead]/[theme]'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { login, lead, theme } = await params;
  const [user, { card }] = await Promise.all([
    fetchProfilePageOverview(login),
    loadShareCard(login, sharedChoiceOf(lead, theme)),
  ]);

  if (!user) {
    return {};
  }

  return buildProfileTabSEO('overview', user, card).metadata;
}

export default async function SharedProfilePage({ params }: Props) {
  const { login } = await params;
  return overviewRoute(login, 'global');
}
