// After `next build`: no visitor of the built site is sent another's query. Next writes the address it was asked for into
// a page, sends one page to everyone who asks for its path while it is drawn, and keeps it under that path alone. Two
// things stand against that: the proxy keeps the query from the pages drawn for several visitors
// (`lib/routing/shared-pages.ts`), and `lib/cache/page-cache-handler.cjs` refuses a page made for an address with one by
// reading that address, in Next's own format, which a new Next can change without a word. So this reads what was built,
// three times:
//
// - every page the build made holds its address where the handler reads it, or waits for its data;
// - every route whose pages are drawn for several visitors is on the proxy's list, and the list takes the query from no
//   other route's address;
// - the built site is started, and each page of `PAGES` is asked for with a query and then without, as another visitor,
//   and an address like it with and without at the same moment: the query is in no byte of the other's answers, their
//   headers, a navigation's or a prefetch's answer or a file of the page cache.
//
// The site it starts reads a stand-in API on this machine: every field of the committed schema answers a made-up value,
// so no real API is asked and no real data is in a page. It runs in `pnpm build`.
import { spawn } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire, registerHooks } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildSchema, graphql, isEnumType, isListType, isNonNullType, isScalarType } from 'graphql';

import { contentHeld } from '../lib/env.public.ts';

const { isKept } = createRequire(import.meta.url)('../lib/cache/page-cache-handler.cjs');

/** What is asked for in the query, and must be in nobody else's answer. */
const MARK = 'query-of-one-visitor';
/** Findings' pages the stand-in API says are withdrawn. */
const WITHDRAWN = ['withdrawn-stars-2026-11-k3f7q2ma', 'withdrawn-forks-2026-11-k3f7q2mb'];
const START_MS = 60_000;
const ANSWER_MS = 30_000;

/**
 * `kept`: whether the page cache holds the page, so a second plain request is answered from it. `atOnce`: another
 * address of its route, never asked before, for two visitors at the same moment. `holdsQuery`: the page sees this query.
 * `status`: what the address answers when it is not a 200. `waits`: it answers 404 in a build `CONTENT_HOLD` holds.
 *
 * @type {{ path: string, kept: boolean, atOnce?: string, query?: string, holdsQuery?: boolean, status?: number, waits?: boolean }[]}
 */
export const PAGES = [
  // Drawn once for several visitors, so its own query is not in it either. In memory alone, and on disk too.
  { path: '/profile/octocat', kept: true, atOnce: '/profile/octocat/ranks' },
  { path: '/by/stars/7', kept: true, atOnce: '/by/stars/9' },
  { path: '/findings/rust-stars-2026-11-k3f7q2ma', kept: true, atOnce: '/findings/monthly/2026-11', waits: true },
  // Shown through a rewrite, the last ones as gone.
  { path: '/findings', kept: true, waits: true },
  { path: `/findings/${WITHDRAWN[0]}`, kept: true, atOnce: `/findings/${WITHDRAWN[1]}`, status: 410, waits: true },
  // Partly static: what is kept is a shell, and the data a prefetch is sent.
  { path: '/contribute/pr/x/x/5', kept: false, atOnce: '/contribute/pr/x/x/6' },
  // Partly static too, and it reads this part of the query itself.
  { path: '/build/x', query: 'by', holdsQuery: true, kept: false },
  { path: '/contribute/maintainers', query: 'from', holdsQuery: true, kept: false },
  // Rendered per request.
  { path: '/learn/lessons/sets', holdsQuery: true, kept: false },
];

/** The pages to ask: in a held build not those that wait for the release, whose addresses answer 404 in it. */
export const pagesOf = (held) => PAGES.filter(({ waits }) => !(held && waits));

/** Pages first asked for by a prefetch, whose address holds a query of Next's own: kept like any other. */
export const PREFETCHED = ['/by/stars/8'];

/** What Next's client asks a prefetch with. */
const PREFETCH = { RSC: '1', 'next-router-prefetch': '1', 'next-router-segment-prefetch': '/_full' };

