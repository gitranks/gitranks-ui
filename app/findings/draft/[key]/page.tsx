import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';

import { FindingsWait } from '@/components/findings/findings-notice';
import { FindingsPage } from '@/components/findings/findings-page';
import { Header } from '@/components/layout/header/header';
import { findingsDraftPageOf } from '@/lib/findings/page.data';
import { findingsDraftMetadata } from '@/lib/findings/seo';

/**
 * A page before it is public, at an address only its reviewer has (`lib/findings/draft-headers.ts`). Read for every
 * request and kept nowhere. The proxy has asked first, so a key that opens none is a 404.
 */
export const instant = false;

type Props = Pick<PageProps<'/findings/draft/[key]'>, 'params'>;

/**
 * One read for the head and the page. A failed one is `unread` and shown as such: the site's error page would report
 * the address, which is a secret.
 */
const draftOf = cache((key: string) => findingsDraftPageOf(key).catch(() => 'unread' as const));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await draftOf((await params).key);
  return findingsDraftMetadata(page === 'unread' ? null : page);
}

export default async function FindingsDraftPage({ params }: Props) {
  const page = await draftOf((await params).key);
  if (!page) notFound();
  return (
    <>
      <Header />
      {page === 'unread' ? <FindingsWait /> : <FindingsPage page={page} draft />}
    </>
  );
}
