import Link from 'next/link';
import type { FC } from 'react';

import { Container } from './container';
import type { Insight } from './insights-section';
import InsightText from '@/components/insight/insight-text';

/** The newest insight as one line above the hero. */
export const InsightTicker: FC<{ insight?: Insight }> = ({ insight }) => {
  if (!insight) {
    return null;
  }

  return (
    <div className="border-y bg-muted/40">
      <Container className="flex items-center gap-3 py-2 text-sm text-muted-foreground">
        <span className="shrink-0 rounded-sm bg-brand-soft px-1.5 text-[11px] font-semibold tracking-wide text-brand-soft-foreground uppercase">
          New
        </span>
        <span className="min-w-0 truncate [&_a]:font-medium [&_a]:no-underline">
          <InsightText insight={insight} />
        </span>
        <Link
          href={`/insights/${insight.id}`}
          prefetch={false}
          className="inline-flex shrink-0 items-center text-link underline max-sm:min-h-11"
        >
          Details
        </Link>
      </Container>
    </div>
  );
};
