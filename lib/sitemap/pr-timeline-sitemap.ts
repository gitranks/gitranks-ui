import type { MetadataRoute } from 'next';

import { fixKeyOf } from '@/lib/learn/fix-page';
import { learnFixPath } from '@/lib/learn/learn-links';
import { sitemapEntry } from '@/lib/sitemap/sitemap-url';
import type { PublicPrTimelineFieldsFragment } from '@/lib/workspace/graphql/pr-timeline.generated';
import { prTimelinePath } from '@/lib/workspace/pr-timeline/pr-timeline-path';

/**
 * The shown pull request pages, each at its last change and at its canonical address. A merged Learn fix
 * (`learnFixes`, as `fixKeyOf` writes them) is listed at "Learn from it", the view search engines keep; every other
 * one, an open Learn fix included, at "How it was made", which is its own canonical (`isLearnCanonical`).
 */
export const prTimelineSitemapEntries = (
  items: readonly PublicPrTimelineFieldsFragment[],
  learnFixes: ReadonlySet<string> = new Set(),
): MetadataRoute.Sitemap =>
  items.map((item) =>
    sitemapEntry(learnFixes.has(fixKeyOf(item)) ? learnFixPath(item) : prTimelinePath(item), {
      lastModified: item.modifiedAt,
      changeFrequency: 'weekly',
      priority: 0.4,
    }),
  );
