import { beforeEach, describe, expect, it, vi } from 'vitest';

import SharedProfilePage, { generateMetadata } from './page';
import { fetchProfilePageOverview } from '@/graphql/helpers/fetch-profile-page-overview';
import { globalFacts } from '@/lib/profile-share/__fixtures__/share-card';
import { shareCardOf } from '@/lib/profile-share/share-card';
import { loadShareCard } from '@/lib/profile-share/share-card.data';

const { overviewRoute } = vi.hoisted(() => ({ overviewRoute: vi.fn(async () => 'the overview') }));
vi.mock('server-only', () => ({}));
vi.mock('@/graphql/helpers/fetch-profile-page-overview', () => ({ fetchProfilePageOverview: vi.fn() }));
vi.mock('@/lib/profile-share/share-card.data', () => ({ loadShareCard: vi.fn() }));
vi.mock('../../../components/overview-route', () => ({ overviewRoute }));

const propsOf = (lead: string, theme: string) =>
  ({
    params: Promise.resolve({ login: 'minh-nguyen', lead, theme }),
  }) as PageProps<'/profile/[login]/shared/[lead]/[theme]'>;

describe('a profile opened by a link that chose its picture', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(fetchProfilePageOverview).mockResolvedValue({ login: 'minh-nguyen' } as never);
    vi.mocked(loadShareCard).mockImplementation(async (_login, choice) => ({
      card: shareCardOf(globalFacts, choice),
      failed: false,
    }));
  });

  it('previews the chosen picture, at the link’s own address', async () => {
    const { openGraph, alternates, robots } = await generateMetadata(propsOf('country-s', 'dark'));
    expect(openGraph?.url).toBe('/profile/minh-nguyen?card=country-s&theme=dark');
    expect(alternates?.canonical).toBe('/profile/minh-nguyen?card=country-s&theme=dark');
    expect(robots).toMatchObject({ index: false });
  });

  it('previews the automatic picture for a lead the profile does not have', async () => {
    const { openGraph } = await generateMetadata(propsOf('lang%3AGo', 'light'));
    expect(loadShareCard).toHaveBeenCalledWith('minh-nguyen', { lead: 'lang:Go', theme: 'light' });
    expect(openGraph?.url).toBe('/profile/minh-nguyen');
    expect(openGraph?.images).toMatchObject([{ alt: 'minh-nguyen on GitRanks: #850 in the world by stars' }]);
  });

  it('draws the overview for a lead the profile has', async () => {
    expect(await SharedProfilePage(propsOf('country-s', 'dark'))).toBe('the overview');
  });

  it.each([
    ['a lead the profile does not have', 'lang%3AGo', 'light', '/profile/minh-nguyen'],
    ['the automatic lead by name', 'global-s', 'dark', '/profile/minh-nguyen?theme=dark'],
  ])('sends %s to the link the profile does have', async (_, lead, theme, link) => {
    await expect(SharedProfilePage(propsOf(lead, theme))).rejects.toMatchObject({
      digest: expect.stringContaining(`;${link};`),
    });
    expect(overviewRoute).not.toHaveBeenCalled();
  });

  it('sends any lead of a profile with no picture to its own link', async () => {
    vi.mocked(loadShareCard).mockResolvedValue({ card: null, failed: true });
    await expect(SharedProfilePage(propsOf('lang%3AGo', 'dark'))).rejects.toMatchObject({
      digest: expect.stringContaining(';/profile/minh-nguyen?theme=dark;'),
    });
    expect(overviewRoute).not.toHaveBeenCalled();
  });

  it('has no tags of its own without a profile, and is the overview itself', async () => {
    vi.mocked(fetchProfilePageOverview).mockResolvedValue(null);
    vi.mocked(loadShareCard).mockResolvedValue({ card: null, failed: false });
    expect(await generateMetadata(propsOf('tier', 'light'))).toEqual({});
    expect(await SharedProfilePage(propsOf('tier', 'light'))).toBe('the overview');
    expect(overviewRoute).toHaveBeenCalledWith('minh-nguyen', 'global');
  });
});
