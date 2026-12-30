import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { FindingsPage } from '@/components/findings/findings-page';
import { JsonLd } from '@/components/infra/json-ld';
import { Header } from '@/components/layout/header/header';
import { findingsPageAt } from '@/lib/findings/page.data';
import { findingAddressOf } from '@/lib/findings/paths';
import { findingsNoticeMetadata, findingsPageJsonLd, findingsPageMetadata } from '@/lib/findings/seo';

/**
 * `/findings/self/<slug>/<ending>`, which the proxy shows at `/findings/<slug>-<ending>` for an ending the page names
 * as an address of its own: a site that swaps an address for the one a page names keeps the ending. The same page, but
 * for the address it names and that no search engine lists it. Any other ending is shown from the page's own address.
 */
export const instant = false;

// None is known when the site is built: `_` names no page, and the 404 is all that is made of it.
export async function generateStaticParams() {
  return [{ slug: '_', ending: '_' }];
}

type Props = Pick<PageProps<'/findings/self/[slug]/[ending]'>, 'params'>;

async function pageOf(params: Props['params']) {
  const { slug, ending } = await params;
  const address = findingAddressOf(`${slug}-${ending}`);
  return address?.key === slug ? findingsPageAt(address) : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await pageOf(params);
  return page ? findingsPageMetadata(page, `${page.path}-${(await params).ending}`) : findingsNoticeMetadata('Finding');
}

export default async function SelfNamedFindingPage({ params }: Props) {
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
