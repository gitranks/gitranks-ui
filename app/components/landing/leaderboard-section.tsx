import Link from 'next/link';
import type { FC } from 'react';

import { LandingSection } from './landing-ui';
import { type Leaderboard, LeaderboardTabs } from './leaderboard-tabs';
import { LEADERBOARD_ROWS } from '@/lib/home/landing-data';

export const LeaderboardSection: FC<{ boards: Leaderboard[] }> = ({ boards }) => (
  <LandingSection
    id="leaderboard"
    eyebrow="Rankings"
    title="Developer leaderboard"
    intro={`The top ${LEADERBOARD_ROWS} developers worldwide in each ranking, with their change since last month.`}
    action={
      <Link href="/methodology" prefetch={false} className="text-link underline">
        How rankings work
      </Link>
    }
  >
    <LeaderboardTabs boards={boards} />
  </LandingSection>
);
