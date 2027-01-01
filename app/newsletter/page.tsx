import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { Header } from '@/components/layout/header/header';
import { NewsletterForm } from '@/components/newsletter/newsletter-form';
import { Link } from '@/components/shared/link/link';
import { LinkPageMain } from '@/components/shared/link-page';
import { newsletterAudience } from '@/lib/env.public';
import { NEWSLETTER_PATH } from '@/lib/newsletter/newsletter-copy';
import { pageMetadata } from '@/lib/seo/page-metadata';

export const metadata: Metadata = pageMetadata({
  title: 'Weekly email',
  description:
    "The week's findings from GitRanks by email, on Tuesdays: what moved among GitHub's developers, repositories and packages.",
  path: NEWSLETTER_PATH,
});

/** What the weekly email is, and its form. While the site does not offer it the proxy answers for this address. */
export default function NewsletterPage() {
  if (newsletterAudience() === 'off') notFound();
  return (
    <>
      <Header />
      <LinkPageMain>
        <h1 className="text-3xl font-semibold text-balance md:text-4xl">The weekly email</h1>
        <p className="text-pretty">
          Every Tuesday, a few findings from our data on GitHub&apos;s developers, repositories and packages. Each one
          is a line with its numbers and a link to read more. A week with too little to tell gets no email.
        </p>
        <p className="text-pretty">
          They come from the same data as our <Link href="/insights">posts</Link>.
        </p>
        <NewsletterForm source="newsletter_page" page />
      </LinkPageMain>
    </>
  );
}
