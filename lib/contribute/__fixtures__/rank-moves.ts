import type { RankMoveItemFieldsFragment } from '@/lib/contribute/graphql/rank-moves.generated';

/** A merge that moved the person up. */
export const movedItem: RankMoveItemFieldsFragment = {
  nameWithOwner: 'acme/reports',
  prNumber: 418,
  mergedAt: '2026-12-26T09:30:00.000Z',
  result: 'MOVED',
  places: 16_340,
  place: 31_870,
  pagePath: '/contribute/pr/acme/reports/418',
};

/** The merge that gave the person their first place. */
export const firstItem: RankMoveItemFieldsFragment = {
  nameWithOwner: 'driftwood-js/driftwood',
  prNumber: 1419,
  mergedAt: '2026-10-26T14:45:00.000Z',
  result: 'FIRST',
  places: 0,
  place: 120_400,
  pagePath: '/contribute/pr/driftwood-js/driftwood/1419',
};
