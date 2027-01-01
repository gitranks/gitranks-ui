import type { Route } from 'next';

import type { ContributeMcpToken } from '@/lib/workspace/contribute.types';
import type {
  ContributeOAuthClientWhereFieldsFragment,
  ContributeOAuthRequestFieldsFragment,
} from '@/lib/workspace/graphql/agent.generated';
import { AUTHORIZE_PATH } from '@/lib/workspace/paths';

/**
 * An agent's sign-in to the MCP server: the consent page at `/contribute/authorize?request=<id>`. The server holds
 * the request; this page reads it, and Allow answers where the browser goes back to the agent.
 */

/** Whether the connection is an agent that signed in, not a personal token. */
export const isSignedInAgent = (token: Pick<ContributeMcpToken, 'kind'>): boolean => token.kind === 'OAUTH';

/** Whether the connection, or a request for one, reaches Contribute: any but an agent signed in to GitRanks Build alone. */
export const reachesContribute = (connection: { audience?: 'CONTRIBUTE' | 'BUILD' | null }): boolean =>
  connection.audience !== 'BUILD';

/**
 * The product a connection opens, by name: the one its agent signed in to; both for a personal token. Null while the
 * connection's own read did not answer.
 */
export function connectionProductOf(token: Pick<ContributeMcpToken, 'kind' | 'serverName'>): string | null {
  if (!token.kind) return null;
  return isSignedInAgent(token) ? token.serverName?.trim() || null : 'GitRanks Contribute and Build';
}

/** The personal tokens alone: their cap counts only them. */
export const personalTokensOf = (tokens: ContributeMcpToken[] | undefined): ContributeMcpToken[] =>
  (tokens ?? []).filter((token) => !isSignedInAgent(token));

/** Where Contribute's MCP server answers; Cancel goes back through it, so the agent hears the user said no. */
export const MCP_ORIGIN = 'https://mcp.gitranks.com';

/** A request's id: 32 random bytes, base64url. */
const REQUEST_ID = /^[A-Za-z0-9_-]{43}$/;

/** The request id from the page's query, or null for anything the server could not have made. */
export function requestIdOf(value: string | string[] | null | undefined): string | null {
  const first = Array.isArray(value) ? value[0] : value;
  return typeof first === 'string' && REQUEST_ID.test(first) ? first : null;
}

/** The consent page of one request: where the sign-in brings the user back. */
export const authorizeHrefOf = (requestId: string): Route =>
  `${AUTHORIZE_PATH}?request=${encodeURIComponent(requestId)}` as Route;

/**
 * The consent page once the person has been through GitHub's sign-in again (`AuthorizeSignInAgain`): the mark keeps the
 * page from sending them a second time.
 */
export const authorizeAgainHrefOf = (requestId: string): Route =>
  `${AUTHORIZE_PATH}?request=${encodeURIComponent(requestId)}&again=1` as Route;

/**
 * The directory reviewers' sign-in: a username and password that connect one review account, with no session here.
 * Shown as a link on the signed-out consent page; the API answers "not available" while no review account is set.
 */
export const REVIEW_SIGN_IN_SHOWN = true;

/** The consent page's review sign-in form for one request. */
export const authorizeReviewHrefOf = (requestId: string): Route =>
  `${AUTHORIZE_PATH}?request=${encodeURIComponent(requestId)}&review=1` as Route;

/** The review sign-in's fields at most (the API checks the same). */
export const REVIEW_USERNAME_MAX = 64;
export const REVIEW_PASSWORD_MAX = 200;

/**
 * Cancel: the MCP server tells the agent the user said no. It works signed out too. `cancelUrl`: the address the
 * request came with, of the server that asked; Contribute's own when it came with none, or with one off our servers.
 */
export const authorizeCancelHrefOf = (requestId: string, cancelUrl?: string | null): string =>
  isOurServerUrl(cancelUrl) ? cancelUrl : `${MCP_ORIGIN}/authorize-cancel?request=${encodeURIComponent(requestId)}`;

