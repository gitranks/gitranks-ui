import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import * as fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);
const PageCacheHandler = require('./page-cache-handler.cjs');
const { isKept, isMemoryOnly } = PageCacheHandler;
const { getRouteCacheKey } = require('next/dist/server/lib/route-cache-key');

const ROUTE = '/route-cache/APP_PAGE/0f00000000000000000000000000000000000000000000000000000000000000/$';
const APP_PAGE = { kind: 'APP_PAGE', isRoutePPREnabled: true, isFallback: false };

const distDir = mkdtempSync(join(tmpdir(), 'page-cache-'));
afterAll(() => rmSync(distDir, { recursive: true, force: true }));

/** Node's file system the way Next's cache reads and writes it. */
const cacheFs = {
  existsSync,
  readFileSync,
  readFile: (path: string, encoding?: BufferEncoding) => fs.readFile(path, encoding ?? null),
  writeFile: (path: string, data: string | Buffer) => fs.writeFile(path, data),
  mkdir: (dir: string) => fs.mkdir(dir, { recursive: true }),
  stat: (path: string) => fs.stat(path),
};

const handler = new PageCacheHandler({
  fs: cacheFs,
  serverDistDir: distDir,
  flushToDisk: true,
  revalidatedTags: [],
  maxMemoryCacheSize: 5 * 1024 * 1024,
});

/**
 * The data of a navigation as Next writes it for `address`: the address, split at its slashes, and its query, which is
 * without what Next itself added to it.
 */
const dataFor = (address: string) => {
  const query = address.includes('?') ? address.slice(address.indexOf('?')) : '';
  return `0:${JSON.stringify({ P: null, c: address.split('/'), q: query.startsWith('?_rsc') ? '' : query, i: false })}\n`;
};
/** A page as Next renders it for `address`: the same data, in the page's scripts. */
const htmlFor = (address: string) =>
  `<html>page<script>self.__next_f.push(${JSON.stringify([1, dataFor(address)]).replaceAll('&', '\\u0026')})</script></html>`;
const PAGE = htmlFor('/x');

const page = (tags: string, html = PAGE, data = dataFor('/x')) => ({
  kind: 'APP_PAGE',
  html,
  rscData: Buffer.from(data),
  postponed: undefined,
  headers: { 'x-next-cache-tags': tags },
  status: 200,
  segmentData: undefined,
});
const setCtx = { cacheControl: { revalidate: 3600, expire: 86400 }, isRoutePPREnabled: true, isFallback: false };
const onDisk = (pathname: string) => existsSync(join(distDir, `${ROUTE}${pathname}.html`));

/**
 * Sets the time for the two clocks Next's cache compares: it stamps a page and an expiry with `Date.now()`, and reads
 * the present from `performance`. On real time the two differ by a few milliseconds, either way.
 */
const setClocks = (ms: number) => {
  vi.spyOn(Date, 'now').mockReturnValue(ms);
  vi.spyOn(performance, 'now').mockReturnValue(ms - performance.timeOrigin);
};
afterEach(() => vi.restoreAllMocks());

