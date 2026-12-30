import { connection } from 'next/server';

import { findingsWholeList } from '@/lib/findings/list.data';
import { findingsListsOn } from '@/lib/findings/switch';
import { findingsTextMissing, findingsTextResponse } from '@/lib/findings/text-response';
import { findingsSitemapEntries } from '@/lib/sitemap/findings-sitemap';
import { sitemapXmlOf } from '@/lib/sitemap/sitemap-xml';

/** The findings' pages for search engines. A 404 while the lists are off; asked per request, as the feed is. */
export async function GET(): Promise<Response> {
  await connection();
  if (!findingsListsOn()) return findingsTextMissing();
  return findingsTextResponse({
    make: async () => sitemapXmlOf(findingsSitemapEntries(await findingsWholeList())),
    type: 'application/xml',
    isIndexed: true,
  });
}
