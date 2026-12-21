import { cacheLife, cacheTag } from 'next/cache';

import { type ShareCard, type ShareCardChoice, type ShareCardFacts, shareCardOf } from './share-card';
import { toRanks, toTierLists } from '@/badge/v3/load-user';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import { profileCacheTag } from '@/lib/profile/profile-refresh';
import { ProfileShareCardDocument, type ProfileShareCardQuery } from '@/types/generated/operations';

/** What a profile's picture is drawn from: its facts (null without a profile), or that they could not be read. */
export type ShareCardRead = { facts: ShareCardFacts | null; failed: boolean };

/** The read's answer as the picture's rules take it. */
export function toShareCardFacts({ user }: ProfileShareCardQuery): ShareCardFacts | null {
  if (!user) return null;
  return {
    login: user.login,
    avatarUrl: user.avatarUrl ?? null,
    country: user.country ?? null,
    s: user.s ?? null,
    c: user.c ?? null,
    f: user.f ?? null,
    starsHeld: !!user.starsReview,
    rankGlobal: toRanks(user.rankGlobal),
    rankCountry: toRanks(user.rankCountry),
    tiersGlobal: toTierLists(user.tiersGlobal),
    tiersCountry: toTierLists(user.tiersCountry),
    languages: (user.sLangs ?? []).map((language) => ({
      name: language.name,
      rankGlobal: language.rankGlobal?.s ?? null,
      rankCountry: language.rankCountry?.s ?? null,
      usersGlobal: language.tiersGlobal?.sUsers ?? null,
      usersCountry: language.tiersCountry?.sUsers ?? null,
    })),
  };
}

/**
 * A profile's share facts, kept under the profile's tag as its pages' reads are, so a refresh shows on the next draw.
 * Never throws: a read that failed is kept a minute, so the picture and the page's preview come back soon.
 */
export async function loadShareCardFacts(login: string): Promise<ShareCardRead> {
  'use cache';
  cacheTag(profileCacheTag(login));
  try {
    return { facts: toShareCardFacts(await graphqlDirect(ProfileShareCardDocument, { login })), failed: false };
  } catch {
    cacheLife('minutes');
    return { facts: null, failed: true };
  }
}

/**
 * A profile's share picture for its pages' link previews: `card` is null without one, and when its facts could not be
 * read, so the preview shows the avatar until they can be. A page that sets its own lifetime keeps itself briefly when
 * `failed`, as the read does, so the picture comes back soon. `choice` is what the link asks for.
 */
export async function loadShareCard(
  login: string,
  choice?: ShareCardChoice,
): Promise<{ card: ShareCard | null; failed: boolean }> {
  const { facts, failed } = await loadShareCardFacts(login);
  return { card: facts ? shareCardOf(facts, choice) : null, failed };
}
