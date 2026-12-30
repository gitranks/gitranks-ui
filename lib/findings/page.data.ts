import { cacheLife, cacheTag } from 'next/cache';

import { FindingsDraftDocument, FindingsPageDocument } from './graphql/findings.generated';
import { type FindingsAddress, findingsTag } from './paths';
import { FINDINGS_READ_TIMEOUT_MS } from './read-timeout';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';

/**
 * A public page's stored texts and pictures. Kept for five minutes, and never served after an hour
 * (`lib/cache/page-cache-handler.cjs`). The proxy has just been told that the page is public, so an answer of none,
 * like a failed read, throws: nobody keeps an error, while a 404 at a public page's address would be kept for an hour.
 */
export async function findingsPageAt({ key, path }: Pick<FindingsAddress, 'key' | 'path'>) {
  'use cache';
  cacheLife('fiveMinutes');
  cacheTag(findingsTag(key));
  const { contentPage } = await graphqlDirect(
    FindingsPageDocument,
    { path },
    { source: 'ssr', signal: AbortSignal.timeout(FINDINGS_READ_TIMEOUT_MS) },
  );
  if (!contentPage) throw new Error("a finding's page was public a moment ago and is not there");
  return contentPage;
}

/** A draft by its key, kept nowhere. */
export const findingsDraftPageOf = async (key: string) => {
  const signal = AbortSignal.timeout(FINDINGS_READ_TIMEOUT_MS);
  return (await graphqlDirect(FindingsDraftDocument, { key }, { source: 'ssr', signal })).contentPageDraft ?? null;
};
