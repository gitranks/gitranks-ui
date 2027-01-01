import type { FindingsPageFieldsFragment } from './graphql/findings.generated';
import type { FindingsListItem } from './list.data';
import { type FindingsPicture, findingsPictureOf, findingsViewOf } from './page-view';
import { FINDINGS_FEED_PATH, FINDINGS_INDEX_PATH, findingsTextPath } from './paths';
import { legalDate } from '@/lib/legal';
import { absoluteUrl, SITE_NAME } from '@/lib/seo/site';
import { oneLine } from '@/lib/text/words';
import { xmlText } from '@/lib/text/xml';

/*
 * The findings as text, for programs: a page's copy in Markdown, the index's, and the feed. The stored texts as they
 * are, on one line each, and whatever markup one holds is written out as characters.
 */

/** What the index, its copy and the feed say of themselves. */
export const FINDINGS_TITLE = 'Findings';
export const FINDINGS_ABOUT =
  'Facts about GitHub and open source, counted by GitRanks from public data. Each finding shows its numbers, how we counted them and the day of the data.';
export const FINDINGS_NONE = 'There are no findings yet.';

/** A text as one line of Markdown that holds no markup. */
const lineOf = (text: string): string =>
  oneLine(text)
    .replace(/[\\`*_~&[\]<]/g, '\\$&')
    .replace(/^(?:[#>+-]|\d+[.)])(?=\s)/, (mark) => `${mark.slice(0, -1)}\\${mark.slice(-1)}`);
/** A link of a page is a path of this site, or the whole address of a page of our other one. */
const linkLineOf = (text: string, href: string | null): string =>
  href ? `- [${lineOf(text)}](${href.startsWith('https://') ? href : absoluteUrl(href)})` : `- ${lineOf(text)}`;
const chartLineOf = ({ src, alt }: FindingsPicture): string => `![${lineOf(alt)}](${absoluteUrl(src)})`;

/** The parts of a copy with an empty line between them; an empty part is left out. */
const documentOf = (parts: readonly (string | readonly string[])[]): string =>
  `${parts
    .map((part) => (typeof part === 'string' ? part : part.join('\n')))
    .filter(Boolean)
    .join('\n\n')}\n`;

/** A page's copy: what the page shows, in its order, and the page's address as the source. */
export function findingsPageMarkdownOf(page: FindingsPageFieldsFragment): string {
  const view = findingsViewOf(page);
  const chart = view.chart ? [chartLineOf(view.chart)] : [];
  return documentOf([
    `# ${lineOf(view.title)}`,
    ...(page.kind === 'report' ? [view.description] : view.leads).map(lineOf),
    view.facts.map((text) => `- ${lineOf(text)}`),
    view.members.map((text, index) => `${index + 1}. ${lineOf(text)}`),
    ...view.items.flatMap((item) => [
      `## ${lineOf(item.title)}`,
      ...item.leads.map(lineOf),
      ...(item.chart ? [chartLineOf(item.chart)] : []),
      item.links.map(({ text, href }) => linkLineOf(text, href)),
    ]),
    ...(view.counted.length ? ['## How we counted', ...view.counted.map(lineOf)] : []),
    ...(view.links.length ? ['## See also', view.links.map(({ text, href }) => linkLineOf(text, href))] : []),
    ...(view.file ? [linkLineOf(view.file.text, view.file.href)] : []),
    ...chart,
    `Source: ${absoluteUrl(page.path)}`,
  ]);
}

/** The index's copy: a line for each page, with the page's address and its copy's. */
export const findingsListMarkdownOf = (items: readonly FindingsListItem[]): string =>
  documentOf([
    `# ${SITE_NAME} ${FINDINGS_TITLE.toLowerCase()}`,
    FINDINGS_ABOUT,
    ...(items.length ? [] : [FINDINGS_NONE]),
    items.map(
      ({ title, path, publicAt }) =>
        `- ${legalDate(publicAt.slice(0, 10))}: [${lineOf(title)}](${absoluteUrl(path)}) ([Markdown](${absoluteUrl(findingsTextPath(path))}))`,
    ),
    `Source: ${absoluteUrl(FINDINGS_INDEX_PATH)}`,
  ]);

/** The most entries the feed has. */
const FEED_MAX = 30;

function feedItemOf({ title, path, description, publicAt, chart }: FindingsListItem): string[] {
  const url = xmlText(absoluteUrl(path));
  const picture = findingsPictureOf(chart);
  return [
    '<item>',
    `<title>${xmlText(title)}</title>`,
    `<link>${url}</link>`,
    `<guid isPermaLink="true">${url}</guid>`,
    `<pubDate>${new Date(publicAt).toUTCString()}</pubDate>`,
    `<description>${xmlText(description)}</description>`,
    ...(picture && chart
      ? [
          `<enclosure url="${xmlText(absoluteUrl(picture.src))}" type="${xmlText(chart.mime)}" length="${chart.bytes}" />`,
        ]
      : []),
    '</item>',
  ];
}

/** The feed, RSS 2.0: the newest pages with their descriptions. An entry's address carries no tag. */
export const findingsFeedOf = (items: readonly FindingsListItem[]): string =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '<channel>',
    `<title>${xmlText(`${SITE_NAME} ${FINDINGS_TITLE.toLowerCase()}`)}</title>`,
    `<link>${xmlText(absoluteUrl(FINDINGS_INDEX_PATH))}</link>`,
    `<description>${xmlText(FINDINGS_ABOUT)}</description>`,
    '<language>en</language>',
    `<atom:link href="${xmlText(absoluteUrl(FINDINGS_FEED_PATH))}" rel="self" type="application/rss+xml" />`,
    ...items.slice(0, FEED_MAX).flatMap(feedItemOf),
    '</channel>',
    '</rss>',
    '',
  ].join('\n');
