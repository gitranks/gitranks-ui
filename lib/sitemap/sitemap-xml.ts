import type { MetadataRoute } from 'next';

import { xmlText } from '@/lib/text/xml';

/** The entries as a sitemap file, as Next writes one for a `sitemap.ts`. */
export function sitemapXmlOf(entries: MetadataRoute.Sitemap): string {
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
