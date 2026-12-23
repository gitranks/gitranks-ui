import type { MetadataRoute } from 'next';

import { type InterviewsChanged, newestChangeOf } from '@/lib/interviews/changed';
import type { InterviewsHomeFieldsFragment } from '@/lib/interviews/graphql/public.generated';
import { INTERVIEWS_OPEN_TO_EVERYONE } from '@/lib/interviews/interviews-parts';
import {
  INTERVIEWS_ABOUT_PATH,
  INTERVIEWS_HOME_PATH,
  interviewCompanyPath,
  interviewPlanPath,
} from '@/lib/interviews/paths';
import { sitemapEntry } from '@/lib/sitemap/sitemap-url';

/**
 * GitRanks Interviews' pages for search engines: the home and How it works, every listed company (each has a plan),
 * and every plan of each, from the home read. Nothing at all while Interviews is not open to everyone; nothing of a
 * person ever (My interviews and the connecting screen are never indexed). With no company read, the two pages alone.
 * `lastmod` is when a page's own content last changed (the home's: the newest of all), left out where it is not known;
 * nothing is said of how often a page changes.
 */
export function interviewsSitemapEntries(
  home: Pick<InterviewsHomeFieldsFragment, 'companies'> | null,
  changed: InterviewsChanged = {},
  openToEveryone = INTERVIEWS_OPEN_TO_EVERYONE,
): MetadataRoute.Sitemap {
  if (!openToEveryone) return [];
  const companies = (home?.companies ?? []).filter((card) => card.company?.slug && card.plans.length > 0);
  const entry = (path: string, priority: number, at: string | null = changed[path] ?? null) =>
    sitemapEntry(path, { changeFrequency: undefined, priority, ...(at ? { lastModified: at } : {}) });
  return [
    entry(INTERVIEWS_HOME_PATH, 0.7, newestChangeOf(changed)),
    entry(INTERVIEWS_ABOUT_PATH, 0.5),
    ...companies.flatMap((card) => [
      entry(interviewCompanyPath(card.company.slug), 0.7),
      ...card.plans.map((plan) => entry(interviewPlanPath(plan.company.slug, plan.slug), 0.6)),
    ]),
  ];
}

/** Text safe inside an XML element. */
const xmlText = (text: string): string =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

/** The entries as a sitemap file, as Next writes one for a `sitemap.ts`. */
export function interviewsSitemapXmlOf(entries: MetadataRoute.Sitemap): string {
  const urls = entries.map((entry) =>
    [
      '<url>',
      `<loc>${xmlText(entry.url)}</loc>`,
      entry.lastModified ? `<lastmod>${new Date(entry.lastModified).toISOString()}</lastmod>` : '',
      entry.changeFrequency ? `<changefreq>${entry.changeFrequency}</changefreq>` : '',
      entry.priority === undefined ? '' : `<priority>${entry.priority}</priority>`,
      '</url>',
    ]
      .filter(Boolean)
      .join('\n'),
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}
