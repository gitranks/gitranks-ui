'use cache';

import type { Metadata, Route } from 'next';
import { redirect } from 'next/navigation';

import { overviewRoute } from '../../../components/overview-route';
import { buildProfileTabSEO } from '../../../seo';
import { fetchProfilePageOverview } from '@/graphql/helpers/fetch-profile-page-overview';
import { profileSharePath, sharedChoiceOf } from '@/lib/profile-share/paths';
import { shareCardLinkOf } from '@/lib/profile-share/share-card';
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
  const { login, lead, theme } = await params;
  const choice = sharedChoiceOf(lead, theme);
  const [user, { card }] = await Promise.all([fetchProfilePageOverview(login), loadShareCard(login, choice)]);
  // A lead the profile does not have, made up or no longer true, or the automatic one by name, is sent to the link the
  // profile does have, so no such lead keeps a page of its own; so is any lead of a profile with no picture, or while
  // its facts cannot be read. A missing profile stays a 404.
  if (user && choice.lead && card?.chosen !== choice.lead) {
    redirect(
      (card
        ? shareCardLinkOf(card)
        : profileSharePath(user.login, { theme: choice.theme === 'dark' ? 'dark' : null })) as Route,
    );
  }
  return overviewRoute(login, 'global');
}
