import { beforeEach, describe, expect, it, vi } from 'vitest';

import { movedItem } from '@/lib/contribute/__fixtures__/rank-moves';

const { loadRankMoves } = vi.hoisted(() => ({ loadRankMoves: vi.fn() }));
vi.mock('@/lib/contribute/rank-moves.data', () => ({ loadRankMoves }));

const { GET } = await import('./route');

const get = async (login: string) => {
  const response = await GET(new Request(`https://gitranks.com/api/profile/${login}/rank-moves`), {
    params: Promise.resolve({ login }),
  });
  return { status: response.status, body: await response.json(), kept: response.headers.get('cache-control') };
};

beforeEach(() => loadRankMoves.mockReset());

describe("the route for a profile's merges that moved its place", () => {
  it('answers the same for everyone, kept a minute, an empty list too', async () => {
    loadRankMoves.mockResolvedValueOnce([movedItem]);
    expect(await get('octocat')).toEqual({ status: 200, body: { moves: [movedItem] }, kept: 'public, max-age=60' });
    expect(loadRankMoves).toHaveBeenCalledWith('octocat');
    loadRankMoves.mockResolvedValueOnce([]);
    expect(await get('octocat')).toEqual({ status: 200, body: { moves: [] }, kept: 'public, max-age=60' });
  });

  it('answers null for a list that was not read, never kept', async () => {
    loadRankMoves.mockResolvedValueOnce(null);
    expect(await get('octocat')).toEqual({ status: 200, body: { moves: null }, kept: 'no-store' });
  });

  it('asks nothing for what is not a login', async () => {
    expect((await get('a.b')).body).toEqual({ moves: [] });
    expect(loadRankMoves).not.toHaveBeenCalled();
  });
});
