import { cacheLife } from 'next/cache';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import ProfileRanks from './page';
import { fetchProfilePageRanks } from '@/graphql/helpers/fetch-profile-page-ranks';
import { loadShareCard } from '@/lib/profile-share/share-card.data';

vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));
vi.mock('@/graphql/helpers/fetch-profile-page-ranks', () => ({ fetchProfilePageRanks: vi.fn() }));
vi.mock('@/lib/profile-share/share-card.data', () => ({ loadShareCard: vi.fn() }));

const render = () =>
  ProfileRanks({ params: Promise.resolve({ login: 'octocat' }) } as PageProps<'/profile/[login]/ranks'>);

describe('a profile tab that sets its own lifetime', () => {
  beforeEach(() => {
    vi.mocked(cacheLife).mockReset();
    vi.mocked(fetchProfilePageRanks).mockResolvedValue(null);
  });

  it('is kept for hours when the share picture reads', async () => {
    vi.mocked(loadShareCard).mockResolvedValue({ card: null, failed: false });
    await render();
    expect(vi.mocked(cacheLife).mock.calls).toEqual([['hours']]);
  });

  it('is kept for minutes when the share picture fails to read, so the picture comes back soon', async () => {
    vi.mocked(loadShareCard).mockResolvedValue({ card: null, failed: true });
    expect(await render()).toBeTruthy();
    expect(vi.mocked(cacheLife).mock.calls).toEqual([['minutes']]);
  });
});
