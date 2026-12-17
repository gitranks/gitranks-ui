import { prerender } from 'react-dom/static';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { LayoutLeftColumn } from './layout-left-column';
import type { PageProfileOverviewQuery } from '@/types/generated/graphql';

vi.mock('./fetch-user-button', () => ({ FetchUserButtonForProfilePage: () => null }));
vi.mock('@/components/profile-share/share-profile', () => ({ ShareProfile: () => null }));
vi.mock('server-only', () => ({}));

type User = NonNullable<PageProfileOverviewQuery['user']>;

const user = (dates: Partial<Pick<User, 'githubCreatedAt' | 'githubFetchedAt'>>) =>
  ({
    login: 'contributor',
    githubCreatedAt: '2016-12-17T00:00:00Z',
    githubFetchedAt: '2026-12-16T00:00:00Z',
    ...dates,
  }) as User;

async function text(props: User): Promise<string> {
  const { prelude } = await prerender(<LayoutLeftColumn user={props}>{null}</LayoutLeftColumn>);
  return (await new Response(prelude).text()).replace(/<[^>]+>/g, '|');
}

describe('LayoutLeftColumn (profile) dates', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-17T12:00:00Z') });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the profile age and the last update', async () => {
    const html = await text(user({}));

    expect(html).toContain('Profile age: about 10 years');
    expect(html).toContain('Updated 1 day ago');
  });

  // A bug kept as it is: the API sends null for an unknown date, which reads as the epoch.
  it('shows a null date as the epoch, as it does today', async () => {
    const html = await text(user({ githubCreatedAt: null, githubFetchedAt: null }));

    expect(html).toContain('Profile age: almost 57 years');
    expect(html).toContain('Updated almost 57 years ago');
  });
});
