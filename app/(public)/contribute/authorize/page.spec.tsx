import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { graphqlDirect, currentSessionToken, loadContributeSetupState } = vi.hoisted(() => ({
  graphqlDirect: vi.fn(),
  currentSessionToken: vi.fn(),
  loadContributeSetupState: vi.fn(),
}));
vi.mock('server-only', () => ({}));
vi.mock('next-auth/react', () => ({ signIn: vi.fn(), signOut: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock('@/auth', () => ({
  auth: async () => ({ user: { githubLogin: 'new-person' }, expires: '2099-01-01' }),
}));
vi.mock('@/lib/auth/session-token', () => ({ currentSessionToken }));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect }));
vi.mock('@/lib/workspace/setup/setup.data', () => ({ loadContributeSetupState }));
vi.mock('@/lib/workspace/mcp/mcp-oauth.actions', () => ({ approveContributeOAuth: vi.fn() }));
vi.mock('@/lib/contribute/review-sign-in.actions', () => ({ approveContributeOAuthAsReviewer: vi.fn() }));
vi.mock('@/lib/workspace/setup/setup.actions', () => ({ retryContributeSetup: vi.fn() }));

const { default: AuthorizePage } = await import('./page');

const ID = 'aBcDeFgHiJkLmNoPqRsTuVwXyZ0123456789-_abcde';
const REQUEST = {
  status: 'PENDING',
  clientName: 'Claude Code',
  clientWhere: { kind: 'LOOPBACK', label: 'this computer' },
  previewAllowed: true,
  reusesConnection: false,
  replaces: null,
  waiting: { count: 0 },
};
const TOKEN = {
  githubLogin: 'new-person',
  githubNodeId: 'U_kgDOAAjmPw',
  email: 'new@example.com',
  verifiedEmail: 'new@example.com',
  authMode: 'identity',
};

/** The page's own async part, run once as the server renders it, and the markup of what it answered. */
const render = async (query: Record<string, string> = {}) => {
  const props = { searchParams: Promise.resolve({ request: ID, ...query }) };
  const page = AuthorizePage(props as unknown as Parameters<typeof AuthorizePage>[0]) as ReactElement<{
    children: ReactElement<{ children: ReactElement<typeof props> }>;
  }>;
  const authorize = page.props.children.props.children;
  expect(isValidElement(authorize)).toBe(true);
  const run = authorize.type as unknown as (given: typeof props) => Promise<ReactNode>;
  return renderToStaticMarkup(await run(authorize.props));
};

describe('the consent page, as the server renders it', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    graphqlDirect.mockResolvedValue({ contributeOAuthRequest: REQUEST, contributeOpen: true });
    currentSessionToken.mockReset();
    currentSessionToken.mockResolvedValue(TOKEN);
    loadContributeSetupState.mockReset();
  });

  it('asks a new account to allow in its first render: one read, by what GitHub said at the sign-in', async () => {
    const html = await render();
    expect(html).toContain('data-authorize="allow"');
    expect(html).toContain('@new-person');
    expect(graphqlDirect).toHaveBeenCalledTimes(1);
    expect(graphqlDirect.mock.calls[0].slice(1)).toEqual([
      { requestId: ID },
      {
        source: 'ssr',
        githubLogin: 'new-person',
        accountGithubNodeId: 'U_kgDOAAjmPw',
        accountEmail: 'new@example.com',
        accountEmailVerified: true,
      },
    ]);
    expect(loadContributeSetupState).not.toHaveBeenCalled();
  });

  it('sends a session from before through the sign-in once, then asks to allow', async () => {
    const { githubNodeId: _id, ...before } = TOKEN;
    currentSessionToken.mockResolvedValue(before);
    graphqlDirect.mockResolvedValue({ contributeOAuthRequest: null, contributeOpen: true });
    const first = await render();
    expect(first).toContain('data-authorize="sign-in-again"');
    expect(first).not.toContain('data-authorize="allow"');
    expect(loadContributeSetupState).not.toHaveBeenCalled();

    currentSessionToken.mockResolvedValue(TOKEN);
    graphqlDirect.mockResolvedValue({ contributeOAuthRequest: REQUEST, contributeOpen: true });
    expect(await render({ again: '1' })).toContain('data-authorize="allow"');
  });

  it('asks a session from before to allow with no redirect when GitRanks knows the account', async () => {
    const { githubNodeId: _id, ...before } = TOKEN;
    currentSessionToken.mockResolvedValue(before);
    expect(await render()).toContain('data-authorize="allow"');
  });

  it('never sends anyone twice, and says why a removed or company-managed account has no Allow', async () => {
    const { githubNodeId: _id, ...before } = TOKEN;
    graphqlDirect.mockResolvedValue({ contributeOAuthRequest: null, contributeOpen: true });
    for (const token of [before, TOKEN]) {
      currentSessionToken.mockResolvedValue(token);
      loadContributeSetupState.mockResolvedValue('removed');
      const removed = await render({ again: '1' });
      expect(removed).toContain('Not open to your GitHub account');
      loadContributeSetupState.mockResolvedValue('managed');
      const managed = await render({ again: '1' });
      expect(managed).toContain('data-managed-sign-out');
      for (const html of [removed, managed]) {
        expect(html).not.toContain('data-authorize="allow"');
        expect(html).not.toContain('data-authorize="sign-in-again"');
      }
    }
  });
});
