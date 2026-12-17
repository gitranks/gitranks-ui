import { type NextFetchEvent, NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GOLDEN, type GoldenAnswer, type GoldenGates, type GoldenRow } from './__fixtures__/proxy-golden';

/*
 * The proxy's golden master: what it answers today for a broad corpus of requests, one row each in
 * `__fixtures__/proxy-golden.ts`, with the answer written out in full (status, `Location`, the rewrite, `next()`,
 * `Cache-Control`, `Set-Cookie`, every other header, whether Auth.js ran and which gate was asked what). It is meant to
 * stay green, unchanged, while the proxy and the path modules it reads are split and refactored: a row that changes
 * is a change in behaviour. The edge cache keeps or skips a page by these answers, so a changed `Cache-Control` or
 * hint cookie on a ranking, entity or badge row is a cache regression.
 *
 * The modules mocked are the ones `proxy.spec.ts` mocks: Auth.js and every gate that asks the API. A gate answers what
 * the row's `gates` says, else its default below. Path parsing is never mocked: it is what the corpus pins.
 */

const ORIGIN = 'https://gitranks.com';

/** Auth.js's middleware, as `proxy.spec.ts` mocks it: an answer that sets its CSRF cookie. */
const withSession = vi.fn(
  (_request: unknown, _event: unknown) => new Response(null, { headers: { 'set-cookie': 'authjs.csrf-token=x' } }),
);
vi.mock('next-auth', () => ({ default: () => ({ auth: () => withSession }) }));

/** Every gate asked, in order, with what it was asked; and what each answers for the row being run. */
const gates = vi.hoisted(() => {
  const calls: { name: string; args: unknown[] }[] = [];
  const answers: Record<string, unknown> = {};
  const gate =
    (name: string) =>
    async (...args: unknown[]) => {
      calls.push({ name, args });
      return answers[name];
    };
  return { calls, answers, gate };
});

// The Interviews gate's module is marked server-only; the marker throws outside a server build.
vi.mock('server-only', () => ({}));

// Each gate's own module, with its gate functions alone replaced: every constant the proxy reads from it stays real.
vi.mock('./lib/workspace/preview-gate', async (original) => ({
  ...(await original<typeof import('./lib/workspace/preview-gate')>()),
  requestContributeAccess: gates.gate('requestContributeAccess'),
  requestWorkspaceAccess: gates.gate('requestWorkspaceAccess'),
  contributeOpen: gates.gate('contributeOpen'),
}));
vi.mock('./lib/contribute/ledger-gate', async (original) => ({
  ...(await original<typeof import('./lib/contribute/ledger-gate')>()),
  contributeLedgerOpen: gates.gate('contributeLedgerOpen'),
}));
vi.mock('./lib/contribute/pr-timeline-gate', async (original) => ({
  ...(await original<typeof import('./lib/contribute/pr-timeline-gate')>()),
  prTimelineGateOf: gates.gate('prTimelineGateOf'),
}));
vi.mock('./lib/learn/lesson-gate', async (original) => ({
  ...(await original<typeof import('./lib/learn/lesson-gate')>()),
  lessonGateOf: gates.gate('lessonGateOf'),
}));
vi.mock('./lib/learn/real-projects-gate', async (original) => ({
  ...(await original<typeof import('./lib/learn/real-projects-gate')>()),
  realProjectsGateOf: gates.gate('realProjectsGateOf'),
}));
vi.mock('./lib/learn/course-gate', async (original) => ({
  ...(await original<typeof import('./lib/learn/course-gate')>()),
  courseGateOf: gates.gate('courseGateOf'),
  checkGateOf: gates.gate('checkGateOf'),
  projectCourseGateOf: gates.gate('projectCourseGateOf'),
}));
vi.mock('./lib/learn/fix-gate', async (original) => ({
  ...(await original<typeof import('./lib/learn/fix-gate')>()),
  fixRouteGateOf: gates.gate('fixRouteGateOf'),
  fixByAttemptRouteGateOf: gates.gate('fixByAttemptRouteGateOf'),
  fixViewRouteGateOf: gates.gate('fixViewRouteGateOf'),
}));
vi.mock('./lib/interviews/interviews-gate', async (original) => ({
  ...(await original<typeof import('./lib/interviews/interviews-gate')>()),
  interviewsGateOf: gates.gate('interviewsGateOf'),
}));

/** The clock, frozen: a gate asked with it records `<now>`, and any other number as it is. */
const NOW = Date.UTC(2026, 0, 1, 12);
vi.useFakeTimers({ toFake: ['Date'], now: NOW });

/**
 * No request leaves the spec: a gate that moved out of the modules mocked above would ask the network, and fails
 * here instead. Every call is counted, so a gate that swallows the failure is caught by the last test.
 */
const fetches = { count: 0 };
vi.stubGlobal('fetch', () => {
  fetches.count += 1;
  throw new Error('unmocked gate');
});

const { default: proxy, config } = await import('./proxy');

