import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next-auth/react', () => ({ signIn: vi.fn(), signOut: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock('@/lib/workspace/mcp/mcp-oauth.actions', () => ({ approveContributeOAuth: vi.fn() }));
vi.mock('@/lib/contribute/review-sign-in.actions', () => ({ approveContributeOAuthAsReviewer: vi.fn() }));
vi.mock('@/lib/workspace/setup/setup.actions', () => ({ retryContributeSetup: vi.fn() }));

const { AuthorizeScreen } = await import('./authorize-view');

import type { ContributeOAuthRequestFieldsFragment } from '@/lib/workspace/graphql/agent.generated';

const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replaceAll('&#x27;', "'")
    .replace(/\s+/g, ' ')
    .replace(/ ([.?])/g, '$1')
    .trim();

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

const card = (
  request: Partial<ContributeOAuthRequestFieldsFragment> = {},
  kind: 'pending' | 'approved' = 'pending',
) => {
  const html = renderToStaticMarkup(
    <AuthorizeScreen state={{ kind, requestId: ID, login: 'octocat', request: { ...REQUEST, ...request } }} />,
  );
  return { html, plain: text(html) };
};

describe('the consent page of an agent that opens the pull request itself', () => {
  it('says what GitRanks will and will not do, Allow, and the word to say', () => {
    const { html, plain } = card();
    expect(plain).toBe(
      'GitRanks Contribute Connect Cursor to GitRanks Contribute You are signed in to GitHub as @octocat. ' +
        'GitRanks will: find open-source issues that fit you follow the pull requests you open for them ' +
        'GitRanks will not push code, open pull requests or write comments in your name. Your own coding agent does that, after you say yes. ' +
        'Allow Cancel Then go back to Cursor and say: gitranks You can ask in your own language. ' +
        'Not @octocat? Use another GitHub account Allow goes back to an app on this computer. Privacy policy Terms',
    );
    expect(html).toContain('href="/privacy#contribute"');
    expect(html).toContain('href="/terms#contribute"');
  });

  it.each([
    ['Codex', 'Then start a new Codex session and say: gitranks You can ask'],
    [
      'Claude Code',
      'Then go back to Claude Code and say: gitranks If it does not know GitRanks yet, type /reload-plugins first.',
    ],
    ['', 'Then go back to your tool and say: gitranks'],
  ])('says what %s needs before it knows GitRanks', (clientName, line) => {
    expect(card({ clientName }).plain).toContain(line);
  });

  it('names a tool with no name "your tool"', () => {
    expect(card({ clientName: null }).plain).toContain('Connect your tool to GitRanks Contribute');
  });

  it('keeps the warning for a web address we do not know, and the connection it replaces', () => {
    const { plain } = card({
      clientWhere: { kind: 'WEB', label: 'agent.example' },
      replaces: { name: 'Cursor, May' },
    } as never);
    expect(plain).toContain('Only continue if you started this from agent.example.');
    expect(plain).toContain('Connecting this disconnects Cursor, May.');
  });

  it('says the word again once it is allowed already', () => {
    const { plain } = card({ status: 'APPROVED' }, 'approved');
    expect(plain).toContain('Already allowed');
    expect(plain).toContain('Then go back to Cursor and say: gitranks');
  });
});

describe('the consent page of a tool that may still have the earlier version', () => {
  it('says nothing of who opens the pull request, and ends with the way back', () => {
    const { plain } = card({ words: 'BOTH' });
    expect(plain).toContain('GitRanks will: find open-source issues that fit you');
    expect(plain).not.toMatch(/will not|say:|own language/);
    expect(plain).toContain('Allow Cancel Then go back to Cursor.');
  });
});

describe('the consent page of GitRanks Build', () => {
  it('says what Build does, in Build’s words', () => {
    const { plain } = card({ words: 'BUILD', audience: 'BUILD', serverName: 'GitRanks Build' });
    expect(plain).toContain('Connect Cursor to GitRanks Build');
    expect(plain).toContain('GitRanks will not write anything to GitHub.');
    expect(plain).toContain('Then go back to Cursor and say: gitranks build');
    expect(plain).not.toMatch(/issue|pull request/i);
  });
});

describe('a request that says no words, or today’s', () => {
  it.each([null, undefined, 'TODAY'] as const)('%s: the page as it was', (words) => {
    const { plain } = card({ words });
    expect(plain).toContain('How it works');
    expect(plain).toContain('It will be able to:');
    expect(plain).not.toContain('say: gitranks');
  });
});
