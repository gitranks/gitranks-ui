import { describe, expect, it } from 'vitest';

import {
  builtPageProblems,
  pagesOf,
  servedPageProblems,
  sharedPageProblems,
  sharedRoutesOf,
} from './check-page-cache-query.mjs';

const htmlFor = (address: string) => {
  const query = address.includes('?') ? address.slice(address.indexOf('?')) : '';
  return `<script>${JSON.stringify(JSON.stringify({ P: null, c: address.split('/'), q: query }))}</script>`;
};

describe('the pages a build made', () => {
  it('pass when each holds its address, or waits for its data', () => {
    const pages = [
      { name: '/about.html', html: htmlFor('/about'), postponed: undefined },
      { name: '/by/[page].html', html: '<html>shell</html>', postponed: 'state' },
    ];
    expect(builtPageProblems(pages)).toEqual([]);
  });

  it('fail when an address is written another way, or when there is no page to read', () => {
    const pages = [{ name: '/about.html', html: '<script>{"address":"/about"}</script>', postponed: undefined }];
    expect(builtPageProblems(pages)).toEqual(['/about.html: its address is not where the page cache reads it']);
    expect(builtPageProblems([])).toHaveLength(1);
  });
});

describe('the pages drawn for several visitors', () => {
  const manifest = {
    dynamicRoutes: {
      '/by/[page]': { dataRoute: '/by/[page].rsc', fallback: null, fallbackSourceRoute: '/by/[page]' },
      '/by/stars/[page]': { dataRoute: '/by/stars/[page].rsc', fallback: null, fallbackSourceRoute: '/by/[page]' },
      '/learn/[slug]': { dataRoute: '/learn/[slug].rsc', fallback: '/learn/[slug].html' },
    },
    routes: {
      '/': { dataRoute: '/index.rsc', srcRoute: '/', initialRevalidateSeconds: 600 },
      '/by/1': { dataRoute: '/by/1.rsc', srcRoute: '/by/[page]', initialRevalidateSeconds: 600 },
      '/terms': { dataRoute: '/terms.rsc', srcRoute: '/terms', initialRevalidateSeconds: false },
      '/sitemap.xml': { dataRoute: null, srcRoute: '/sitemap.xml', initialRevalidateSeconds: 600 },
    },
  };

  it('are the routes without a fallback shell, and those of one address that grow old', () => {
    expect(sharedRoutesOf(manifest)).toEqual(['/', '/by/[page]']);
  });

  it('fail when one is not listed, when the list takes the query of another route, or when there is none', () => {
    const searchOf = ({ pathname }: URL) => (pathname === '/by/card.png' ? '' : null);
    const all = { shared: ['/', '/by/[page]'], listed: ['/', '/by/[page]'], others: ['/terms', '/a/[...b]'], searchOf };
    expect(sharedPageProblems(all)).toEqual([]);
    expect(sharedPageProblems({ ...all, listed: ['/'] })).toEqual([
      '/by/[page]: drawn for several visitors, and not in lib/routing/shared-pages.ts',
    ]);
    expect(sharedPageProblems({ ...all, others: ['/by/card.png'] })).toEqual([
      '/by/card.png: lib/routing/shared-pages.ts takes its query, for a route with a name in its place',
    ]);
    expect(sharedPageProblems({ ...all, shared: [] })).toHaveLength(1);
  });
});

const PAGES = [
  { path: '/kept', kept: true, atOnce: '/at-once' },
  { path: '/asked', holdsQuery: true, kept: false },
];

type Site = {
  /** Whether the page made for an address is kept. */
  isStored: (address: string) => boolean;
  /** Whether the proxy keeps a query from the page. */
  hides?: (path: string) => boolean;
  /** Whether two who ask at the same moment share one page. */
  shares?: boolean;
  render?: (address: string) => string;
};

/** A site that keeps a page under its path when `isStored` says so, and writes the address into it. */
const siteThat = ({ isStored, hides = (path) => path !== '/asked', shares = false, render = htmlFor }: Site) => {
  const store = new Map<string, string>();
  const drawn = new Map<string, string>();
  return async (asked: string) => {
    const [path = ''] = asked.split('?');
    const address = hides(path) ? path : asked;
    const held = store.get(path);
    if (held) return { status: 200, cache: 'HIT', bytes: held };
    const bytes = (shares && drawn.get(path)) || render(address);
    drawn.set(path, bytes);
    await new Promise((resolve) => setTimeout(resolve));
    drawn.delete(path);
    if (isStored(address)) store.set(path, bytes);
    return { status: 200, cache: 'MISS', bytes };
  };
};
const isPlain = (address: string) => !address.includes('?');
const noFiles = () => [];

describe('the pages a running site answers', () => {
  it('pass when no page is kept or shared with a query in it', async () => {
    expect(await servedPageProblems(siteThat({ isStored: isPlain }), noFiles, PAGES, ['/first'])).toEqual([]);
  });

  it('fail when one made for an address with a query is kept', async () => {
    const problems = await servedPageProblems(siteThat({ isStored: () => true }), noFiles, PAGES, []);
    expect(problems).toContain('/asked: the query of one visitor is in the answer to the next');
    expect(problems).toContain('/asked: the query is in the answer to a prefetch');
  });

  it('fail when it is sent to someone who asks at the same moment', async () => {
    const site = siteThat({ isStored: isPlain, shares: true, hides: () => false });
    const problems = await servedPageProblems(site, noFiles, PAGES, []);
    expect(problems).toContain('/kept: a page drawn for several visitors holds a query');
    expect(problems).toContain('/at-once: the query of one visitor is in an answer to another at the same moment');
  });

  it('fail when an address answers another status than the one it should', async () => {
    const gone = [{ path: '/kept', kept: true, atOnce: '/at-once', status: 410 }];
    const answers = (status: number) => {
      const site = siteThat({ isStored: isPlain });
      return async (address: string) => ({ ...(await site(address)), status });
    };
    expect(await servedPageProblems(answers(410), noFiles, gone, [])).toEqual([]);
    expect(await servedPageProblems(answers(200), noFiles, gone, [])).toEqual([
      '/kept: answered 200 for an address with a query, not 410',
      '/kept: answered 200, not 410',
    ]);
  });

  it('fail when it is in a file, when nothing is kept, and when a page no longer holds its address', async () => {
    expect(await servedPageProblems(siteThat({ isStored: isPlain }), () => ['kept.html'], PAGES, [])).toEqual([
      'kept.html: the query is in a file of the page cache',
    ]);
    expect(await servedPageProblems(siteThat({ isStored: () => false }), noFiles, PAGES, ['/first'])).toEqual([
      '/kept: the plain page is not kept (MISS)',
      '/first: a page made for a prefetch is not kept (MISS)',
    ]);
    const silent = siteThat({ isStored: isPlain, render: () => 'a page' });
    expect(await servedPageProblems(silent, noFiles, PAGES, [])).toEqual([
      '/asked: its own query is not in the page, so this check proves nothing',
    ]);
  });
});

it('asks every page, and in a held build all but those that wait for the release', () => {
  const paths = (held: boolean) => pagesOf(held).map(({ path }) => path);
  const waiting = paths(false).filter((path) => path.startsWith('/findings'));
  expect(waiting).toHaveLength(3);
  expect(paths(true)).toEqual(paths(false).filter((path) => !waiting.includes(path)));
});