/** The built pages the handler could not judge; `pages` holds each one's html and data, and whether it waits for more. */
export function builtPageProblems(pages) {
  if (!pages.some((page) => !page.postponed)) return ['the build made no complete page: nothing was checked'];
  return pages.flatMap(({ name, ...page }) =>
    isKept({ kind: 'APP_PAGE', ...page }) ? [] : [`${name}: its address is not where the page cache reads it`],
  );
}

/**
 * The routes of a prerender manifest whose pages are drawn while the site runs and shared by path: those without a
 * fallback shell, and those of one address that are drawn again when they are old.
 */
export function sharedRoutesOf({ routes, dynamicRoutes }) {
  // A route handler has no data of its own; its answer holds no address.
  const isPage = ([, entry]) => entry.dataRoute !== null;
  const perName = Object.entries(dynamicRoutes)
    .filter(isPage)
    .filter(([route, entry]) => entry.fallback === null && (entry.fallbackSourceRoute ?? route) === route);
  const single = Object.entries(routes)
    .filter(isPage)
    .filter(([route, entry]) => (entry.srcRoute ?? route) === route && entry.initialRevalidateSeconds !== false);
  return [...perName, ...single].map(([route]) => route).sort();
}

/** An address of a route: a made-up name for each `[name]`. */
const addressOf = (route) => route.replace(/\[+(?:\.{3})?[^\]]+\]+/g, 'x');

/**
 * What is wrong with the proxy's list of shared pages, by what was built: `listed` is its routes, `others` every other
 * route of the site, and `searchOf` the query it lets an address keep, null for the whole.
 */
export function sharedPageProblems({ shared, listed, others, searchOf }) {
  if (shared.length === 0) return ['the build names no page drawn for several visitors: nothing was checked'];
  return [
    ...shared
      .filter((route) => !listed.includes(route))
      .map((route) => `${route}: drawn for several visitors, and not in lib/routing/shared-pages.ts`),
    ...others
      .filter((route) => searchOf(new URL(`http://site${addressOf(route)}?email=${MARK}`)) !== null)
      .map((route) => `${route}: lib/routing/shared-pages.ts takes its query, for a route with a name in its place`),
  ];
}

/** What is wrong with the answers of a running site. `ask(address, headers)` gives `{ status, cache, bytes }`. */
export async function servedPageProblems(ask, filesHolding, pages = PAGES, prefetched = PREFETCHED) {
  const problems = [];
  for (const { path, query = 'email', holdsQuery = false, kept, atOnce, status = 200 } of pages) {
    const address = `${path}?${query}=${MARK}`;
    const own = await ask(address);
    if (own.status !== status)
      problems.push(`${path}: answered ${own.status} for an address with a query, not ${status}`);
    // Without this the check would see nothing on a site whose pages no longer hold their address.
    if (holdsQuery && !own.bytes.includes(MARK))
      problems.push(`${path}: its own query is not in the page, so this check proves nothing`);
    if (!holdsQuery && own.bytes.includes(MARK)) problems.push(`${path}: a page drawn for several visitors holds a query`);

    const plain = await ask(path);
    if (plain.status !== status) problems.push(`${path}: answered ${plain.status}, not ${status}`);
    if (plain.bytes.includes(MARK)) problems.push(`${path}: the query of one visitor is in the answer to the next`);
    const again = await ask(path);
    if (again.bytes.includes(MARK)) problems.push(`${path}: the query of one visitor is in the page that is kept`);
    if (kept && again.cache !== 'HIT') problems.push(`${path}: the plain page is not kept (${again.cache ?? 'no cache'})`);

    await ask(address, { RSC: '1' });
    const navigation = await ask(path, { RSC: '1' });
    if (navigation.bytes.includes(MARK)) problems.push(`${path}: the query is in the answer to a navigation`);
    const prefetch = await ask(path, PREFETCH);
    if (prefetch.bytes.includes(MARK)) problems.push(`${path}: the query is in the answer to a prefetch`);

    if (!atOnce) continue;
    const [, ...others] = await Promise.all([
      ask(`${atOnce}?${query}=${MARK}`),
      ask(atOnce),
      ask(atOnce, PREFETCH),
    ]);
    if (others.some(({ bytes }) => bytes.includes(MARK)))
      problems.push(`${atOnce}: the query of one visitor is in an answer to another at the same moment`);
  }
  for (const path of prefetched) {
    await ask(path, PREFETCH);
    const { cache } = await ask(path, PREFETCH);
    if (cache !== 'HIT') problems.push(`${path}: a page made for a prefetch is not kept (${cache ?? 'no cache'})`);
  }
  for (const file of filesHolding(MARK)) problems.push(`${file}: the query is in a file of the page cache`);
  return problems;
}

