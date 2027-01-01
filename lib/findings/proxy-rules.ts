import { findingsDraftOf, findingsStateOf } from './address-gate';
import {
  FINDINGS_ALL,
  FINDINGS_FEED_PATH,
  FINDINGS_INDEX_PATH,
  FINDINGS_INDEX_VIEW_PATH,
  FINDINGS_SITEMAP_PATH,
  FINDINGS_WAIT_PATH,
  type FindingsAddress,
  findingsAddressOf,
  findingsDraftKeyOf,
  findingsGonePath,
  findingsSelfPath,
  findingsTextAddressOf,
  findingsTextPath,
  findingsTextViewPath,
  isFindingsFilePath,
  isFindingsPath,
} from './paths';
import { findingsListsOn, findingsPagesOn } from './switch';
import { ALL, type Invalid, type RouteState, rule, type Section } from '@/lib/proxy/rules';

const MISSING: RouteState = { kind: 'missing' };
const NOT_FOUND: Invalid = { invalid: MISSING };
/** The state could not be read: a short 503, for search engines too. */
const WAIT: RouteState = { kind: 'gone', path: FINDINGS_WAIT_PATH, status: 503, retryAfter: 60 };

/**
 * A page at its own address is itself. With an ending it is shown from its own address, so that made-up endings cost
 * no page of their own, but for an ending the page names as an address of its own.
 */
function shownAt({ kind, key, path, ending }: FindingsAddress, selfCanonical: readonly string[]): RouteState {
  if (ending === null) return { kind: 'page' };
  if (kind === 'finding' && selfCanonical.includes(ending)) {
    const headers = { 'X-Robots-Tag': 'noindex' };
    return { kind: 'show', path: findingsSelfPath(key, ending), cache: 'session', headers };
  }
  return { kind: 'show', path, cache: 'session' };
}

/** What the address of a page, or of something made of it, answers; `shown`: when the page is public. */
async function answerOf(
  { key, path }: FindingsAddress,
  shown: (selfCanonical: readonly string[]) => RouteState,
): Promise<RouteState> {
  const state = await findingsStateOf(path);
  switch (state.kind) {
    case 'public':
      return shown(state.selfCanonical);
    case 'withdrawn':
      return { kind: 'gone', path: findingsGonePath(key, state.at), status: 410 };
    case 'none':
      return MISSING;
    // No page's address is the list's: as good as no answer.
    case 'list':
    case 'unread':
      return WAIT;
  }
}

/** An address with a slash at its end, without it. */
const slashless = (pathname: string): string | null => {
  const path = pathname.replace(/\/$/, '');
  if (path === pathname) return null;
  return findingsAddressOf(path) || (path === FINDINGS_INDEX_PATH && findingsListsOn()) ? path : null;
};

const INDEX: RouteState = { kind: 'show', path: FINDINGS_INDEX_VIEW_PATH, cache: 'session' };
/** An address whose own route answers, and says who may keep the answer: no session and no cookie comes near it. */
const itself = ({ pathname, search }: URL): RouteState => ({
  kind: 'show',
  path: `${pathname}${search}`,
  cache: 'route',
});
const textOf = (key: string): RouteState => ({ kind: 'show', path: findingsTextViewPath(key), cache: 'session' });

/** Whether an address is the findings', in any spelling the router reads as one: a spelling no rule knows is a 404. */
function isOwn(pathname: string): boolean {
  try {
    const path = decodeURIComponent(pathname);
    return isFindingsPath(path) || path === FINDINGS_SITEMAP_PATH;
  } catch {
    return isFindingsPath(pathname);
  }
}

/**
 * The findings' pages. A page's own data may be an hour old, so what an address answers is asked of the API for every
 * request: a page that was withdrawn (410) or taken away (404) is never shown at its address. A 404 and a 410 are said
 * only when the API said so; when it cannot be read the answer is a 503.
 */
export const findingsSection: Section = {
  name: 'findings',
  owns: ({ pathname }) => isOwn(pathname),
  rules: [
    rule({
      name: 'every address while the pages are off',
      methods: ALL,
      match: () => (findingsPagesOn() ? null : NOT_FOUND),
    }),
    rule({
      name: 'a data file',
      methods: ALL,
      match: (url) => (isFindingsFilePath(url.pathname) ? url : null),
      after: itself,
    }),
    rule({
      name: "a page's address with a slash at its end: the one without",
      methods: ALL,
      match: ({ pathname }) => slashless(pathname),
      after: (path) => ({ kind: 'moved', path, status: 308, keepSearch: true }),
    }),
    rule({
      name: 'a draft, by its key',
      methods: ALL,
      match: ({ pathname }) => findingsDraftKeyOf(pathname),
      async ask(key) {
        const draft = await findingsDraftOf(key);
        if (draft === 'unread') return WAIT;
        return draft === 'none' ? MISSING : { kind: 'page' };
      },
    }),
    rule({
      name: "a finding's page and a month's report, with an ending or without",
      methods: ALL,
      match: ({ pathname }) => findingsAddressOf(pathname),
      ask: (address) => answerOf(address, (selfCanonical) => shownAt(address, selfCanonical)),
    }),
    rule({
      name: 'every address of the lists while they are off',
      methods: ALL,
      match: ({ pathname }) =>
        findingsListsOn() || findingsDraftKeyOf(pathname) || findingsAddressOf(pathname) ? null : NOT_FOUND,
    }),
    rule({
      name: 'the sitemap',
      methods: ALL,
      match: (url) => (url.pathname === FINDINGS_SITEMAP_PATH ? url : null),
      after: itself,
    }),
    rule({
      name: 'the index of the pages',
      methods: ALL,
      match: ({ pathname }) => (pathname === FINDINGS_INDEX_PATH ? pathname : null),
      async ask(path) {
        const { kind } = await findingsStateOf(path);
        if (kind === 'list') return INDEX;
        return kind === 'none' ? MISSING : WAIT;
      },
    }),
    rule({
      name: "a page's text copy, there while the page is",
      methods: ALL,
      match: ({ pathname }) => findingsTextAddressOf(pathname),
      ask: (address) => answerOf(address, () => textOf(address.key)),
    }),
    // Its route reads the list the site holds, and says itself when there is none.
    rule({
      name: "the index's text copy",
      methods: ALL,
      match: ({ pathname }) => (pathname === findingsTextPath(FINDINGS_INDEX_PATH) ? pathname : null),
      after: () => textOf(FINDINGS_ALL),
    }),
    rule({
      name: 'any other address, the views only the proxy shows among them',
      methods: ALL,
      match: ({ pathname }) =>
        findingsDraftKeyOf(pathname) || findingsAddressOf(pathname) || pathname === FINDINGS_FEED_PATH
          ? null
          : NOT_FOUND,
    }),
  ],
};
