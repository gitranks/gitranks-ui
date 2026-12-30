import { describe, expect, it } from 'vitest';

import { builtPageProblems, servedPageProblems } from './check-page-cache-query.mjs';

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

const PAGES = [
  { path: '/kept', kept: true },
  { path: '/asked', kept: false },
];

/** A site that keeps a page under its path when `isStored` says so, and writes the address into it. */
const siteThat = (isStored: (address: string) => boolean, render = htmlFor) => {
  const store = new Map<string, string>();
  return async (address: string) => {
    const [path = ''] = address.split('?');
    const held = store.get(path);
    if (held) return { status: 200, cache: 'HIT', bytes: held };
    const bytes = render(address);
    if (isStored(address)) store.set(path, bytes);
    return { status: 200, cache: 'MISS', bytes };
  };
};
const noFiles = () => [];

describe('the pages a running site answers', () => {
  it('pass when a page made for an address with a query is not kept', async () => {
    const ask = siteThat((address) => address === '/kept');
    expect(await servedPageProblems(ask, noFiles, PAGES)).toEqual([]);
  });

  it('fail when it is kept', async () => {
    const problems = await servedPageProblems(
      siteThat(() => true),
      noFiles,
      PAGES,
    );
    expect(problems).toContain('/kept: the query of one visitor is in the answer to the next');
  });

  it('fail when it is in a file, when nothing is kept, and when a page no longer holds its address', async () => {
    const clean = (address: string) => address === '/kept';
    expect(await servedPageProblems(siteThat(clean), () => ['kept.html'], PAGES)).toEqual([
      'kept.html: the query is in a file of the page cache',
    ]);
    expect(
      await servedPageProblems(
        siteThat(() => false),
        noFiles,
        PAGES,
      ),
    ).toEqual(['/kept: the plain page is not kept (MISS)']);
    expect(
      await servedPageProblems(
        siteThat(clean, () => 'a page'),
        noFiles,
        PAGES,
      ),
    ).toHaveLength(2);
  });
});
