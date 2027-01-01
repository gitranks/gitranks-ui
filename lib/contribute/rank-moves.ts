import type { Route } from 'next';

import type { RankMoveItemFieldsFragment } from './graphql/rank-moves.generated';
import { pluralToLocaleOrS } from '@/lib/text/words';
import { dayMonthOf } from '@/lib/workspace/pr-timeline/pr-timeline-made';
import { prTimelinePath } from '@/lib/workspace/pr-timeline/pr-timeline-path';

/** `GET /api/profile/<login>/rank-moves`: the person's last merges that moved their place; null when not read. */
export type RankMovesAnswer = { moves: RankMoveItemFieldsFragment[] | null };

export const rankMovesApiPath = (login: string) => `/api/profile/${encodeURIComponent(login)}/rank-moves`;

/** A row of the profile's "Merged with GitRanks Contribute": the pull request, its page here, and what its merge did. */
export type RankMoveRow = {
  repo: string;
  number: number;
  href: Route;
  mergedAt: string;
  merged: string;
  move: string;
};

/** "up 16,340 places", or "now at place 120,400" for a first place; null for what a row cannot say. */
function moveWordsOf({ result, places, place }: RankMoveItemFieldsFragment): string | null {
  if (result === 'MOVED' && places > 0) return `up ${pluralToLocaleOrS(places, 'place')}`;
  if (result === 'FIRST' && place > 0) return `now at place ${place.toLocaleString('en-US')}`;
  return null;
}

/** "merged 26 Dec", with the year when it is not the year of `now`, both in UTC. */
function mergedWordsOf(iso: string, now: Date): string {
  const year = new Date(iso).getUTCFullYear();
  return `merged ${dayMonthOf(iso)}${year === now.getUTCFullYear() ? '' : ` ${year}`}`;
}

/** The rows in the answer's order (newest first), as read at `now`. */
export const rankMoveRowsOf = (moves: readonly RankMoveItemFieldsFragment[], now: Date): RankMoveRow[] =>
  moves.flatMap((item) => {
    const move = moveWordsOf(item);
    if (!move) return [];
    return [
      {
        repo: item.nameWithOwner,
        number: item.prNumber,
        href: prTimelinePath({ nameWithOwner: item.nameWithOwner, number: item.prNumber }),
        mergedAt: item.mergedAt,
        merged: mergedWordsOf(item.mergedAt, now),
        move,
      },
    ];
  });
