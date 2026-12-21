import Link from 'next/link';
import type { FC } from 'react';

import { LandingSection } from './landing-ui';
import { InsightPostCard } from '@/components/insight/insight-post-card';
import { SITE_SOCIAL_LINKS } from '@/lib/seo/site';
import type { InsightsQuery } from '@/types/generated/operations';

export type Insight = InsightsQuery['insights'][number];

export const InsightsSection: FC<{ insights: Insight[] }> = ({ insights }) => {
  if (!insights.length) {
    return null;
  }

  return (
    <LandingSection
      id="insights"
      eyebrow="Insights"
      title="Fresh from the data"
      intro="Short posts about records, climbers and hidden gems, written from the rankings and shared on X, Bluesky and Mastodon."
      action={
        <span className="flex flex-wrap gap-x-4 gap-y-1">
          <Link href="/insights" prefetch={false} className="text-link underline">
            All insights
          </Link>
          <a href={SITE_SOCIAL_LINKS.x} target="_blank" rel="noopener noreferrer" className="text-link underline">
            Follow on X
          </a>
        </span>
      }
    >
      {/* A row of cards; phones swipe through them with CSS scroll snap, no carousel script. */}
      <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-3">
        {insights.slice(0, 3).map((insight, index) => (
          <div
            key={insight.id}
            className={`w-[85%] shrink-0 snap-start md:w-auto [&>div]:h-full ${index === 2 ? 'md:hidden lg:block' : ''}`}
          >
            <InsightPostCard insight={insight} />
          </div>
        ))}
      </div>
    </LandingSection>
  );
};
