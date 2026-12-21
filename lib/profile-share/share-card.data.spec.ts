import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ProfileShareCardDocument } from '@/types/generated/operations';

const { graphqlDirect, cacheLife, cacheTag } = vi.hoisted(() => ({
  graphqlDirect: vi.fn(),
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
}));
vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ cacheLife, cacheTag }));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect }));

const data = await import('./share-card.data');

const user = { login: 'OctoCat', s: 12, f: 6, sLangs: [] };

beforeEach(() => {
  graphqlDirect.mockReset();
  cacheLife.mockReset();
  cacheTag.mockReset();
});

describe("a profile's share read", () => {
  it('reads by the login, tagged by it in lower case, with no lifetime of its own', async () => {
    graphqlDirect.mockResolvedValueOnce({ user });
    const read = await data.loadShareCardFacts('OctoCat');
    expect(read).toMatchObject({ failed: false, facts: { login: 'OctoCat', s: 12, f: 6 } });
    expect(graphqlDirect).toHaveBeenCalledWith(ProfileShareCardDocument, { login: 'OctoCat' });
    expect(cacheTag).toHaveBeenCalledExactlyOnceWith('profile:octocat');
    expect(cacheLife).not.toHaveBeenCalled();
  });

  it('says there is no profile as null facts, not as a failure', async () => {
    graphqlDirect.mockResolvedValue({ user: null });
    await expect(data.loadShareCardFacts('octocat')).resolves.toEqual({ facts: null, failed: false });
    await expect(data.loadShareCard('octocat')).resolves.toEqual({ card: null, failed: false });
  });

  it('catches a failed read inside, keeps it for minutes, and says it failed', async () => {
    graphqlDirect.mockRejectedValueOnce(new Error('down'));
    await expect(data.loadShareCardFacts('octocat')).resolves.toEqual({ facts: null, failed: true });
    expect(cacheLife).toHaveBeenCalledExactlyOnceWith('minutes');
    expect(cacheTag).toHaveBeenCalledExactlyOnceWith('profile:octocat');
  });

  it('draws the picture a link asks for', async () => {
    graphqlDirect.mockResolvedValueOnce({ user });
    expect((await data.loadShareCard('OctoCat', { lead: null, theme: 'dark' })).card?.theme).toBe('dark');
  });

  it('answers a picture for a profile, and none for a failed read', async () => {
    graphqlDirect.mockResolvedValueOnce({ user });
    const { card, failed } = await data.loadShareCard('OctoCat');
    expect(failed).toBe(false);
    expect(card?.lead.variant).toBe('numbers');
    graphqlDirect.mockRejectedValueOnce(new Error('down'));
    await expect(data.loadShareCard('octocat')).resolves.toEqual({ card: null, failed: true });
  });
});
