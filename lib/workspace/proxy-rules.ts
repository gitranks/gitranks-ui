import { isByAttemptPath, isFairUseAnswerPath, isMyPath, settingUpHomeOf } from './path-matchers';
import { WORKSPACE_PATHS } from './paths';
import { requestWorkspaceAccess } from './preview-gate';
import { READ, type RouteState, rule, type Section } from '@/lib/proxy/rules';
import { hasSession } from '@/lib/proxy/session';

/**
 * What an account's access answers at an address, the workspace's or Contribute's. A company-managed one goes to
 * Contribute's home, which says why it can't be used; so does a new one being set up, carrying the step it was on. One
 * the pages are hidden from gets the real 404.
 */
export function accessStateOf(access: Awaited<ReturnType<typeof requestWorkspaceAccess>>, url: URL): RouteState {
  switch (access) {
    case 'managed':
      return { kind: 'moved', path: WORKSPACE_PATHS.contribute, status: 307, keepSearch: false };
    case 'setting-up':
      return { kind: 'moved', path: settingUpHomeOf(url), status: 307, keepSearch: false };
    case 'hidden':
      return { kind: 'missing' };
    case 'allowed':
    case 'signed-out':
      return { kind: 'page' };
  }
}

/** The workspace's sign-in, shown at the address that was asked, so the sign-in comes back to it. */
const SIGN_IN_HERE: RouteState = { kind: 'show', path: WORKSPACE_PATHS.pullRequests, cache: 'no-store' };

/**
 * Whether a path is one emails and agents link, whose page asks a visitor to sign in on the spot: the pages under
 * `/my`, and a fair-use message's answer page, though its address is under Contribute's.
 */
export const isSignInHerePath = (pathname: string): boolean => isMyPath(pathname) || isFairUseAnswerPath(pathname);

/**
 * The workspace's pages under `/my`, and a fair-use message's answer page. A visitor without a session (or with one the
 * server cannot read) goes on to the page, which asks them to sign in and comes back to the same address. A signed-in
 * account is asked about as on Contribute's pages.
 */
export const workspaceSection: Section = {
  name: 'workspace',
  claims: ({ pathname }) => isSignInHerePath(pathname),
  rules: [
    // A route that only redirects, so it has no page of its own to ask on.
    rule({
      name: 'the address by attempt, for a visitor',
      methods: READ,
      match: ({ pathname }, request) => (isByAttemptPath(pathname) && !hasSession(request) ? SIGN_IN_HERE : null),
      after: (signIn) => signIn,
    }),
    rule({
      name: 'who the workspace is open to',
      methods: READ,
      match: (url, request) => (hasSession(request) ? url : null),
      async ask(url, request) {
        const access = await requestWorkspaceAccess(request);
        return access === 'signed-out' && isByAttemptPath(url.pathname) ? SIGN_IN_HERE : accessStateOf(access, url);
      },
    }),
  ],
};
