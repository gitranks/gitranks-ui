import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { FindingsPage } from '@/components/findings/findings-page';
import { JsonLd } from '@/components/infra/json-ld';
import { Header } from '@/components/layout/header/header';
import { findingsPageAt } from '@/lib/findings/page.data';
import { reportAddressOf } from '@/lib/findings/paths';
import { findingsNoticeMetadata, findingsPageJsonLd, findingsPageMetadata } from '@/lib/findings/seo';

// No report is known at build time: generateStaticParams lists a month none is of, so every real page renders on request
// as a whole page before the response starts, then is kept in memory for its cache life. The proxy has asked the API
// first (`lib/findings/proxy-rules.ts`): a page that is not public never gets here.
export const instant = false;

export async function generateStaticParams() {
  return [{ month: '_' }];
}

type Props = Pick<PageProps<'/findings/monthly/[month]'>, 'params'>;

async function pageOf(params: Props['params']) {
  const address = reportAddressOf((await params).month);
  return address && !address.ending ? findingsPageAt(address) : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await pageOf(params);
  return page ? findingsPageMetadata(page) : findingsNoticeMetadata('Findings of a month');
}

export default async function ReportPage({ params }: Props) {
  const page = await pageOf(params);
  if (!page) notFound();
  return (
    <>
      <JsonLd payloads={[findingsPageJsonLd(page)]} />
      <Header />
      <FindingsPage page={page} />
    </>
  );
}
