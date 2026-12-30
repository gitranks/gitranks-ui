import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DRAFT_KEY, findingPage, PAGE_PATH, reportPage, SLUG } from '@/lib/findings/__fixtures__/pages';

vi.hoisted(() => {
  process.env.NEXT_PUBLIC_URI = 'https://gitranks.com';
});
const { graphqlDirect, cacheLife, cacheTag, notFound } = vi.hoisted(() => ({
  graphqlDirect: vi.fn(),
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
}));
vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ cacheLife, cacheTag }));
vi.mock('next/navigation', async (original) => ({ ...(await original<typeof import('next/navigation')>()), notFound }));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect }));
vi.mock('@/components/layout/header/header', () => ({ Header: () => null }));

const clean = await import('@/app/findings/[slug]/page');
const report = await import('@/app/findings/monthly/[month]/page');
const self = await import('@/app/findings/self/[slug]/[ending]/page');
const draft = await import('@/app/findings/draft/[key]/page');
const gone = await import('@/app/findings/gone/[day]/[key]/page');
const wait = await import('@/app/findings/wait/page');
const index = await import('@/app/findings/list/[view]/page');

const params = <T extends object>(given: T) => ({ params: Promise.resolve(given) });
const CONTACT = 'href="mailto:hello@gitranks.com"';

beforeEach(() => {
  vi.clearAllMocks();
  graphqlDirect.mockReset().mockResolvedValue({ contentPage: findingPage });
});

describe("a finding's page", () => {
  it('prints the stored texts in their order, the chart, the links, the file and the line to write to us', async () => {
    const html = renderToStaticMarkup(await clean.default(params({ slug: SLUG })));
    const places = [
      ...findingPage.blocks.filter(({ role }) => role !== 'description').map(({ text }) => text),
      'Write to us',
    ].map((text) => html.lastIndexOf(text));
    expect(places.every((place) => place > 0)).toBe(true);
    expect(places).toEqual([...places].sort((a, b) => a - b));
    expect(html).toContain(`src="/pictures/${'a'.repeat(64)}.png" width="1600" height="900" alt="Bar chart a."`);
    expect(html).toContain('href="/country/Germany/followers/1"');
    expect(html).toContain(`href="/findings/files/${'c'.repeat(64)}.csv"`);
    expect(html).toContain(CONTACT);
    expect(html).toContain(`data-page-path="${PAGE_PATH}" data-page-tag="Qx7_a2Lk"`);
  });

  it('is kept five minutes at most an hour, under its own tag', async () => {
    await clean.default(params({ slug: SLUG }));
    expect(cacheLife).toHaveBeenCalledWith('fiveMinutes');
    expect(cacheTag).toHaveBeenCalledWith(`findings:${SLUG}`);
  });

  it('names its own address, its card and its times, and is indexed', async () => {
    expect(await clean.generateMetadata(params({ slug: SLUG }))).toMatchObject({
      title: findingPage.blocks[0].text,
      alternates: { canonical: PAGE_PATH },
      robots: { index: true, follow: true },
      openGraph: { type: 'article', images: [{ url: `https://gitranks.com/pictures/${'b'.repeat(64)}.png` }] },
    });
  });

  it('is an error, which nobody keeps, when it is not there after all or cannot be read', async () => {
    graphqlDirect.mockResolvedValue({ contentPage: null });
    await expect(clean.default(params({ slug: SLUG }))).rejects.toThrow('is not there');
    graphqlDirect.mockRejectedValue(new Error('503'));
    await expect(clean.default(params({ slug: SLUG }))).rejects.toThrow('503');
  });

  it('asks nothing for an address that names no page, as the build does', async () => {
    for (const slug of ['_', `${SLUG}-7k2x`]) {
      await expect(clean.default(params({ slug })), slug).rejects.toThrow('NEXT_NOT_FOUND');
    }
    expect(graphqlDirect).not.toHaveBeenCalled();
  });

  it('prints markup in a text as text, and no picture or link of another host', async () => {
    const sneaky = '</script><img src=x onerror=alert(1)>';
    const [title, ...rest] = findingPage.blocks;
    const entity = (href: string) => ({ role: 'entity' as const, text: `To ${href}`, href });
    const elsewhere = [
      'https://evil.example/',
      '//evil.example',
      'javascript:alert(1)',
      'https://roleford.com.evil.example',
    ];
    graphqlDirect.mockResolvedValue({
      contentPage: {
        ...findingPage,
        blocks: [{ ...title, text: sneaky }, ...rest, ...elsewhere.map(entity), entity('https://roleford.com/jobs')],
        chart: { ...findingPage.chart, url: `https://evil.example/pictures/${'a'.repeat(64)}.png` },
      },
    });
    const html = renderToStaticMarkup(await clean.default(params({ slug: SLUG })));
    expect(html).not.toContain('<img');
    for (const href of elsewhere) {
      expect(html).toContain(`To ${href}`);
      expect(html).not.toContain(`href="${href}`);
    }
    expect(html).toMatch(/<a [^>]*rel="noopener"[^>]*href="https:\/\/roleford\.com\/jobs"/);
  });
});

