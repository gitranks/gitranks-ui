// The page cache (`cacheHandler` in next.config.ts): Next's own file-system cache, except that the pages of one
// developer, organization, repository, package, post or pull request timeline are kept in memory only.
//
// Those routes render each URL whole before answering (their real 404 and 308 come from that), and Next would then
// write every URL a visitor or crawler opens to `.next/server/route-cache`, a few hundred KB each. In memory they share
// Next's own size-bounded LRU (`cacheMaxMemorySize`, 50 MB by default) with the rest of the page cache, and a restart
// drops them, so a page never outlives the in-memory tag expiry that a refresh relies on. An expired tag still makes the
// page render again: Next's own code reads the memory.
//
// Nor are they read from disk. The build renders one URL of each such route, for the route to have no fallback shell, and
// Next would serve that file whenever the page is not in memory: on the first visit, again each time the LRU drops a
// newer render, and after a restart in place, which forgets the refreshes. It can be hours old, or empty where the build
// asks the API nothing. Not found, the page renders like any other URL of its route.
//
// Plain CommonJS: Next loads this file by path at run time, outside the app bundle.
const FileSystemCache = require('next/dist/server/lib/incremental-cache/file-system-cache').default;

/** The request path inside a response key: `/route-cache/APP_PAGE/<route hash>/$/profile/x` → `/profile/x`. */
function pathnameOf(key) {
  const marker = typeof key === 'string' ? key.indexOf('/$/') : -1;
  return marker === -1 ? null : key.slice(marker + 2);
}

const MEMORY_ONLY = /^\/(?:profile|org|repo|insights|package|contribute\/pr)\//;

/** Whether the entry for `key` stays in memory: a page of one of those routes. */
function isMemoryOnly(key) {
  const pathname = pathnameOf(key);
  return pathname !== null && MEMORY_ONLY.test(pathname);
}

/** Whether `key` is a route's own entry, `/profile/[login]`: a shell with nobody's data, which only a build makes. */
const isShell = (key) => pathnameOf(key).includes('/[');

const noFile = () => {
  throw new Error('A page kept in memory only is not read from disk');
};
/** A file system with no file in it, as Next's cache reads one. */
const NO_FILES = { existsSync: () => false, readFile: async () => noFile(), readFileSync: noFile };

class PageCacheHandler extends FileSystemCache {
  constructor(ctx) {
    super(ctx);
    // The same cache without the disk: its memory store is the one the parent uses (a static of the class).
    this.memoryOnly = new FileSystemCache({ ...ctx, fs: { ...ctx.fs, ...NO_FILES }, flushToDisk: false });
  }

  async get(key, ctx) {
    return isMemoryOnly(key) && !isShell(key) ? this.memoryOnly.get(key, ctx) : super.get(key, ctx);
  }

  async set(key, data, ctx) {
    return isMemoryOnly(key) ? this.memoryOnly.set(key, data, ctx) : super.set(key, data, ctx);
  }
}

module.exports = PageCacheHandler;
module.exports.isMemoryOnly = isMemoryOnly;
