import type { MetadataRoute } from 'next';

import type { FindingsListItem } from '@/lib/findings/list.data';
import { FINDINGS_INDEX_PATH } from '@/lib/findings/paths';
import { sitemapEntry } from '@/lib/sitemap/sitemap-url';

/** The index and every listed page, each with the time it last changed; nothing is said of how often one does. */
export function findingsSitemapEntries(items: readonly FindingsListItem[]): MetadataRoute.Sitemap {
  const newest = items
    .map(({ updatedAt }) => updatedAt)
    .sort()
    .at(-1);
  const entry = (path: string, lastModified: string | undefined, priority: number) =>
    sitemapEntry(path, { changeFrequency: undefined, priority, ...(lastModified ? { lastModified } : {}) });
  return [entry(FINDINGS_INDEX_PATH, newest, 0.6), ...items.map(({ path, updatedAt }) => entry(path, updatedAt, 0.6))];
}
