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

/** A page as Next renders it for `address`: the address, split at its slashes, and its query are in the page's scripts. */
const htmlFor = (address: string) => {
  const query = address.includes('?') ? address.slice(address.indexOf('?')) : '';
  const row = `0:${JSON.stringify({ P: null, c: address.split('/'), q: query, i: false })}\n`;
  return `<html>page<script>self.__next_f.push(${JSON.stringify([1, row])})</script></html>`;
};
const PAGE = htmlFor('/x');

const page = (tags: string, html = PAGE) => ({
  kind: 'APP_PAGE',
  html,
  rscData: Buffer.from('rsc'),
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

describe('a render whose refresh failed, which Next stores a second time', () => {
  const again = { ...setCtx, cacheControl: { revalidate: 30, expire: 3600 } };
  const short = { ...setCtx, cacheControl: { revalidate: 300, expire: 3600 } };
  const FINDING = `${ROUTE}/findings/rust-stars-2026-11-k3f7q2ma`;
  const start = Date.UTC(2026, 5, 1);

  it('keeps the age of a finding, so its hour does not start again with each failure', async () => {
    setClocks(start);
    await handler.set(FINDING, page('findings:rust-stars-2026-11-k3f7q2ma'), short);
    setClocks(start + 400_000);
    const held = await handler.get(FINDING, APP_PAGE);
    await handler.set(FINDING, held?.value, again);
    expect(await handler.get(FINDING, APP_PAGE)).toMatchObject({
      lastModified: start,
      cacheControl: short.cacheControl,
    });
  });

  it('does not bring back a finding whose tag expired while the refresh ran', async () => {
    setClocks(start);
    await handler.set(FINDING, page('findings:rust-stars-2026-11-k3f7q2ma'), short);
    setClocks(start + 400_000);
    const held = await handler.get(FINDING, APP_PAGE);
    await handler.revalidateTag('findings:rust-stars-2026-11-k3f7q2ma', { expire: 0 });
    setClocks(start + 401_000);
    await handler.set(FINDING, held?.value, again);
    expect(await handler.get(FINDING, APP_PAGE)).toBeNull();

    // A new render is kept as ever.
    await handler.set(FINDING, page('findings:rust-stars-2026-11-k3f7q2ma'), short);
    expect(await handler.get(FINDING, APP_PAGE)).not.toBeNull();
  });
});

/** Writes a page as the build does, with the status it stores, and answers its key. */
const built = (pathname: string) => {
  const owner = { kind: 'APP_PAGE', sourceRoute: '/page' };
  const key = getRouteCacheKey(pathname, owner);
  const file = join(distDir, 'app', pathname);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(`${file}.html`, '<html>built</html>');
  writeFileSync(`${file}.rsc`, 'rsc');
  const routeCache = { key, owner, isFallback: false };
  writeFileSync(`${file}.meta`, JSON.stringify({ status: 200, headers: {}, routeCache }));
  return key;
};

describe('page cache handler', () => {
  it('keeps the pages of a developer, an organization, a repository, a package, a post, a timeline or a finding in memory only', () => {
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
      '/findings/rust-stars-2026-11-k3f7q2ma',
      '/findings/monthly/2026-11',
      '/findings/self/rust-stars-2026-11-k3f7q2ma/7k2x',
      '/findings/gone/2026-12-14/rust-stars-2026-11-k3f7q2ma',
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
      // The build's copy, which names no address that was asked: a draft's is a secret.
      '/findings/wait',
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

  it("shows the build's notice at a findings address that cannot be read, with a 503", async () => {
    const key = built('/findings/wait');
    for (const _time of ['first', 'second']) {
      const entry = await handler.get(key, APP_PAGE);
      expect(entry?.value).toMatchObject({ html: '<html>built</html>', status: 503 });
    }
    expect((await handler.get(built('/by/stars/3'), APP_PAGE))?.value.status).toBe(200);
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

  it('keeps a page without an address only while it is a shell that waits for its data', () => {
    expect(isKept(page('', '<html>page</html>'))).toBe(false);
    expect(isKept({ ...page('', '<html>shell</html>'), postponed: 'state' })).toBe(true);
    expect(isKept({ kind: 'APP_ROUTE', body: Buffer.from('?a=1') })).toBe(true);
    expect(isKept(null)).toBe(true);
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
