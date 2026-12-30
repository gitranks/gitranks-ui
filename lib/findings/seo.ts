import type { Metadata } from 'next';

import type { FindingsPageFieldsFragment } from './graphql/findings.generated';
import { findingsPictureOf, findingsViewOf } from './page-view';
import { FINDINGS_FEED_PATH, FINDINGS_INDEX_PATH, findingsTextPath } from './paths';
import { findingsListsOn } from './switch';
import { FINDINGS_ABOUT, FINDINGS_TITLE } from './texts';
import { ORGANIZATION_ID } from '@/lib/seo/json-ld';
import { pageMetadata } from '@/lib/seo/page-metadata';
import { absoluteUrl } from '@/lib/seo/site';

const NOT_INDEXED = { index: false, follow: false } as const;

/** The title of the notices, which say nothing of the page. */
export const findingsNoticeMetadata = (title: string): Metadata => ({ title, robots: NOT_INDEXED });

/** The other forms of a page: its text copy, and the feed. Named only while they answer. */
const formsOf = (path: string) =>
  findingsListsOn()
    ? { types: { 'text/markdown': findingsTextPath(path), 'application/rss+xml': FINDINGS_FEED_PATH } }
    : {};

/** The head of the index. */
export function findingsIndexMetadata(): Metadata {
  const metadata = pageMetadata({ title: FINDINGS_TITLE, description: FINDINGS_ABOUT, path: FINDINGS_INDEX_PATH });
  return { ...metadata, alternates: { ...metadata.alternates, ...formsOf(FINDINGS_INDEX_PATH) } };
}

const cardOf = (page: FindingsPageFieldsFragment) => {
  const card = findingsPictureOf(page.card);
  return card && { url: absoluteUrl(card.src), width: card.width, height: card.height, alt: card.alt };
};

/**
 * A page's head. `selfPath`: the one address with an ending that names itself; search engines are given the page's own
 * address alone, so that one is not indexed.
 */
export function findingsPageMetadata(page: FindingsPageFieldsFragment, selfPath?: string): Metadata {
  const { title, description } = findingsViewOf(page);
  const card = cardOf(page);
  const metadata = pageMetadata({
    title,
    description,
    path: selfPath ?? page.path,
    images: card ? [card] : undefined,
    openGraphType: 'article',
    publishedTime: page.publicAt ?? page.updatedAt,
  });
  return {
    ...metadata,
    alternates: { ...metadata.alternates, ...formsOf(page.path) },
    robots: selfPath ? { index: false, follow: true } : { index: true, follow: true },
  };
}

/** A draft names no address, no picture and no preview. */
export const findingsDraftMetadata = (page: FindingsPageFieldsFragment | null): Metadata => ({
  ...findingsNoticeMetadata(page ? `Draft: ${findingsViewOf(page).title}` : 'Draft'),
  referrer: 'no-referrer',
});

/** The page as an `Article`, from its stored title, description and times alone. */
export function findingsPageJsonLd(page: FindingsPageFieldsFragment) {
  const { title, description } = findingsViewOf(page);
  const url = absoluteUrl(page.path);
  const card = cardOf(page);
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    url,
    mainEntityOfPage: url,
    headline: title,
    description,
    inLanguage: 'en',
    datePublished: page.publicAt ?? page.updatedAt,
    dateModified: page.updatedAt,
    author: { '@id': ORGANIZATION_ID },
    publisher: { '@id': ORGANIZATION_ID },
    ...(card ? { image: { '@type': 'ImageObject', url: card.url, width: card.width, height: card.height } } : {}),
  };
}
