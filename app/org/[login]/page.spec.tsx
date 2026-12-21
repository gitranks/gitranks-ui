import { cacheLife } from 'next/cache';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { nebulaOrg } from './__fixtures__/org';
import OrgPage from './page';
import { loadBadgeOrgCard } from '@/badge/v3/load-org';
import { fetchOrg } from '@/graphql/helpers/fetch-org';
import { entityCards } from '@/lib/learn/__fixtures__/entity-card';
import { loadLearnEntityCard } from '@/lib/learn/entity-card.data';

vi.mock('next/cache', () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));
vi.mock('next/navigation', () => ({ notFound: vi.fn() }));
vi.mock('@/graphql/helpers/fetch-org', () => ({ fetchOrg: vi.fn() }));
vi.mock('@/badge/v3/load-org', () => ({ loadBadgeOrgCard: vi.fn() }));
vi.mock('@/lib/learn/entity-card.data', () => ({ loadLearnEntityCard: vi.fn() }));

const ORG = nebulaOrg;

const render = () => OrgPage({ params: Promise.resolve({ login: 'nebula' }) } as PageProps<'/org/[login]'>);

describe('organization page', () => {
  beforeEach(() => {
    vi.mocked(cacheLife).mockReset();
    vi.mocked(fetchOrg).mockResolvedValue(ORG);
    vi.mocked(loadLearnEntityCard).mockReset().mockResolvedValue({ card: null, ok: true });
  });

  it('is kept for hours when the badge data reads', async () => {
    vi.mocked(loadBadgeOrgCard).mockResolvedValue(null);
    await render();

    expect(vi.mocked(cacheLife).mock.calls).toEqual([['hours']]);
  });

  it('is kept for minutes when the badge data fails to read, and still renders', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(loadBadgeOrgCard).mockRejectedValue(new Error('down'));

    expect(await render()).toBeTruthy();
    expect(vi.mocked(cacheLife).mock.calls).toEqual([['minutes']]);
    error.mockRestore();
  });

  it('starts the badge read with the page read, not after it', async () => {
    let orgRead: (value: Awaited<ReturnType<typeof fetchOrg>>) => void = () => {};
    vi.mocked(fetchOrg).mockReturnValue(new Promise((resolve) => (orgRead = resolve)));
    vi.mocked(loadBadgeOrgCard).mockReset().mockResolvedValue(null);

    const page = render();
    await Promise.resolve();
    await Promise.resolve();
    expect(loadBadgeOrgCard).toHaveBeenCalledWith('nebula');
    expect(loadLearnEntityCard).toHaveBeenCalledWith({ org: 'nebula' });
    orgRead(ORG);
    await page;
  });

  it('hands the Learn card to the screen, and is kept for hours', async () => {
    vi.mocked(loadBadgeOrgCard).mockResolvedValue(null);
    vi.mocked(loadLearnEntityCard).mockResolvedValue({ card: entityCards.orgEverything, ok: true });
    const page = await render();

    expect(page.props.learnCard).toEqual(entityCards.orgEverything);
    expect(vi.mocked(cacheLife).mock.calls).toEqual([['hours']]);
  });

  it('keeps its normal life, without the Learn card, when the card could not be read in time', async () => {
    vi.mocked(loadBadgeOrgCard).mockResolvedValue(null);
    vi.mocked(loadLearnEntityCard).mockResolvedValue({ card: null, ok: false });
    const page = await render();

    expect(page.props.learnCard).toBeNull();
    expect(vi.mocked(cacheLife).mock.calls).toEqual([['hours']]);
  });
});
