import { print } from 'graphql';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
const m = vi.hoisted(() => ({ graphqlDirect: vi.fn(), cacheTag: vi.fn(), cacheLife: vi.fn() }));
vi.mock('next/cache', () => ({ cacheTag: m.cacheTag, cacheLife: m.cacheLife }));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect: m.graphqlDirect }));

const { loadRankMoves } = await import('./rank-moves.data');
const { movedItem } = await import('@/lib/contribute/__fixtures__/rank-moves');

const answer = (contributeRankMoves: unknown) => ({ user: { contributeRankMoves } });

beforeEach(() => {
  for (const mock of Object.values(m)) mock.mockReset();
});

describe('loadRankMoves', () => {
  it("reads the list in an operation of its own, under the profile's tag, kept as the pull request's page is", async () => {
    m.graphqlDirect.mockResolvedValue(answer([movedItem]));
    expect(await loadRankMoves('OctoCat')).toEqual([movedItem]);
    const [document, variables] = m.graphqlDirect.mock.calls[0];
    expect(print(document)).toContain('query ContributeRankMoves');
    expect(variables).toEqual({ login: 'OctoCat' });
    expect(m.cacheTag).toHaveBeenCalledWith('profile:octocat');
    expect(m.cacheLife.mock.calls).toEqual([['twoMinutes']]);
  });

  it('keeps an empty list as an answer, for a person with no merges and for nobody', async () => {
    m.graphqlDirect.mockResolvedValueOnce(answer([]));
    expect(await loadRankMoves('octocat')).toEqual([]);
    m.graphqlDirect.mockResolvedValueOnce({ user: null });
    expect(await loadRankMoves('octocat')).toEqual([]);
    expect(m.cacheLife.mock.calls).toEqual([['twoMinutes'], ['twoMinutes']]);
  });

  it('answers null, asked again after a minute, for a list that was not read, and never throws', async () => {
    m.graphqlDirect.mockResolvedValueOnce(answer(null));
    expect(await loadRankMoves('octocat')).toBeNull();
    m.graphqlDirect.mockRejectedValueOnce(new Error('Cannot query field "contributeRankMoves" on type "User"'));
    expect(await loadRankMoves('octocat')).toBeNull();
    expect(m.cacheLife.mock.calls).toEqual([['oneMinute'], ['oneMinute']]);
  });
});