/** An `https:` address on a subdomain of gitranks.com, where the MCP servers answer. */
function isOurServerUrl(value: string | null | undefined): value is string {
  if (!value || !URL.canParse(value)) return false;
  const { protocol, hostname, port, username, password } = new URL(value);
  return protocol === 'https:' && hostname.endsWith('.gitranks.com') && !port && !username && !password;
}

/** The product a request asks to connect to, by name; Contribute when it does not say. */
export const productNameOf = (request: { serverName?: string | null } | null | undefined): string =>
  request?.serverName?.trim() || 'GitRanks Contribute';

/**
 * The name an app gave itself, as the page shows it: a trailing "(plugin:…)", which a tool adds for itself, is left out.
 * Null when it gave none.
 */
export const clientNameOf = (request: { clientName?: string | null }): string | null =>
  request.clientName?.replace(/\s*\(plugin:[^)]*\)\s*$/i, '').trim() || null;

/** Schemes that are never an app's own (private-use) scheme. */
const NOT_PRIVATE_USE = new Set([
  'http',
  'https',
  'javascript',
  'data',
  'file',
  'blob',
  'vbscript',
  'about',
  'ws',
  'wss',
  'ftp',
  'mailto',
  'intent',
]);
/** Apps that use a short scheme of their own, without a reverse-domain name. */
const NAMED_PRIVATE_USE = new Set(['cursor', 'vscode', 'vscode-insiders']);

/**
 * A native app's own scheme (RFC 8252 §7.1): a reverse-domain one (it holds a `.`), or one of the editors we name;
 * never a web or script scheme. `scheme` is `URL.protocol`, with or without its colon.
 */
export function isPrivateUseScheme(scheme: string): boolean {
  const name = scheme.replace(/:$/, '').toLowerCase();
  if (!/^[a-z][a-z0-9+.-]*$/.test(name) || NOT_PRIVATE_USE.has(name)) return false;
  return name.includes('.') || NAMED_PRIVATE_USE.has(name);
}

const LOOPBACK_HOSTS = new Set(['127.0.0.1', '[::1]', 'localhost']);

/**
 * Whether the browser may go to the agent's redirect: `https:` anywhere, `http:` to this computer only, or an app's own
 * scheme. Never `javascript:`, `data:`, `file:` or anything that does not parse.
 */
export function isSafeRedirect(redirectTo: unknown): redirectTo is string {
  if (typeof redirectTo !== 'string' || !redirectTo) return false;
  let url: URL;
  try {
    url = new URL(redirectTo);
  } catch {
    return false;
  }
  if (url.protocol === 'https:') return true;
  if (url.protocol === 'http:') return LOOPBACK_HOSTS.has(url.hostname.toLowerCase());
  return isPrivateUseScheme(url.protocol);
}

/** Where the page says the browser goes back to, and the warning for a web address we do not know. */
export function clientWhereTextOf(where: ContributeOAuthClientWhereFieldsFragment | null | undefined): {
  text: string;
  warning: string | null;
} {
  switch (where?.kind) {
    case 'LOOPBACK':
      return { text: 'an app on this computer', warning: null };
    case 'KNOWN':
      return { text: where.label, warning: null };
    case 'SCHEME':
      return { text: `the app that opens ${where.label} links`, warning: null };
    case 'WEB':
      return { text: where.label, warning: `Only continue if you started this from ${where.label}.` };
    default:
      return { text: 'an app you started this from', warning: null };
  }
}

/**
 * "7 issues are waiting for you."; null when none is. It names no project: issue details stay hidden until the person
 * asks to see an issue.
 */
export function waitingLineOf(
  waiting: Pick<ContributeOAuthRequestFieldsFragment['waiting'], 'count'> | null | undefined,
): string | null {
  const count = waiting?.count ?? 0;
  if (count < 1) return null;
  return count === 1 ? '1 issue is waiting for you.' : `${count.toLocaleString('en-US')} issues are waiting for you.`;
}

/** What the connected agent can do, as the consent page lists it. */
export const AGENT_CAN = [
  'see the issues picked for you, and take one;',
  'hand back changes for you to review here;',
  'see the issues you took and your pull requests.',
] as const;

/** What it can't. */
export const AGENT_CANNOT =
  "It won't be able to open a pull request, push, or post on GitHub (you approve each pull request here), or see your Claude key, settings or GitHub access.";
