import type { Route } from 'next';

import { FindingsNotice } from '@/components/findings/findings-notice';
import { Header } from '@/components/layout/header/header';
import { Link } from '@/components/shared/link/link';
import { FINDINGS_INDEX_PATH } from '@/lib/findings/paths';
import { findingsNoticeMetadata } from '@/lib/findings/seo';
import { findingsListsOn } from '@/lib/findings/switch';
import { legalDate } from '@/lib/legal';

const TITLE = 'This page was withdrawn';
export const metadata = findingsNoticeMetadata(TITLE);

/**
 * `/findings/gone/<yyyy-mm-dd>/<slug or month>`, which the proxy shows with a 410 at a withdrawn page's address. The day
 * comes with the path, so nothing is read: the notice says nothing of the page, not even why. The key is there to give
 * each page a copy of its own: a copy holds, in its source, the address it was first made for, so one copy for a whole
 * day would name that page at every other one withdrawn that day.
 */
export const instant = false;

export async function generateStaticParams() {
  return [{ day: 'undated', key: '_' }];
}

type Props = Pick<PageProps<'/findings/gone/[day]/[key]'>, 'params'>;

export default async function FindingGonePage({ params }: Props) {
  const { day } = await params;
  const isDay = /^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(Date.parse(day));
  return (
    <>
      <Header />
      <FindingsNotice
        title={TITLE}
        text={`We withdrew it${isDay ? ` on ${legalDate(day)}` : ''}. Its numbers are no longer shown.`}
      >
        {findingsListsOn() ? <Link href={FINDINGS_INDEX_PATH as Route}>See the other findings</Link> : null}
      </FindingsNotice>
    </>
  );
}
