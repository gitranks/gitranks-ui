import type { FindingsPageFieldsFragment } from '../graphql/findings.generated';

export const SLUG = 'followers-germany-2026-11-k3f7q2ma';
export const PAGE_PATH = `/findings/${SLUG}`;
export const DRAFT_KEY = '9f2c41d07ab35e6618c0d4f2a7b90e13';
const picture = (letter: string, width: number, height: number) => ({
  url: `https://gitranks.com/pictures/${letter.repeat(64)}.png`,
  width,
  height,
  alt: `Bar chart ${letter}.`,
});

export const findingPage: FindingsPageFieldsFragment = {
  path: PAGE_PATH,
  kind: 'finding',
  blocks: [
    { role: 'title', text: 'Followers of developers in Germany: up 3.1% in November 2026' },
    { role: 'description', text: 'Followers of developers in Germany went up 3.9M.' },
    { role: 'lead', text: 'Followers went up 3.9M in November 2026 (+3.1%).' },
    { role: 'lead', text: 'It is the largest rise in 6 months.' },
    { role: 'fact', text: 'At the end of the month: 131,500,000 followers' },
    { role: 'method', text: 'We add up the followers of every developer.' },
    { role: 'sample', text: '181,200 developers.' },
    { role: 'date', text: 'Data of 1 December 2026.' },
    { role: 'entity', text: 'Developers in Germany', href: '/country/Germany/followers/1' },
    { role: 'file', text: 'Download these numbers (CSV)', href: `/findings/files/${'c'.repeat(64)}.csv` },
  ],
  chart: picture('a', 1600, 900),
  card: picture('b', 1200, 630),
  charts: [],
  file: { url: `/findings/files/${'c'.repeat(64)}.csv`, name: 'followers-germany.csv', bytes: 398 },
  tag: 'Qx7_a2Lk',
  dataDate: '2026-12-01',
  publicAt: '2026-12-07T09:20:11.000Z',
  updatedAt: '2026-12-08T09:20:11.000Z',
};

export const reportPage: FindingsPageFieldsFragment = {
  ...findingPage,
  path: '/findings/monthly/2026-11',
  kind: 'report',
  blocks: [
    { role: 'title', text: 'Open source in November 2026' },
    { role: 'description', text: 'A look back at November 2026.' },
    ...['one', 'two'].flatMap((of) => [
      { role: 'title' as const, of, text: `Title of ${of}` },
      { role: 'lead' as const, of, text: `Lead of ${of}.` },
      { role: 'entity' as const, of, text: 'Read the finding', href: `/findings/${of}-k3f7q2ma` },
    ]),
  ],
  chart: null,
  card: null,
  charts: [{ of: 'two', ...picture('d', 1600, 900) }],
  file: null,
};
