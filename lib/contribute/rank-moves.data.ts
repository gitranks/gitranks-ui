import 'server-only';

import { cacheLife, cacheTag } from 'next/cache';

import { ContributeRankMovesDocument, type RankMoveItemFieldsFragment } from './graphql/rank-moves.generated';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import { profileCacheTag } from '@/lib/profile/profile-refresh';

/**
 * A person's last merges with GitRanks Contribute that moved their place, the same for everyone: an empty list when
 * there is none, null when they could not be read. A read of its own, apart from the profile's: a pull request's page
 * can be hidden without expiring the profile, so the list is kept as long as that page is (two minutes fresh, five at
 * most), under the profile's tag. A list that was not read is asked for again after a minute. Never throws.
 */
export async function loadRankMoves(login: string): Promise<RankMoveItemFieldsFragment[] | null> {
  'use cache';
  cacheTag(profileCacheTag(login));
  const moves = await graphqlDirect(ContributeRankMovesDocument, { login }, { source: 'client' }).then(
    // No such person has no merges; a person whose list is null has one that was not read.
    ({ user }) => (user ? (user.contributeRankMoves ?? null) : []),
    () => null,
  );
  if (moves) cacheLife('twoMinutes');
  else cacheLife('oneMinute');
  return moves;
}
