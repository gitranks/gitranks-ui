import type { RankMoveItemFieldsFragment } from './graphql/rank-moves.generated';
import { pluralToLocaleOrS } from '@/lib/text/words';
import { dayMonthOf } from '@/lib/workspace/pr-timeline/pr-timeline-made';

/** `GET /api/profile/<login>/rank-moves`: the person's last merges that moved their place; null when not read. */
export type RankMovesAnswer = { moves: RankMoveItemFieldsFragment[] | null };

export const rankMovesApiPath = (login: string) => `/api/profile/${encodeURIComponent(login)}/rank-moves`;

/** A row of the profile's "Merged with GitRanks Contribute": the pull request, its page here, and what its merge did. */
export type RankMoveRow = {
  repo: string;
  number: number;
  href: string;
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

/** The rows in the answer's order (newest first). */
export const rankMoveRowsOf = (moves: readonly RankMoveItemFieldsFragment[]): RankMoveRow[] =>
  moves.flatMap((item) => {
    const move = moveWordsOf(item);
    if (!move) return [];
    return [
      {
        repo: item.nameWithOwner,
        number: item.prNumber,
        href: item.pagePath,
        mergedAt: item.mergedAt,
        merged: `merged ${dayMonthOf(item.mergedAt)}`,
        move,
      },
    ];
  });
