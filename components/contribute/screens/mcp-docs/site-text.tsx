import type { Route } from 'next';
import Link from 'next/link';

export const LINK = 'font-semibold text-link hover:underline';

/** An address on this site in the docs' text ("gitranks.com/contribute"), linked to its page. */
const SITE_ADDRESS = /(gitranks\.com\/[a-z0-9/#_-]*[a-z0-9])/i;

/** A line of the docs' data, its addresses on this site linked. */
export function SiteText({ text }: { text: string }) {
  return text.split(SITE_ADDRESS).map((part, index) =>
    index % 2 ? (
      <Link key={index} href={part.slice('gitranks.com'.length) as Route} prefetch={false} className={LINK}>
        {part}
      </Link>
    ) : (
      part
    ),
  );
}
