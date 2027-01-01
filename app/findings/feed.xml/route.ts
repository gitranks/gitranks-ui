import { connection } from 'next/server';

import { findingsList } from '@/lib/findings/list.data';
import { FINDINGS_INDEX_PATH } from '@/lib/findings/paths';
import { findingsListsOn } from '@/lib/findings/switch';
import { findingsTextMissing, findingsTextResponse } from '@/lib/findings/text-response';
import { findingsFeedOf } from '@/lib/findings/texts';

/** The findings' feed, from the list the site holds. Asked per request: no build fixes what it says. */
export async function GET(): Promise<Response> {
  await connection();
  if (!findingsListsOn()) return findingsTextMissing();
  return findingsTextResponse({
    make: async () => findingsFeedOf(await findingsList()),
    type: 'application/rss+xml',
    canonical: FINDINGS_INDEX_PATH,
  });
}
