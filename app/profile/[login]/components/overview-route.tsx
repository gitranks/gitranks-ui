import { cacheLife, cacheTag } from 'next/cache';

import { OverviewPage } from './overview-page';
import { readBadgeFacts } from '@/badge/v3/card-facts';
import { loadBadgeUserCard } from '@/badge/v3/load-user';
import { fetchProfileOverviewExtras } from '@/graphql/helpers/fetch-profile-overview-extras';
import { fetchProfilePageOverview } from '@/graphql/helpers/fetch-profile-page-overview';
import { profileCacheTag } from '@/lib/profile/profile-refresh';
import { loadShareCard } from '@/lib/profile-share/share-card.data';

/** A profile's overview, worldwide or in its country, as each of its routes draws it, under their `use cache`. */
export async function overviewRoute(login: string, scope: 'global' | 'country') {
  cacheTag(profileCacheTag(login));

  // Read as the page's metadata reads it, so both share one cached read.
  const [user, { card, failed }] = await Promise.all([
    scope === 'country' ? fetchProfilePageOverview(login, scope) : fetchProfilePageOverview(login),
    loadShareCard(login),
  ]);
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
      isGlobalContext={scope === 'global'}
      now={new Date()}
    />
  );
}
