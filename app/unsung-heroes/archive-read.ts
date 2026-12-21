import 'server-only';

import { cacheLife, cacheTag } from 'next/cache';

import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import { ARCHIVE_UNAVAILABLE, type Archive, archiveOf } from '@/lib/unsung-hero/archive';
import { UnsungHeroesDocument } from '@/lib/unsung-hero/graphql/archive.generated';
import { UNSUNG_HERO_CACHE_TAG } from '@/lib/unsung-hero/unsung-hero';

/**
 * The archive, one read shared by every visitor and kept on the server under the tag `unsung-hero`. Asked as the site.
 * Kept an hour at most: every change of a hero (a new week, an end, an opt-out, the hourly star count) expires the tag,
 * so the page follows at once. While it cannot be read (or the API answers nothing) it is `unavailable`, kept for
 * minutes only.
 */
export async function fetchUnsungHeroes(): Promise<Archive | typeof ARCHIVE_UNAVAILABLE> {
  'use cache';
  cacheTag(UNSUNG_HERO_CACHE_TAG);

  try {
    const { unsungHeroes } = (await graphqlDirect(UnsungHeroesDocument)) ?? {};
    if (unsungHeroes) {
      const archive = archiveOf(unsungHeroes);
      cacheLife('hourly');
      return archive;
    }
  } catch {
    // Unavailable below.
  }
  cacheLife('minutes');
  return ARCHIVE_UNAVAILABLE;
}
