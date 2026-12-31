import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { findingPage, PAGE_PATH, reportPage, SLUG } from '@/lib/findings/__fixtures__/pages';

vi.hoisted(() => {
  process.env.NEXT_PUBLIC_URI = 'https://gitranks.com';
});
const { graphqlDirect, connection, cacheTag } = vi.hoisted(() => ({
  graphqlDirect: vi.fn(),
  connection: vi.fn(async () => undefined),
  cacheTag: vi.fn(),
}));
vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ cacheLife: vi.fn(), cacheTag }));
vi.mock('next/server', async (original) => ({ ...(await original<typeof import('next/server')>()), connection }));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect }));

const text = await import('./text/[name]/route');
const feed = await import('./feed.xml/route');
const sitemap = await import('../sitemaps/findings/sitemap.xml/route');

const copyOf = (name: string) => text.GET(new Request('https://gitranks.com/'), { params: Promise.resolve({ name }) });
/** The three that read the list. */
const LISTS = [
  ["the index's copy", () => copyOf('all')],
  ['the feed', () => feed.GET()],
  ['the sitemap', () => sitemap.GET()],
] as const;
const ALL = [...LISTS, ["a page's copy", () => copyOf(SLUG)]] as const;

const item = (more = {}) => ({
  path: PAGE_PATH,
  kind: 'finding',
  title: 'Followers in Germany: up 3.1%',
  description: 'Followers went up 3.9M.',
  publicAt: '2026-12-07T09:20:11.000Z',
  updatedAt: '2026-12-08T09:20:11.000Z',
  chart: { ...findingPage.chart, bytes: 48211, mime: 'image/png' },
  ...more,
});
const lists = (...items: object[]) =>
  graphqlDirect.mockResolvedValue({ contentPages: items, contentPage: findingPage });

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv('FINDINGS_PAGES', 'pages,lists');
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  lists(item());
});
afterEach(() => vi.unstubAllEnvs());

describe.each(ALL)('%s', (_name, get) => {
  it.each(['', 'pages', 'lists'])(
    'is a 404 nobody keeps while the lists are off (%j), and reads nothing',
    async (on) => {
      vi.stubEnv('FINDINGS_PAGES', on);
      const response = await get();
      expect(response.status).toBe(404);
      expect(response.headers.get('cache-control')).toBe('private, no-store');
      expect(graphqlDirect).not.toHaveBeenCalled();
    },
  );

  it('is a 503 nobody keeps, never an empty list, when it cannot be read', async () => {
    graphqlDirect.mockRejectedValue(new Error('503'));
    const response = await get();
    expect(response.status).toBe(503);
    expect(response.headers.get('cache-control')).toBe('private, no-store');
    expect(response.headers.get('retry-after')).toBe('60');
  });

  it('is a 503 within ten seconds when the API hangs', async () => {
    const timeout = vi.spyOn(AbortSignal, 'timeout').mockImplementation(() => AbortSignal.abort());
    graphqlDirect.mockImplementation(async (_document, _variables, { signal }) => {
      if (!signal) return new Promise(() => undefined);
      signal.throwIfAborted();
    });
    expect((await get()).status).toBe(503);
    expect(timeout).toHaveBeenCalledExactlyOnceWith(10_000);
    timeout.mockRestore();
  });

  it('is made on request, and kept by a shared cache for an hour', async () => {
    const response = await get();
    expect(response.status).toBe(200);
    expect(connection).toHaveBeenCalledOnce();
    expect(response.headers.get('cache-control')).toBe('public, max-age=0, s-maxage=3600');
  });
});

describe.each(LISTS)('%s', (_name, get) => {
  it("leaves out an address with an ending, a draft's and any other, and reads under the lists' tag", async () => {
    const others = [`${PAGE_PATH}-7k2x`, `/findings/draft/${'0a'.repeat(16)}`, '/findings', 'https://evil.example/'];
    lists(...others.map((path) => item({ path })), item());
    const body = await (await get()).text();
    for (const path of others.filter((one) => one !== '/findings')) expect(body).not.toContain(`${path}<`);
    expect(body).not.toMatch(/7k2x|draft|evil/);
    expect(body).toContain(`https://gitranks.com${PAGE_PATH}`);
    expect(cacheTag).toHaveBeenCalledWith('findings');
  });
});

describe('the feed', () => {
  it('has the newest 30, each with its own address, its time and its chart', async () => {
    lists(...Array.from({ length: 40 }, (_, at) => item({ title: `Number ${at}.` })));
    const response = await feed.GET();
    const body = await response.text();
    expect(response.headers.get('content-type')).toBe('application/rss+xml; charset=utf-8');
    expect(response.headers.get('x-robots-tag')).toBe('noindex');
    expect(body.match(/<item>/g)).toHaveLength(30);
    expect(body).toContain('Number 29.');
    expect(body).toContain(`<guid isPermaLink="true">https://gitranks.com${PAGE_PATH}</guid>`);
    expect(body).toContain('<pubDate>Mon, 07 Dec 2026 09:20:11 GMT</pubDate>');
    expect(body).toContain(
      `<enclosure url="https://gitranks.com/pictures/${'a'.repeat(64)}.png" type="image/png" length="48211" />`,
    );
  });

  it('writes markup in a text as characters', async () => {
    lists(item({ title: ']]></title><script>&\u0007', description: '<b>"x"</b>', chart: null }));
    const body = await (await feed.GET()).text();
    expect(body).toContain('<title>]]&gt;&lt;/title&gt;&lt;script&gt;&amp;</title>');
    expect(body).toContain('<description>&lt;b&gt;&quot;x&quot;&lt;/b&gt;</description>');
    expect(body).not.toContain('<enclosure');
  });
});

