import { cacheLife, cacheTag } from 'next/cache';

import { FindingsListDocument, type FindingsListItemFieldsFragment } from './graphql/findings.generated';
import { FINDINGS_TAG, findingsAddressOf } from './paths';
import { FINDINGS_READ_TIMEOUT_MS } from './read-timeout';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';

export type FindingsListItem = FindingsListItemFieldsFragment;

/** The most pages the API gives at once, which is how many the index shows. */
const READ_LIMIT = 100;
/** The most pages the sitemap lists: years of them. */
const SITEMAP_READS = 50;

async function readList(before?: string): Promise<FindingsListItem[]> {
  const { contentPages } = await graphqlDirect(
    FindingsListDocument,
    { limit: READ_LIMIT, before },
    { source: 'ssr', signal: AbortSignal.timeout(FINDINGS_READ_TIMEOUT_MS) },
  );
  return contentPages;
}

/** An item whose address is no page's own is left out: nothing of ours links to an ending or a draft. */
const isListed = ({ path }: FindingsListItem): boolean => findingsAddressOf(path)?.path === path;

/**
 * The newest listed pages, the newest first. Kept for five minutes, and never served after an hour. A failed read
 * throws, so it is never kept as "none".
 */
export async function findingsList(): Promise<FindingsListItem[]> {
  'use cache';
  cacheLife('fiveMinutes');
  cacheTag(FINDINGS_TAG);
  return (await readList()).filter(isListed);
}

/** Every listed page, for the sitemap; kept as the list is. */
export async function findingsWholeList(): Promise<FindingsListItem[]> {
  'use cache';
  cacheLife('fiveMinutes');
  cacheTag(FINDINGS_TAG);
  const all: FindingsListItem[] = [];
  for (let read = 0; read < SITEMAP_READS; read += 1) {
    const items = await readList(all.at(-1)?.publicAt);
    all.push(...items);
    if (items.length < READ_LIMIT) return all.filter(isListed);
  }
  console.warn(`Findings: the sitemap lists the newest ${all.length} pages alone`);
  return all.filter(isListed);
}