it.each([
  ["a finding's page", () => clean.default(params({ slug: SLUG }))],
  ['the index', () => index.default(params({ view: 'all' }))],
])('%s breaks a long name where the line ends', async (_name, page) => {
  graphqlDirect.mockResolvedValue({ contentPage: findingPage, contentPages: [] });
  expect(renderToStaticMarkup(await page())).toMatch(/<main class="[^"]*wrap-anywhere/);
});

describe('the page at an ending it names', () => {
  it('is the same page, names the address it is at, and is not indexed', async () => {
    const at = params({ slug: SLUG, ending: '7k2x' });
    const html = renderToStaticMarkup(await self.default(at));
    expect(html).toBe(renderToStaticMarkup(await clean.default(params({ slug: SLUG }))));
    expect(await self.generateMetadata(at)).toMatchObject({
      alternates: { canonical: `${PAGE_PATH}-7k2x` },
      robots: { index: false },
    });
    expect(graphqlDirect.mock.calls[0][1]).toEqual({ path: PAGE_PATH });
  });
});

describe("a month's report", () => {
  it('prints each finding under its own title, with its own chart and link', async () => {
    graphqlDirect.mockResolvedValue({ contentPage: reportPage });
    const html = renderToStaticMarkup(await report.default(params({ month: '2026-11' })));
    const order = ['Open source in', 'A look back', 'Title of one', 'Lead of one.', '/findings/one-', 'Title of two'];
    const places = [...order, 'd'.repeat(64), '/findings/two-', CONTACT].map((text) => html.lastIndexOf(text));
    expect(places.every((place) => place > 0)).toBe(true);
    expect(places).toEqual([...places].sort((a, b) => a - b));
    expect(html.match(/<img/g)).toHaveLength(1);
    expect(html).not.toContain('How we counted');
    expect(graphqlDirect.mock.calls[0][1]).toEqual({ path: '/findings/monthly/2026-11' });
  });
});

describe('a draft', () => {
  const at = params({ key: DRAFT_KEY });

  it('says so above the heading, names no address or tag, and is kept nowhere', async () => {
    graphqlDirect.mockResolvedValue({ contentPageDraft: { ...findingPage, tag: null, publicAt: null } });
    const html = renderToStaticMarkup(await draft.default(at));
    expect(html.indexOf('Draft. Not published.')).toBeLessThan(html.indexOf('<h1'));
    expect(html).toContain('Draft. Not published.');
    expect(html).not.toContain('data-page-');
    expect(html).not.toContain(DRAFT_KEY);
    expect(html).not.toContain('<script');
    expect(html).toContain(CONTACT);
    expect(cacheLife).not.toHaveBeenCalled();
    const metadata = await draft.generateMetadata(at);
    expect(metadata).toEqual({
      title: `Draft: ${findingPage.blocks[0].text}`,
      robots: { index: false, follow: false },
      referrer: 'no-referrer',
    });
  });

  it('is a 404 once it is no draft, and the notice, not an error that tells its address, when it cannot be read', async () => {
    graphqlDirect.mockResolvedValue({ contentPageDraft: null });
    await expect(draft.default(at)).rejects.toThrow('NEXT_NOT_FOUND');
    graphqlDirect.mockRejectedValue(new Error('503'));
    expect(renderToStaticMarkup(await draft.default(at))).toContain('This page cannot be shown right now');
  });
});