describe('page cache handler', () => {
  it('keeps the pages of a developer, an organization, a repository, a package, a post or a timeline in memory only', () => {
    for (const pathname of [
      '/profile/torvalds',
      '/profile/torvalds/ranks',
      '/org/vercel',
      '/repo/react/react',
      '/repo/react/react/used-by',
      '/insights/6650f0c2a1b2c3d4e5f60718',
      '/package/npm/react',
      '/package/npm/@types/node',
      '/contribute/pr/acme/rocket/7',
    ]) {
      expect(isMemoryOnly(`${ROUTE}${pathname}`)).toBe(true);
    }
    for (const pathname of [
      '/by/stars/2',
      '/orgs/3',
      '/repos/1',
      '/insights',
      '/',
      '/repository/x',
      '/packages/npm/downloads/1',
      '/methodology/packages',
    ]) {
      expect(isMemoryOnly(`${ROUTE}${pathname}`)).toBe(false);
    }
    expect(isMemoryOnly('a-fetch-cache-key')).toBe(false);
  });

  it('writes such a page nowhere on disk but serves it from memory', async () => {
    await handler.set(`${ROUTE}/profile/octo-dev`, page('profile:octo-dev'), setCtx);

    // A name in brackets, which a request can hold, is written nowhere either.
    await handler.set(`${ROUTE}/profile/[octo]`, page(''), setCtx);

    expect(onDisk('/profile/octo-dev')).toBe(false);
    expect(onDisk('/profile/[octo]')).toBe(false);
    expect((await handler.get(`${ROUTE}/profile/octo-dev`, APP_PAGE))?.value.html).toBe(PAGE);
  });

  it('writes every other page to disk as before', async () => {
    await handler.set(`${ROUTE}/by/stars/2`, page('_N_T_/by/stars/2'), setCtx);

    expect(onDisk('/by/stars/2')).toBe(true);
  });

  it('never serves the file the build made of such a page, as it does for any other entry', async () => {
    const built = (pathname: string) => {
      const owner = { kind: 'APP_PAGE', sourceRoute: '/page' };
      const key = getRouteCacheKey(pathname, owner);
      const file = join(distDir, 'app', pathname);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(`${file}.html`, '<html>built</html>');
      writeFileSync(`${file}.rsc`, 'rsc');
      writeFileSync(`${file}.meta`, JSON.stringify({ headers: {}, routeCache: { key, owner, isFallback: false } }));
      return key;
    };

    // A ranking's page, and a route's own shell.
    for (const pathname of ['/by/stars/1', '/profile/[login]']) {
      expect((await handler.get(built(pathname), APP_PAGE))?.value.html, pathname).toBe('<html>built</html>');
    }
    for (const pathname of ['/package/npm/react', '/profile/torvalds', '/org/vercel', '/repo/torvalds/linux/used-by']) {
      const key = built(pathname);
      expect(await handler.get(key, APP_PAGE), pathname).toBeNull();
      await handler.set(key, page(''), setCtx);
      expect((await handler.get(key, APP_PAGE))?.value.html, pathname).toBe(PAGE);
    }
  });

  it('keeps no page made for an address with a query, in memory or on disk, and the plain one after it', async () => {
    for (const pathname of ['/profile/asked', '/by/stars/7']) {
      const key = `${ROUTE}${pathname}`;
      for (const query of ['?email=someone', '?a=1&b=2', '?']) {
        await handler.set(key, page('', htmlFor(`${pathname}${query}`)), setCtx);
        expect(await handler.get(key, APP_PAGE), `${pathname}${query}`).toBeNull();
        expect(onDisk(pathname)).toBe(false);
      }
      await handler.set(key, page('', htmlFor(pathname)), setCtx);
      expect((await handler.get(key, APP_PAGE))?.value.html).toBe(htmlFor(pathname));

      // Nor does a later one take the place of the page that is kept.
      await handler.set(key, page('', htmlFor(`${pathname}?email=someone`)), setCtx);
      expect((await handler.get(key, APP_PAGE))?.value.html).toBe(htmlFor(pathname));
    }
  });

  it('reads the query from the address alone where the page is shown for another one', () => {
    const shown = htmlFor('/asked/x?email=someone').replace('\\"q\\":\\"?email=someone\\"', '\\"q\\":\\"\\"');
    expect(shown).toContain('\\"q\\":\\"\\"');
    expect(isKept(page('', shown))).toBe(false);
  });

  it('is not misled by a text in the page that looks like an address', () => {
    const text = JSON.stringify(JSON.stringify({ c: ['', 'x'], q: '' }));
    expect(isKept(page('', `${text}${htmlFor('/profile/x?email=someone')}`))).toBe(false);
  });

  it('keeps a page whose html has no address only while it waits for its data', () => {
    expect(isKept(page('', '<html>page</html>'))).toBe(false);
    expect(isKept({ ...page('', '<html>shell</html>'), postponed: 'state' })).toBe(true);
    // A route's own shell, which only a build makes, has no data at all.
    expect(isKept({ ...page('', '<html>shell</html>'), rscData: undefined, postponed: 'state' })).toBe(true);
    expect(isKept({ kind: 'APP_ROUTE', body: Buffer.from('?a=1') })).toBe(true);
    expect(isKept(null)).toBe(true);
  });

  it('reads the query of a page that waits for its data in the data a prefetch is sent', async () => {
    const shellFor = (address: string) => ({ ...page('', '<html>shell</html>', dataFor(address)), postponed: 'state' });
    const key = `${ROUTE}/contribute/pr/acme/rocket/8`;
    for (const query of ['?email=someone', '?a=1&b=2', '?next=/a/b', String.raw`?a=\\`]) {
      await handler.set(key, shellFor(`/contribute/pr/acme/rocket/8${query}`), setCtx);
      expect(await handler.get(key, APP_PAGE), query).toBeNull();
    }
    await handler.set(key, shellFor('/contribute/pr/acme/rocket/8'), setCtx);
    expect(await handler.get(key, APP_PAGE)).not.toBeNull();
    // Written another way, it cannot be read, so the page is not kept.
    expect(isKept({ ...page('', '<html>shell</html>', '0:{"address":"/x"}'), postponed: 'state' })).toBe(false);
    expect(isKept(page('', PAGE, '0:{"address":"/x"}'))).toBe(false);
  });

  it("keeps a page made for a prefetch, whose address holds Next's own hash alone", () => {
    const madeFor = (address: string) => page('', htmlFor(address), dataFor(address));
    for (const own of ['?_rsc=xhdorIanPcIpYSsE', '?_rsc=_i_aeImnuN6u1u1r', '?_rsc=', '?_rsc']) {
      expect(isKept(madeFor(`/by/stars/7${own}`)), own).toBe(true);
    }
    for (const other of [
      '?_rsc=someone',
      '?_rsc=someone@example.com',
      '?_rsc=xhdorIanPcIpYSsE&a=1',
      '?_rsc=xhdorIanPcIpYSsE/a',
      '?a=1&_rsc=xhdorIanPcIpYSsE',
      '?_rscx=xhdorIanPcIpYSsE',
    ]) {
      expect(isKept(madeFor(`/by/stars/7${other}`)), other).toBe(false);
    }
  });

  it('reads an address with brackets, quotes and backslashes in it', () => {
    for (const address of ['/profile/[octo]', '/a]/b', '/a"],"q":"/b', String.raw`/a\b`]) {
      expect(isKept(page('', htmlFor(address), dataFor(address))), address).toBe(true);
      const asked = `${address}?email=someone`;
      expect(isKept(page('', htmlFor(asked), dataFor(asked))), asked).toBe(false);
    }
  });

  it('stops serving a kept page once a refresh expires its tag', async () => {
    const kept = Date.UTC(2026, 0, 1);
    setClocks(kept);
    await handler.set(`${ROUTE}/repo/acme/rocket`, page('_N_T_/layout,repo:acme/rocket'), setCtx);
    setClocks(kept + 1_000);
    expect(await handler.get(`${ROUTE}/repo/acme/rocket`, APP_PAGE)).not.toBeNull();

    await handler.revalidateTag('repo:acme/rocket', { expire: 0 });
    setClocks(kept + 1_001);

    expect(await handler.get(`${ROUTE}/repo/acme/rocket`, APP_PAGE)).toBeNull();
  });
});
