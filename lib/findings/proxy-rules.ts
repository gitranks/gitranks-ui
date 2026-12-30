import { type FindingsState, findingsDraftOf, findingsStateOf } from './address-gate';
import {
  FINDINGS_WAIT_PATH,
  type FindingsAddress,
  findingsAddressOf,
  findingsDraftKeyOf,
  findingsGonePath,
  findingsSelfPath,
  isFindingsPath,
} from './paths';
import { findingsPagesOn } from './switch';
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

function answerOf(address: FindingsAddress, state: FindingsState): RouteState {
  switch (state.kind) {
    case 'public':
      return shownAt(address, state.selfCanonical);
    case 'withdrawn':
      return { kind: 'gone', path: findingsGonePath(state.at), status: 410 };
    case 'none':
      return MISSING;
    case 'unread':
      return WAIT;
  }
}

/** An address with a slash at its end, without it. */
const slashless = (pathname: string): string | null => {
  const path = pathname.replace(/\/$/, '');
  return path !== pathname && findingsAddressOf(path) ? path : null;
};

/**
 * The findings' pages. A page's own data may be an hour old, so what an address answers is asked of the API for every
 * request: a page that was withdrawn (410) or taken away (404) is never shown at its address. A 404 and a 410 are said
 * only when the API said so; when it cannot be read the answer is a 503.
 */
export const findingsSection: Section = {
  name: 'findings',
  owns: ({ pathname }) => isFindingsPath(pathname),
  rules: [
    rule({
      name: 'every address while the pages are off',
      methods: ALL,
      match: () => (findingsPagesOn() ? null : NOT_FOUND),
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
      ask: async (address) => answerOf(address, await findingsStateOf(address.path)),
    }),
    rule({
      name: 'any other address, the views only the proxy shows among them',
      methods: ALL,
      match: ({ pathname }) => (findingsDraftKeyOf(pathname) || findingsAddressOf(pathname) ? null : NOT_FOUND),
    }),
  ],
};