describe('the index', () => {
  const item = (path: string, publicAt: string, more = {}) => ({
    path,
    kind: 'finding',
    title: `At ${path}`,
    description: 'What changed.',
    publicAt,
    updatedAt: publicAt,
    chart: null,
    ...more,
  });

  it('lists the pages by the month they went public in, then the reports, and names its text copy and the feed', async () => {
    vi.stubEnv('FINDINGS_PAGES', 'pages,lists');
    const items = [
      item(PAGE_PATH, '2026-12-07T09:20:11.000Z'),
      item('/findings/monthly/2026-11', '2026-12-03T09:00:00.000Z', { kind: 'report' }),
      item('/findings/rust-stars-2026-10-k3f7q2mb', '2026-11-30T23:59:00.000Z'),
    ];
    graphqlDirect.mockResolvedValue({ contentPages: items, contentPage: findingPage });
    const html = renderToStaticMarkup(await index.default(params({ view: 'all' })));
    const order = [
      'Published in December 2026',
      `At ${PAGE_PATH}`,
      '30 November 2026',
      'Monthly reports',
      'At /findings/monthly',
    ];
    const places = ['Published in December 2026</h2>', 'Published in November 2026</h2>', 'Monthly reports'].map(
      (text) => html.indexOf(text),
    );
    for (const text of order) expect(html, text).toContain(text);
    expect(places).toEqual([...places].sort((a, b) => a - b));
    expect(await index.generateMetadata(params({ view: 'all' }))).toMatchObject({
      alternates: {
        canonical: '/findings',
        types: { 'text/markdown': '/findings.md', 'application/rss+xml': '/findings/feed.xml' },
      },
    });
    expect((await clean.generateMetadata(params({ slug: SLUG }))).alternates?.types).toBeDefined();
    vi.unstubAllEnvs();
    expect((await clean.generateMetadata(params({ slug: SLUG }))).alternates?.types).toBeUndefined();
  });

  it('is an error, never an empty list, when it cannot be read; the build makes a 404 and reads nothing', async () => {
    graphqlDirect.mockResolvedValue({ contentPages: [] });
    expect(renderToStaticMarkup(await index.default(params({ view: 'all' })))).toContain('There are no findings yet.');
    graphqlDirect.mockReset().mockRejectedValue(new Error('503'));
    await expect(index.default(params({ view: 'all' }))).rejects.toThrow('503');
    graphqlDirect.mockClear();
    await expect(index.default(params({ view: '_' }))).rejects.toThrow('NEXT_NOT_FOUND');
    expect(graphqlDirect).not.toHaveBeenCalled();
  });
});

describe('the notices', () => {
  it.each([
    ['2026-12-14', 'We withdrew it on 14 December 2026. Its numbers are no longer shown.'],
    ['undated', 'We withdrew it. Its numbers are no longer shown.'],
    ['2026-99-99', 'We withdrew it. Its numbers are no longer shown.'],
  ])('of a withdrawn page, %s: %s', async (day, text) => {
    const html = renderToStaticMarkup(await gone.default(params({ day, key: SLUG })));
    expect(html).toContain('This page was withdrawn');
    expect(html).toContain(text);
    expect(html).not.toContain('<img');
    expect(html).not.toContain('<a ');
  });

  it('of a withdrawn page leads to the index while that answers', async () => {
    vi.stubEnv('FINDINGS_PAGES', 'pages,lists');
    const html = renderToStaticMarkup(await gone.default(params({ day: '2026-12-14', key: SLUG })));
    vi.unstubAllEnvs();
    expect(html).toMatch(/<a [^>]*href="\/findings"[^>]*>See the other findings<\/a>/);
  });

  it('are out of search and read nothing', () => {
    expect(renderToStaticMarkup(wait.default())).toContain('Try again in a minute.');
    for (const { metadata } of [gone, wait]) expect(metadata.robots).toEqual({ index: false, follow: false });
    expect(graphqlDirect).not.toHaveBeenCalled();
  });
});
