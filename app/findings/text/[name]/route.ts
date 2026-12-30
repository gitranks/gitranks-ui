import { connection } from 'next/server';

import { findingsList } from '@/lib/findings/list.data';
import { findingsPageAt } from '@/lib/findings/page.data';
import { FINDINGS_ALL, FINDINGS_INDEX_PATH, findingAddressOf, reportAddressOf } from '@/lib/findings/paths';
import { findingsListsOn } from '@/lib/findings/switch';
import { findingsTextMissing, findingsTextResponse } from '@/lib/findings/text-response';
import { findingsListMarkdownOf, findingsPageMarkdownOf } from '@/lib/findings/texts';

const MARKDOWN = 'text/markdown';

/**
 * The Markdown copy of a page or of the index, which the proxy shows at the page's own address with `.md` at its end,
 * for a page once the API has said that it is public.
 */
export async function GET(_request: Request, { params }: RouteContext<'/findings/text/[name]'>): Promise<Response> {
  await connection();
  const { name } = await params;
  if (!findingsListsOn()) return findingsTextMissing();
  if (name === FINDINGS_ALL) {
    const make = async () => findingsListMarkdownOf(await findingsList());
    return findingsTextResponse({ make, type: MARKDOWN, canonical: FINDINGS_INDEX_PATH });
  }
  const address = findingAddressOf(name) ?? reportAddressOf(name);
  if (!address || address.ending) return findingsTextMissing();
  const make = async () => findingsPageMarkdownOf(await findingsPageAt(address));
  return findingsTextResponse({ make, type: MARKDOWN, canonical: address.path });
}
