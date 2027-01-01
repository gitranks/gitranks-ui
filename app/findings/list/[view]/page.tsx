import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { FindingsIndex } from '@/components/findings/findings-index';
import { Header } from '@/components/layout/header/header';
import { findingsList } from '@/lib/findings/list.data';
import { FINDINGS_ALL } from '@/lib/findings/paths';
import { findingsIndexMetadata, findingsNoticeMetadata } from '@/lib/findings/seo';
import { FINDINGS_TITLE } from '@/lib/findings/texts';

/**
 * `/findings/list/all`, which the proxy shows at `/findings`. A page with no name in its address would be made by the
 * build, with the list and the switch of that day, and a restart would bring that page back, a withdrawn title with
 * it. With one it renders on request, whole, and is kept in memory alone, as each finding's page is.
 */
export const instant = false;

export async function generateStaticParams() {
  return [{ view: '_' }];
}

type Props = Pick<PageProps<'/findings/list/[view]'>, 'params'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return (await params).view === FINDINGS_ALL ? findingsIndexMetadata() : findingsNoticeMetadata(FINDINGS_TITLE);
}

export default async function FindingsIndexPage({ params }: Props) {
  if ((await params).view !== FINDINGS_ALL) notFound();
  return (
    <>
      <Header />
      <FindingsIndex items={await findingsList()} />
    </>
  );
}
