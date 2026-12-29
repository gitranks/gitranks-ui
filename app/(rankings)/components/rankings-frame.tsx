import type { FC, ReactNode } from 'react';

import { Header } from '@/components/layout/header/header';
import { FollowPrompt } from '@/components/shared/follow-prompt/follow-prompt';
import { Page } from '@/components/shared/page';

/**
 * Every ranking's page: the site header, its Rankings entry marked, around the ranking's own title and rows. Each
 * route draws it. A `layout.tsx` of the group would draw it once, but the bundler then splits the header's code so that
 * every page of the site loads part of it twice.
 */
export const RankingsFrame: FC<{ children: ReactNode }> = ({ children }) => (
  <>
    <Header section="rankings" />
    <Page className="max-w-5xl gap-6">
      {children}
      <FollowPrompt placement="ranking_page" />
    </Page>
  </>
);
