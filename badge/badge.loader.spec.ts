import { beforeEach, describe, expect, it, vi } from 'vitest';

import { InvalidScoreError, RanksAreNotAvailableError } from './badge.errors';
import { badgeDataLoader } from './badge.loader';
import { getCanonicalBadgeParams } from './canonical-badge';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';

vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect: vi.fn() }));

const profile = (rankGlobal: Record<string, number> | null, f = 12) => ({
  user: { githubId: 'U_1', country: null, snapshots: null, s: 0, c: 0, f, rankGlobal },
});

const load = () => badgeDataLoader('newcomer', getCanonicalBadgeParams('followers-rank'));

describe('badgeDataLoader', () => {
  beforeEach(() => {
    vi.mocked(graphqlDirect).mockReset();
  });

  it('uses the provisional rank of a profile that has no rank yet', async () => {
    vi.mocked(graphqlDirect).mockResolvedValueOnce(profile({ fProvisional: 4321 }));

    await expect(load()).resolves.toMatchObject({ position: 4321 });
  });

  it("prefers the provisional rank over the last run's, as the rank card does", async () => {
    vi.mocked(graphqlDirect).mockResolvedValueOnce(profile({ f: 4000, fM: 4100, fProvisional: 3900 }));

    await expect(load()).resolves.toMatchObject({ position: 3900, positionM: 4100 });
  });

  it.each([0, -1])("uses the last run's rank when the provisional one is %i", async (fProvisional) => {
    vi.mocked(graphqlDirect).mockResolvedValueOnce(profile({ f: 4000, fProvisional }));

    await expect(load()).resolves.toMatchObject({ position: 4000 });
  });

  it('has no badge without any rank', async () => {
    vi.mocked(graphqlDirect).mockResolvedValueOnce(profile(null));

    await expect(load()).rejects.toBeInstanceOf(RanksAreNotAvailableError);
  });

  it('has no badge below the entry score', async () => {
    vi.mocked(graphqlDirect).mockResolvedValueOnce(profile({ f: 9000 }, 4));

    await expect(load()).rejects.toBeInstanceOf(InvalidScoreError);
  });

  it("reads last month's score from the latest snapshot", async () => {
    const answer = profile({ f: 4000 });
    answer.user.snapshots = { '2026-10-01': { f: 10 }, '2026-11-01': { f: 11 } } as never;
    vi.mocked(graphqlDirect).mockResolvedValueOnce(answer);

    await expect(load()).resolves.toMatchObject({ scoreM: 11 });
  });

  // Malformed JSON, read as it always was (kept as it is, fixed later in its own change).
  it('passes a malformed snapshot score on as it is', async () => {
    const answer = profile({ f: 4000 });
    answer.user.snapshots = { '2026-11-01': { f: '11' } } as never;
    vi.mocked(graphqlDirect).mockResolvedValueOnce(answer);

    await expect(load()).resolves.toMatchObject({ scoreM: '11' });
  });
});