/** What each gate answers unless the row says otherwise: the defaults of `proxy.spec.ts`. */
const DEFAULT_GATES: Required<GoldenGates> = {
  requestContributeAccess: 'hidden',
  requestWorkspaceAccess: 'hidden',
  contributeOpen: false,
  contributeLedgerOpen: false,
  prTimelineGateOf: { kind: 'page', partial: false, confirmed: true },
  lessonGateOf: { kind: 'page' },
  realProjectsGateOf: null,
  courseGateOf: { kind: 'page' },
  checkGateOf: { kind: 'page' },
  projectCourseGateOf: { kind: 'page' },
  fixRouteGateOf: { kind: 'page' },
  fixByAttemptRouteGateOf: { kind: 'missing' },
  fixViewRouteGateOf: { kind: 'page' },
  interviewsGateOf: 'closed',
};

/** The cookies a row's visitor sends: none, the session hint alone, or a session. Any other string is sent as is. */
const COOKIES: Record<string, string | null> = {
  none: null,
  hint: 'has-session=1',
  session: 'authjs.session-token=t',
};

const event = {} as NextFetchEvent;

/** Whether `config.matcher` lets the proxy run for the path, read as `proxy.spec.ts` reads it. */
const matched = (pathname: string) => new RegExp(`^${config.matcher[0]}$`).test(pathname);

/** A URL on the site's own origin as its path; any other kept whole. */
const local = (url: string) => (url.startsWith(ORIGIN) ? url.slice(ORIGIN.length) || '/' : url);

/** A gate's arguments as the row writes them: the request and the frozen clock by name, a single argument unwrapped. */
function askedWith(args: unknown[]): unknown {
  const named = args.map((arg) => (arg instanceof NextRequest ? '<request>' : arg === NOW ? '<now>' : arg));
  return named.length === 1 ? named[0] : named;
}

const HEADERS_OF_THEIR_OWN = new Set([
  'location',
  'x-middleware-rewrite',
  'x-middleware-next',
  'cache-control',
  'set-cookie',
]);

async function answerOf(row: GoldenRow): Promise<GoldenAnswer> {
  // Joined, not resolved: `//contribute` is a path here, not a host.
  const url = new URL(`${ORIGIN}${row.path}`);
  if (!matched(url.pathname)) return { matched: false };

  Object.assign(gates.answers, DEFAULT_GATES, row.gates);
  const cookie = row.who in COOKIES ? COOKIES[row.who] : row.who;
  const headers = new Headers(row.headers);
  if (cookie) headers.set('cookie', cookie);
  const request = new NextRequest(url, { method: row.method ?? 'GET', headers });

  const response = await proxy(request, event);
  if (!response) throw new Error(`no answer for ${row.path}`);

  const answer: GoldenAnswer = { status: response.status };
  const location = response.headers.get('location');
  if (location !== null) answer.location = local(location);
  const rewrite = response.headers.get('x-middleware-rewrite');
  if (rewrite !== null) answer.rewrite = local(rewrite);
  if (response.headers.get('x-middleware-next') !== null) answer.next = true;
  const cacheControl = response.headers.get('cache-control');
  if (cacheControl !== null) answer.cacheControl = cacheControl;
  const setCookie = response.headers.getSetCookie();
  if (setCookie.length > 0) answer.setCookie = setCookie;
  const other = Object.fromEntries([...response.headers].filter(([name]) => !HEADERS_OF_THEIR_OWN.has(name)));
  if (Object.keys(other).length > 0) answer.headers = other;
  if (withSession.mock.calls.length > 0) answer.auth = true;
  if (gates.calls.length > 0) {
    const asked: Record<string, unknown[]> = {};
    for (const { name, args } of gates.calls) asked[name] = [...(asked[name] ?? []), askedWith(args)];
    answer.asked = asked;
  }
  return answer;
}

const nameOf = (row: GoldenRow) =>
  [
    row.method ?? 'GET',
    row.path,
    `as ${row.who}`,
    row.headers ? JSON.stringify(row.headers) : '',
    row.gates ? JSON.stringify(row.gates) : '',
  ]
    .filter(Boolean)
    .join(' ');

/** Clears what the last row left: Auth.js's calls, the gates' calls and their answers. */
function reset() {
  withSession.mockClear();
  gates.calls.length = 0;
  for (const key of Object.keys(gates.answers)) delete gates.answers[key];
}

describe('proxy golden master', () => {
  beforeEach(reset);

  for (const [section, rows] of Object.entries(GOLDEN)) {
    describe(section, () => {
      it.each(rows.map((row) => [nameOf(row), row] as const))('%s', async (_name, row) => {
        expect(await answerOf(row)).toStrictEqual(row.expect);
      });
    });
  }

  // Runs the whole corpus itself, so it holds in any test order.
  it('asks every mocked gate somewhere in the corpus, and never the network', async () => {
    const asked = new Set<string>();
    for (const row of Object.values(GOLDEN).flat()) {
      reset();
      await answerOf(row);
      for (const { name } of gates.calls) asked.add(name);
    }
    expect([...asked].sort()).toEqual(Object.keys(DEFAULT_GATES).sort());
    expect(fetches.count).toBe(0);
  });
});