describe('the text copies', () => {
  it("print a page's texts in the page's order, and name the page as the one to keep", async () => {
    const response = await copyOf(SLUG);
    expect(response.headers.get('content-type')).toBe('text/markdown; charset=utf-8');
    expect(response.headers.get('x-robots-tag')).toBe('noindex');
    expect(response.headers.get('link')).toBe(`<https://gitranks.com${PAGE_PATH}>; rel="canonical"`);
    expect(await response.text()).toBe(`# Followers of developers in Germany: up 3.1% in November 2026

Followers went up 3.9M in November 2026 (+3.1%).

It is the largest rise in 6 months.

- At the end of the month: 131,500,000 followers

## How we counted

We add up the followers of every developer.

181,200 developers.

Data of 1 December 2026.

## See also

- [Developers in Germany](https://gitranks.com/country/Germany/followers/1)

- [Download these numbers (CSV)](https://gitranks.com/findings/files/${'c'.repeat(64)}.csv)

![Bar chart a.](https://gitranks.com/pictures/${'a'.repeat(64)}.png)

Source: https://gitranks.com${PAGE_PATH}
`);
  });

  it("print a report's findings, each with its page's address", async () => {
    graphqlDirect.mockResolvedValue({ contentPage: reportPage });
    const body = await (await copyOf('2026-11')).text();
    expect(graphqlDirect.mock.calls[0][1]).toEqual({ path: '/findings/monthly/2026-11' });
    expect(body).toContain(
      '## Title of one\n\nLead of one.\n\n- [Read the finding](https://gitranks.com/findings/one-k3f7q2ma)',
    );
    expect(body).toContain('Source: https://gitranks.com/findings/monthly/2026-11\n');
  });

  it('write markup in a text as characters', async () => {
    const [title, ...rest] = findingPage.blocks;
    const blocks = [
      { ...title, text: '[x](javascript:1) <img> `a` *b*\n# c' },
      ...rest,
      { role: 'lead', text: '1. d' },
    ];
    graphqlDirect.mockResolvedValue({ contentPage: { ...findingPage, blocks } });
    const body = await (await copyOf(SLUG)).text();
    expect(body).toContain('# \\[x\\](javascript:1) \\<img> \\`a\\` \\*b\\* # c\n');
    expect(body).toContain('\n1\\. d\n');
  });

  it.each([
    ['acme/__init__', 'acme/\\_\\_init\\_\\_'],
    ['~~x~~', '\\~\\~x\\~\\~'],
    ['AT&T', 'AT\\&T'],
    ['AT&amp;T', 'AT\\&amp;T'],
  ])('write %s so that it reads as it is', async (text, written) => {
    const blocks = [{ ...findingPage.blocks[0], text }, ...findingPage.blocks.slice(1)];
    graphqlDirect.mockResolvedValue({ contentPage: { ...findingPage, blocks } });
    expect(await (await copyOf(SLUG)).text()).toContain(`# ${written}\n`);
  });

  it('keep the address of a link to our other site as it is', async () => {
    const link = { role: 'entity', text: 'Rust jobs on Roleford', href: 'https://roleford.com/jobs/rust' };
    graphqlDirect.mockResolvedValue({ contentPage: { ...findingPage, blocks: [...findingPage.blocks, link] } });
    expect(await (await copyOf(SLUG)).text()).toContain('- [Rust jobs on Roleford](https://roleford.com/jobs/rust)\n');
  });

  it('are no page for an address with an ending or of no page, and ask nothing', async () => {
    for (const name of [`${SLUG}-7k2x`, 'x', '_', '2026-13']) expect((await copyOf(name)).status, name).toBe(404);
    expect(graphqlDirect).not.toHaveBeenCalled();
  });

  it("list each page with its copy's address", async () => {
    expect(await (await copyOf('all')).text()).toContain(
      `- 7 December 2026: [Followers in Germany: up 3.1%](https://gitranks.com${PAGE_PATH}) ([Markdown](https://gitranks.com${PAGE_PATH}.md))`,
    );
    lists();
    expect(await (await copyOf('all')).text()).toContain('\n\nThere are no findings yet.\n\nSource: ');
  });
});

describe('the sitemap', () => {
  it('lists the index and every page, read a hundred at a time, each with the time it last changed', async () => {
    const at = (index: number) => new Date(Date.UTC(2026, 11, 7) - index * 60_000).toISOString();
    const all = Array.from({ length: 150 }, (_, index) => item({ publicAt: at(index) }));
    graphqlDirect.mockImplementation(async (_document, { before }: { before?: string }) => ({
      contentPages: all.filter(({ publicAt }) => !before || publicAt < before).slice(0, 100),
    }));
    const response = await sitemap.GET();
    const body = await response.text();
    expect(response.headers.get('content-type')).toBe('application/xml; charset=utf-8');
    expect(response.headers.get('x-robots-tag')).toBeNull();
    expect(body.match(/<loc>/g)).toHaveLength(151);
    expect(body).toContain('<loc>https://gitranks.com/findings</loc>\n<lastmod>2026-12-08T09:20:11.000Z</lastmod>');
    expect(graphqlDirect.mock.calls.map(([, asked]) => asked.before)).toEqual([undefined, at(99)]);
  });
});
