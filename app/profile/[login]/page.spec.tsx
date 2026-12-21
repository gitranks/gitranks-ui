import { cacheLife } from 'next/cache';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import ProfileOverviewPage from './page';
import { readBadgeFacts } from '@/badge/v3/card-facts';
import { fetchProfileOverviewExtras } from '@/graphql/helpers/fetch-profile-overview-extras';
import { fetchProfilePageOverview } from '@/graphql/helpers/fetch-profile-page-overview';
import { loadShareCard } from '@/lib/profile-share/share-card.data';

vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));
vi.mock('@/graphql/helpers/fetch-profile-page-overview', () => ({ fetchProfilePageOverview: vi.fn() }));
vi.mock('@/graphql/helpers/fetch-profile-overview-extras', () => ({ fetchProfileOverviewExtras: vi.fn() }));
vi.mock('@/badge/v3/load-user', () => ({ loadBadgeUserCard: vi.fn() }));
vi.mock('@/badge/v3/card-facts', () => ({ readBadgeFacts: vi.fn() }));
vi.mock('@/lib/profile-share/share-card.data', () => ({ loadShareCard: vi.fn() }));
vi.mock('./components/overview-page', () => ({ OverviewPage: () => null }));
vi.mock('./seo', () => ({ buildProfileTabSEO: vi.fn() }));

const render = () =>
  ProfileOverviewPage({ params: Promise.resolve({ login: 'octocat' }) } as PageProps<'/profile/[login]'>);

describe("a profile's overview", () => {
  beforeEach(() => {
    vi.mocked(cacheLife).mockReset();
    vi.mocked(fetchProfilePageOverview).mockResolvedValue(null);
    vi.mocked(fetchProfileOverviewExtras).mockResolvedValue({ complete: true } as never);
    vi.mocked(readBadgeFacts).mockResolvedValue({ facts: null, ok: true, brief: false });
  });

  it('is kept for hours when every part reads', async () => {
    vi.mocked(loadShareCard).mockResolvedValue({ card: null, failed: false });
    await render();
    expect(vi.mocked(cacheLife).mock.calls).toEqual([['hours']]);
  });

  it('is kept for minutes when the share picture fails to read', async () => {
    vi.mocked(loadShareCard).mockResolvedValue({ card: null, failed: true });
    expect(await render()).toBeTruthy();
    expect(vi.mocked(cacheLife).mock.calls).toEqual([['minutes']]);
  });
});
