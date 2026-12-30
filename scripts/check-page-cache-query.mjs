// After `next build`: the built site keeps no page made for an address with a query. Next writes the address it was
// asked for into the page and keeps the page under its path alone, so a kept one would send the first visitor's query
// to the next. `lib/cache/page-cache-handler.cjs` refuses such a page by reading that address, in Next's own format,
// which a new Next can change without a word. So this reads the real bytes, twice:
//
// - every page the build made holds its address where the handler reads it, or waits for its data;
// - the built site is started, and each page of `PAGES` is asked for with a query and then without, as another visitor:
//   the query is in no byte of the second answer, its headers, its navigation answer or a file of the page cache.
//
// The site it starts reads a stand-in API on this machine: every field of the committed schema answers a made-up value,
// so no real API is asked and no real data is in a page. It runs in `pnpm build`.
import { spawn } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildSchema, graphql, isEnumType, isListType, isNonNullType, isScalarType } from 'graphql';

const { isKept } = createRequire(import.meta.url)('../lib/cache/page-cache-handler.cjs');

/** What is asked for in the query, and must be in nobody else's answer. */
const MARK = 'query-of-one-visitor';
/** A finding's page the stand-in API says is withdrawn. */
const WITHDRAWN = 'withdrawn-stars-2026-11-k3f7q2ma';
const START_MS = 60_000;
const ANSWER_MS = 30_000;

/**
 * `kept`: whether the page cache holds the page, so a second plain request is answered from it. `status`: what the
 * address answers when it is not a 200.
 */
export const PAGES = [
  // In memory alone.
  { path: '/profile/octocat', kept: true },
  { path: '/findings/rust-stars-2026-11-k3f7q2ma', kept: true },
  // Shown through a rewrite: the query is in the address alone.
  { path: '/findings', kept: true },
  { path: `/findings/${WITHDRAWN}`, kept: true, status: 410 },
  // On disk too.
  { path: '/by/stars/7', kept: true },
  // Rendered per request.
  { path: '/learn/lessons/sets', kept: false },
];

/** The built pages the handler could not judge; `pages` holds each one's html and whether it waits for its data. */
export function builtPageProblems(pages) {
  if (!pages.some((page) => !page.postponed)) return ['the build made no complete page: nothing was checked'];
  return pages.flatMap(({ name, html, postponed }) =>
    isKept({ kind: 'APP_PAGE', html, postponed }) ? [] : [`${name}: its address is not where the page cache reads it`],
  );
}

/** What is wrong with the answers of a running site. `ask(address, headers)` gives `{ status, cache, bytes }`. */
export async function servedPageProblems(ask, filesHolding, pages = PAGES) {
  const problems = [];
  for (const { path, kept, status = 200 } of pages) {
    const own = await ask(`${path}?email=${MARK}`);
    if (own.status !== status) problems.push(`${path}: answered ${own.status} with a query, not ${status}`);
    // Without this the check would see nothing on a site whose pages no longer hold their address.
    if (!own.bytes.includes(MARK)) problems.push(`${path}: its own query is not in the page, so this check proves nothing`);

    const plain = await ask(path);
    if (plain.status !== status) problems.push(`${path}: answered ${plain.status}, not ${status}`);
    if (plain.bytes.includes(MARK)) problems.push(`${path}: the query of one visitor is in the answer to the next`);
    const again = await ask(path);
    if (again.bytes.includes(MARK)) problems.push(`${path}: the query of one visitor is in the page that is kept`);
    if (kept && again.cache !== 'HIT') problems.push(`${path}: the plain page is not kept (${again.cache ?? 'no cache'})`);

    await ask(`${path}?email=${MARK}`, { RSC: '1' });
    const navigation = await ask(path, { RSC: '1' });
    if (navigation.bytes.includes(MARK)) problems.push(`${path}: the query is in the answer to a navigation`);
  }
  for (const file of filesHolding(MARK)) problems.push(`${file}: the query is in a file of the page cache`);
  return problems;
}

/** The names a page checks against its own address. */
const VALUES = { login: 'octocat', githubLogin: 'octocat' };

/** The fields whose made-up value would say that nothing is there. */
const ANSWERS = {
  contentPageState: ({ path }) => ({
    state: path === '/findings' ? 'list' : path.endsWith(WITHDRAWN) ? 'withdrawn' : 'public',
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

/** The built site's own host name: at an address, Next takes a page the proxy shows for another site's. */
const HOST = 'localhost';

/** A port nothing listens on. */
async function freePort() {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, HOST, resolve));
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
      HOSTNAME: HOST,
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

/** The html of every page the build made. */
function builtPages(root) {
  const folder = join(root, '.next/server/app');
  return filesUnder(folder)
    .filter((file) => file.endsWith('.html'))
    .map((file) => ({
      name: file.slice(folder.length),
      html: readFileSync(file, 'utf8'),
      postponed: JSON.parse(readFileSync(file.replace(/html$/, 'meta'), 'utf8')).postponed,
    }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const pageCache = join(root, '.next/standalone/.next/server/route-cache');
  const filesHolding = (text) => filesUnder(pageCache).filter((file) => readFileSync(file).includes(text));
  const pages = builtPages(root);
  const problems = builtPageProblems(pages);

  const api = await startApi(root);
  try {
    const site = await startSite(root, api.url);
    try {
      problems.push(...(await servedPageProblems(site.ask, filesHolding)));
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
    `check-page-cache-query: ${pages.length} built pages, ${PAGES.length} asked with a query and without: ${problems.length ? 'FAILED' : 'ok'}`,
  );
  if (problems.length) process.exitCode = 1;
}
