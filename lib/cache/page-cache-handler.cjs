// The page cache (`cacheHandler` in next.config.ts): Next's own file-system cache, except that the pages of one
// developer, organization, repository, package, post, finding or pull request timeline are kept in memory only.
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
// And no page made for an address with a query is kept, in memory or on disk. Next writes the address it was asked for,
// query included, into the page, and keeps the page under its path alone: the next visitor of the plain address would be
// sent the first one's query, and a query can hold anything (an email, a token). Such a page is rendered at each request
// until somebody asks the plain address, whose page is then kept for both.
//
// Plain CommonJS: Next loads this file by path at run time, outside the app bundle.
const FileSystemCache = require('next/dist/server/lib/incremental-cache/file-system-cache').default;

/*
 * The notice at a findings address that cannot be read. It holds no data, and the build's copy is shown at every such
 * address: a copy made on request holds, in its source, the address it was made for, which can be a draft's secret one.
 * The build stores it with a 200, and a stored status goes before the proxy's, so the one it is shown with is set here.
 */
const UNREAD = '/findings/wait';
const asUnread = (entry) => (entry?.value ? { ...entry, value: { ...entry.value, status: 503 } } : entry);

/** The request path inside a response key: `/route-cache/APP_PAGE/<route hash>/$/profile/x` → `/profile/x`. */
function pathnameOf(key) {
  const marker = typeof key === 'string' ? key.indexOf('/$/') : -1;
  return marker === -1 ? null : key.slice(marker + 2);
}

// Of the findings, all but `UNREAD`.
const MEMORY_ONLY = /^\/(?:(?:profile|org|repo|insights|package|contribute\/pr)\/|findings\/(?!wait$))/;

/** Whether the entry for `key` stays in memory: a page of one of those routes. */
function isMemoryOnly(key) {
  const pathname = pathnameOf(key);
  return pathname !== null && MEMORY_ONLY.test(pathname);
}

/** Whether `key` is a route's own entry, `/profile/[login]`: a shell with nobody's data, which only a build makes. */
const isShell = (key) => pathnameOf(key).includes('/[');

/*
 * A finding's page is kept an hour at most, and not a moment after its tag expired: its text may be one that had to go.
 * When a refresh fails, Next stores the page it holds a second time, as if it were new. That would start the hour again
 * at each failure, and undo an expiry that came while the refresh ran. So a render of these is stored once.
 */
const FINDINGS = /^\/findings\//;
const storedFindings = new WeakSet();

/** Whether `data` is a finding's page that was stored before; it counts as stored from now on. */
function isStoredAgain(key, data) {
  if (!data || !FINDINGS.test(pathnameOf(key) ?? '')) return false;
  if (storedFindings.has(data)) return true;
  storedFindings.add(data);
  return false;
}

/** The address a page was made for, as Next writes it in its scripts: `"c":["","profile","x?a=1"],"q":"?a=1"`, escaped. */
const MADE_FOR = /\\"c\\":\[([^\]]*)\],\\"q\\":\\"([^"]*)\\"/g;

/**
 * Whether a page may be kept: the address it was made for has no query. A page shown for another address holds the query
 * in that address's last part alone, so both are read. A shell that still waits for its data holds no address. Any
 * other page without one is not kept: Next then writes it another way, which `scripts/check-page-cache-query.mjs`
 * stops a build for.
 */
function isKept(data) {
  if (data?.kind !== 'APP_PAGE') return true;
  const addresses = [...String(data.html).matchAll(MADE_FOR)];
  if (addresses.length === 0) return Boolean(data.postponed);
  return addresses.every(([, parts, query]) => query === '' && !parts.includes('?'));
}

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
    if (pathnameOf(key) === UNREAD) return asUnread(await super.get(key, ctx));
    return isMemoryOnly(key) && !isShell(key) ? this.memoryOnly.get(key, ctx) : super.get(key, ctx);
  }

  async set(key, data, ctx) {
    if (!isKept(data) || isStoredAgain(key, data)) return;
    return isMemoryOnly(key) ? this.memoryOnly.set(key, data, ctx) : super.set(key, data, ctx);
  }
}

module.exports = PageCacheHandler;
module.exports.isMemoryOnly = isMemoryOnly;
module.exports.isKept = isKept;
