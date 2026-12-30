import { FindingsNotice } from '@/components/findings/findings-notice';
import { Header } from '@/components/layout/header/header';
import { findingsNoticeMetadata } from '@/lib/findings/seo';
import { legalDate } from '@/lib/legal';

const TITLE = 'This finding was withdrawn';
export const metadata = findingsNoticeMetadata(TITLE);

/**
 * `/findings/gone/<yyyy-mm-dd>`, which the proxy shows with a 410 at a withdrawn page's address. The day comes with
 * the path, so nothing is read: the notice says nothing of the finding, not even why.
 */
export const instant = false;

export async function generateStaticParams() {
  return [{ day: 'undated' }];
}

export default async function FindingGonePage({ params }: Pick<PageProps<'/findings/gone/[day]'>, 'params'>) {
  const { day } = await params;
  const isDay = /^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(Date.parse(day));
  return (
    <>
      <Header />
      <FindingsNotice
        title={TITLE}
        text={`We withdrew it${isDay ? ` on ${legalDate(day)}` : ''}. Its numbers are no longer shown.`}
      />
    </>
  );
}