/** The names a page checks against its own address. */
const VALUES = { login: 'octocat', githubLogin: 'octocat' };

/** The fields whose made-up value would say that nothing is there. */
const ANSWERS = {
  contentPageState: ({ path }) => ({
    state: path === '/findings' ? 'list' : WITHDRAWN.some((slug) => path.endsWith(slug)) ? 'withdrawn' : 'public',
    selfCanonical: [],
    withdrawnAt: '2026-01-02T00:00:00.000Z',
  }),
  contentPages: () => [],
};

/** A made-up value of a field's type; lists hold one item, and none far down, where types hold each other. */
function valueOf(type, field, depth) {
  if (isNonNullType(type)) return valueOf(type.ofType, field, depth);
  if (isListType(type)) return depth > 6 ? [] : [valueOf(type.ofType, field, depth + 1)];
  if (isEnumType(type)) return type.getValues()[0].value;
  if (isScalarType(type)) {
    if (type.name === 'Int' || type.name === 'Float') return 1;
    if (type.name === 'Boolean') return false;
    return /Date/.test(type.name) || /(?:At|Date)$/.test(field) ? '2026-01-01T00:00:00.000Z' : (VALUES[field] ?? 'x');
  }
  return { depth };
}

/** The stand-in API: its address and `close`. */
async function startApi(root) {
  const schema = buildSchema(readFileSync(join(root, 'types/generated/schema.graphql'), 'utf8'));
  const fieldResolver = (source, args, _context, info) =>
    source?.[info.fieldName] ??
    ANSWERS[info.fieldName]?.(args) ??
    valueOf(info.returnType, info.fieldName, (source?.depth ?? 0) + 1);
  const typeResolver = (_value, _context, _info, type) => schema.getPossibleTypes(type)[0].name;
  const server = createServer(async (request, response) => {
    let body = '';
    for await (const chunk of request) body += chunk;
    response.setHeader('content-type', 'application/json');
    try {
      const { query, variables } = JSON.parse(body);
      const answer = await graphql({ schema, source: query, variableValues: variables, fieldResolver, typeResolver });
      response.end(JSON.stringify(answer));
    } catch {
      response.statusCode = 404;
      response.end('{}');
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}

/** Every address of this machine, as in production: at one address, Next takes a page the proxy shows for another site's. */
const LISTEN = '0.0.0.0';
const HOST = '127.0.0.1';

/** A port nothing listens on. */
async function freePort() {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, LISTEN, resolve));
  const { port } = server.address();
  await new Promise((resolve) => server.close(resolve));
  return port;
}

/** Starts the built site on the stand-in API: none of the build's own settings reach it. */
async function startSite(root, api) {
  const port = await freePort();
  const placeholder = 'not-a-secret-a-check-of-the-built-site';
  const { PATH, Path, SystemRoot, TEMP, TMPDIR } = process.env;
  const site = spawn(process.execPath, [join(root, '.next/standalone/server.js')], {
    env: {
      ...{ PATH, Path, SystemRoot, TEMP, TMPDIR },
      NODE_ENV: 'production',
      PORT: String(port),
      HOSTNAME: LISTEN,
      URI_GITRANKS: api,
      INTERNAL_JWT_SECRET: placeholder,
      AUTH_SECRET: placeholder,
      AUTH_TRUST_HOST: 'true',
      FINDINGS_PAGES: 'pages,lists',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let log = '';
  for (const stream of [site.stdout, site.stderr]) stream.on('data', (chunk) => (log += chunk));

  const ask = async (address, headers = {}) => {
    const response = await fetch(`http://${HOST}:${port}${address}`, {
      headers,
      signal: AbortSignal.timeout(ANSWER_MS),
    });
    const bytes = `${JSON.stringify([...response.headers])}\n${await response.text()}`;
    return { status: response.status, cache: response.headers.get('x-nextjs-cache'), bytes };
  };
  const stop = async () => {
    if (site.exitCode !== null) return;
    const gone = new Promise((resolve) => site.once('exit', resolve));
    site.kill('SIGKILL');
    await gone;
  };
  for (const until = Date.now() + START_MS; ; ) {
    try {
      await ask('/robots.txt');
      return { ask, stop, log: () => log };
    } catch {
      if (site.exitCode !== null || Date.now() > until) {
        await stop();
        throw new Error(`the built site did not start:\n${log.slice(-2_000)}`);
      }
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
}

const filesUnder = (folder) =>
  existsSync(folder)
    ? readdirSync(folder, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => join(entry.parentPath, entry.name))
    : [];

/** Every page the build made: its html, and its data where the build wrote it. */
function builtPages(root) {
  const folder = join(root, '.next/server/app');
  return filesUnder(folder)
    .filter((file) => file.endsWith('.html'))
    .map((file) => ({
      name: file.slice(folder.length),
      html: readFileSync(file, 'utf8'),
      rscData: existsSync(file.replace(/html$/, 'rsc')) ? readFileSync(file.replace(/html$/, 'rsc')) : undefined,
      postponed: JSON.parse(readFileSync(file.replace(/html$/, 'meta'), 'utf8')).postponed,
    }));
}

/** The proxy's list and the site's routes, read from the source and from what was built. */
async function sharedPagesOf(root) {
  // The list is the site's own TypeScript, whose imports start with `@/`.
  registerHooks({
    resolve: (name, context, next) =>
      next(name.startsWith('@/') ? new URL(`../${name.slice(2)}.ts`, import.meta.url).href : name, context),
  });
  const { SHARED_PAGES, sharedSearchOf } = await import('../lib/routing/shared-pages.ts');
  const read = (file) => JSON.parse(readFileSync(join(root, '.next', file), 'utf8'));
  const listed = SHARED_PAGES.map(([route]) => route);
  const others = Object.values(read('app-path-routes-manifest.json')).filter((route) => !listed.includes(route));
  return { shared: sharedRoutesOf(read('prerender-manifest.json')), listed, others, searchOf: sharedSearchOf };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const pageCache = join(root, '.next/standalone/.next/server/route-cache');
  const filesHolding = (text) => filesUnder(pageCache).filter((file) => readFileSync(file).includes(text));
  const pages = builtPages(root);
  const sharedPages = await sharedPagesOf(root);
  const asked = pagesOf(contentHeld());
  const problems = [...builtPageProblems(pages), ...sharedPageProblems(sharedPages)];

  const api = await startApi(root);
  try {
    const site = await startSite(root, api.url);
    try {
      problems.push(...(await servedPageProblems(site.ask, filesHolding, asked)));
    } finally {
      await site.stop();
    }
    if (problems.length) console.error(site.log().slice(-2_000));
  } finally {
    api.close();
    // The pages made here hold made-up values: none may be in what is deployed.
    rmSync(pageCache, { recursive: true, force: true });
  }
  for (const problem of problems) console.error(`check-page-cache-query: ${problem}`);
  console.log(
    `check-page-cache-query: ${pages.length} built pages, ${sharedPages.shared.length} shared routes, ${asked.length} pages asked with a query and without${asked.length < PAGES.length ? ` (${PAGES.length - asked.length} left out, held by CONTENT_HOLD)` : ''}: ${problems.length ? 'FAILED' : 'ok'}`,
  );
  if (problems.length) process.exitCode = 1;
}
