import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next-auth/react', () => ({ signIn: vi.fn(), signOut: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock('@/lib/workspace/mcp/mcp-oauth.actions', () => ({ approveContributeOAuth: vi.fn() }));
vi.mock('@/lib/contribute/review-sign-in.actions', () => ({ approveContributeOAuthAsReviewer: vi.fn() }));
vi.mock('@/lib/workspace/setup/setup.actions', () => ({ retryContributeSetup: vi.fn() }));

const { AuthorizeScreen } = await import('./authorize-view');

import type { ContributeOAuthRequestFieldsFragment } from '@/lib/workspace/graphql/agent.generated';
import { afterAllowOf } from '@/lib/workspace/mcp/consent-words';

const ID = 'aBcDeFgHiJkLmNoPqRsTuVwXyZ0123456789-_abcde';
const REQUEST: ContributeOAuthRequestFieldsFragment = {
  status: 'PENDING',
  serverName: 'GitRanks Contribute',
  audience: 'CONTRIBUTE',
  words: 'DIRECT',
  clientName: 'Cursor',
  clientWhere: { kind: 'LOOPBACK', label: 'this computer' },
  previewAllowed: true,
  reusesConnection: false,
  replaces: null,
  waiting: { count: 7 },
};

const ask = (request: Partial<ContributeOAuthRequestFieldsFragment> = {}) =>
  renderToStaticMarkup(
    <AuthorizeScreen
      state={{ kind: 'pending', requestId: ID, login: 'octocat', request: { ...REQUEST, ...request } }}
    />,
  );

describe('which consent page a request gets', () => {
  it('gives every tool the same page: what a connection can do does not depend on the name it gives itself', () => {
    expect(ask({ words: 'BOTH' })).toBe(ask());
    const named = (clientName: string) => {
      const html = ask({ clientName, words: 'BOTH' });
      return html.slice(html.indexOf('data-authorize-words'), html.indexOf('data-authorize="allow"'));
    };
    expect(named('Codex')).toBe(named('ChatGPT'));
  });

  it.each([null, undefined, 'TODAY'] as const)('keeps the page as it was for %s', (words) => {
    const html = ask({ words });
    expect(html).toContain('data-authorize-how');
    expect(html).not.toContain('data-authorize-words');
  });

  it('keeps the page of GitRanks Build', () => {
    const html = ask({ words: 'BUILD', audience: 'BUILD', serverName: 'GitRanks Build' });
    expect(html).toContain('data-authorize-build-terms');
    expect(html).not.toContain('data-authorize-words');
  });
});

describe('the step after Allow, by tool', () => {
  it.each([
    ['Codex', 'start a new Codex session and say:', null],
    ['Claude Code', 'go back to Claude Code and say:', '/reload-plugins'],
    [null, 'go back to your tool and say:', null],
  ])('%s', (name, go, reload) => {
    expect(afterAllowOf(name)).toEqual({ go, reload });
  });
});
