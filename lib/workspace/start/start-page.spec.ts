import { describe, expect, it } from 'vitest';

import { startViewOf, startViews } from './__fixtures__/start-page';
import { startPromptOf } from './prompt';
import {
  agentNameOf,
  lastCallLabel,
  learnStartConnectionOf,
  learnStartIssueOf,
  learnStartNumberOf,
  learnStartRepoOf,
  mcpClientOfName,
  startBackOf,
  startIssueUrlOf,
  startPullRequestPathOf,
  startStepsOpen,
} from './start-page';
import type { ContributeMcpToken } from '@/lib/workspace/contribute.types';
import { startPath } from '@/lib/workspace/paths';

describe("the Start page's address", () => {
  it('names an issue by owner, repository and number, and nothing else', () => {
    expect(learnStartIssueOf('driftwood-js', 'driftwood', '934')).toEqual({
      repo: 'driftwood-js/driftwood',
      number: 934,
    });
    expect(learnStartIssueOf('acme', 'router.js', '1')).toEqual({ repo: 'acme/router.js', number: 1 });
    for (const [owner, name, number] of [
      ['acme', 'router', '0'],
      ['acme', 'router', '012'],
      ['acme', 'router', '1e3'],
      ['acme', 'router', '99999999999'],
      ['acme', '..', '1'],
      ['acme', 'a/b', '1'],
      ['-acme', 'router', '1'],
      ['ac.me', 'router', '1'],
      ['', 'router', '1'],
    ]) {
      expect(learnStartIssueOf(owner, name, number), `${owner}/${name}#${number}`).toBeNull();
    }
    expect(learnStartIssueOf(undefined, 'router', '1')).toBeNull();
  });

  it('takes back what the page sends its actions, and writes the paths the lists link', () => {
    expect(learnStartRepoOf('acme/router')).toBe('acme/router');
    expect(learnStartRepoOf('acme/router/x')).toBeNull();
    expect(learnStartRepoOf('acme')).toBeNull();
    expect(learnStartRepoOf(42)).toBeNull();
    expect(learnStartNumberOf(12)).toBe(12);
    expect(learnStartNumberOf(1.5)).toBeNull();
    expect(learnStartNumberOf('12')).toBeNull();
    const ref = { repo: 'driftwood-js/driftwood', issue: 934 };
    expect(startPath(ref)).toBe('/my/start/driftwood-js/driftwood/934');
    expect(startPath(ref, { from: 'learn' })).toBe('/my/start/driftwood-js/driftwood/934?from=learn');
    expect(startPath({ repo: 'a b/c', issue: 1 })).toBe('/my/start/a%20b/c/1');
  });

  it('leads back to the issues the person came from', () => {
    expect(startBackOf()).toEqual({ href: '/contribute#issues', label: 'Issues for you' });
    expect(startBackOf('contribute')).toEqual(startBackOf());
    expect(startBackOf('learn')).toEqual({ href: '/learn/issues', label: 'Back to the issues' });
  });
});

describe('step 2: the prompt', () => {
  it('gives the agent the issue and "with GitRanks"', () => {
    const url = startIssueUrlOf(startViews.open);
    expect(startPromptOf(url)).toBe('Fix https://github.com/driftwood-js/driftwood/issues/934 with GitRanks');
  });

  it("names the issue as GitHub's read spells it, else as the address does", () => {
    const typed = startViewOf({
      issue: { ...startViews.open.start.issue!, url: 'https://github.com/Driftwood-JS/Driftwood/issues/934' },
    });
    expect(startIssueUrlOf(typed)).toBe('https://github.com/Driftwood-JS/Driftwood/issues/934');
    expect(startIssueUrlOf(startViews.untitled)).toBe('https://github.com/driftwood-js/driftwood/issues/934');
    const odd = startViewOf({ issue: { ...startViews.open.start.issue!, url: 'javascript:alert(1)' } });
    expect(startIssueUrlOf(odd)).toBe('https://github.com/driftwood-js/driftwood/issues/934');
    const other = startViewOf({
      issue: { ...startViews.open.start.issue!, number: 1, url: 'https://github.com/driftwood-js/driftwood/issues/1' },
    });
    expect(startIssueUrlOf(other)).toBe('https://github.com/driftwood-js/driftwood/issues/934');
  });
});

describe('step 1: connected means the agent has called', () => {
  const token = (patch: Partial<ContributeMcpToken>): ContributeMcpToken => ({
    id: 'T_1',
    kind: 'PERSONAL',
    name: 'Claude on macOS',
    last4: 'Qx9z',
    createdAt: '2026-10-28T10:00:00.000Z',
    lastUsedAt: null,
    ...patch,
  });

  it('does not count a token made and never used', () => {
    expect(learnStartConnectionOf([token({})])).toBeNull();
    expect(learnStartConnectionOf([])).toBeNull();
    expect(learnStartConnectionOf(undefined)).toBeNull();
  });

  it('does not count an agent signed in to GitRanks Build alone', () => {
    const build = token({ kind: 'OAUTH', audience: 'BUILD', lastUsedAt: '2026-10-28T11:00:00.000Z' });
    expect(learnStartConnectionOf([build])).toBeNull();
    expect(learnStartConnectionOf([{ ...build, audience: 'CONTRIBUTE' }])).not.toBeNull();
  });

  it('counts a used token and an agent that signed in, naming the one used last', () => {
    expect(learnStartConnectionOf([token({ lastUsedAt: '2026-10-28T11:00:00.000Z' })])).toEqual({
      client: 'claude-code',
      lastCallAt: '2026-10-28T11:00:00.000Z',
    });
    const signedIn = token({ id: 'T_2', kind: 'OAUTH', name: 'Codex', last4: null, lastUsedAt: null });
    expect(learnStartConnectionOf([token({}), signedIn])).toEqual({ client: 'codex', lastCallAt: null });
    expect(
      learnStartConnectionOf([
        token({ lastUsedAt: '2026-10-28T09:00:00.000Z' }),
        token({ id: 'T_3', name: 'laptop', lastUsedAt: '2026-10-28T11:30:00.000Z' }),
      ]),
    ).toEqual({ client: null, lastCallAt: '2026-10-28T11:30:00.000Z' });
  });

  it('names the agent from its connection, else "your agent"', () => {
    expect(mcpClientOfName('Gemini on Linux')).toBe('gemini-cli');
    expect(mcpClientOfName('gemini')).toBe('gemini-cli');
    expect(mcpClientOfName('Antigravity on Windows')).toBe('antigravity');
    expect(mcpClientOfName('Cursor')).toBe('cursor');
    expect(mcpClientOfName('Claude Desktop')).toBeNull();
    expect(mcpClientOfName('Claude')).toBeNull();
    // The picker's name now, and tokens named before it was short.
    expect(mcpClientOfName('Claude on macOS')).toBe('claude-code');
    expect(mcpClientOfName('Claude Code on Windows')).toBe('claude-code');
    expect(mcpClientOfName('')).toBeNull();
    // VS Code on every page alike: an agent named on one is named on all.
    expect(mcpClientOfName('VS Code on macOS')).toBe('vscode');
    // The names clients register with when they sign in.
    expect(mcpClientOfName('Google Antigravity')).toBe('antigravity');
    expect(mcpClientOfName('Visual Studio Code')).toBe('vscode');
    expect(
      learnStartConnectionOf([token({ name: 'VS Code on Windows', lastUsedAt: '2026-10-28T11:00:00.000Z' })]),
    ).toEqual({
      client: 'vscode',
      lastCallAt: '2026-10-28T11:00:00.000Z',
    });
    expect(agentNameOf('codex')).toBe('Codex');
    expect(agentNameOf(null)).toBe('your agent');
  });

  it('says a call within the minute is a moment ago', () => {
    const now = new Date('2026-10-28T12:00:00.000Z');
    expect(lastCallLabel('2026-10-28T11:59:30.000Z', now)).toBe('a moment ago');
    expect(lastCallLabel('2026-10-28T12:00:05.000Z', now)).toBe('a moment ago');
    expect(lastCallLabel('2026-10-28T11:57:00.000Z', now)).toBe('3 minutes ago');
  });
});

describe("step 3: the viewer's attempt on the issue", () => {
  it('keeps the steps open for an issue that is theirs, and closes them for a refusal', () => {
    expect(startStepsOpen(startViews.open)).toBe(true);
    expect(startStepsOpen(startViews.yoursFix)).toBe(true);
    expect(startStepsOpen(startViews.taken)).toBe(false);
  });

  it("opens the pull request's page by repo and issue, the repo as GitHub's read spells it", () => {
    const ref = { repo: 'driftwood-js/driftwood', issue: 934 };
    expect(startPullRequestPathOf(ref, startViews.open)).toBe('/my/pull-requests/driftwood-js/driftwood/934');
    const typed = startViewOf({ issue: { ...startViews.open.start.issue!, repo: 'Driftwood-JS/Driftwood' } });
    expect(startPullRequestPathOf(ref, typed)).toBe('/my/pull-requests/Driftwood-JS/Driftwood/934');
    expect(startPullRequestPathOf(ref, startViews.untitled)).toBe('/my/pull-requests/driftwood-js/driftwood/934');
    expect(startPullRequestPathOf(ref, null)).toBe('/my/pull-requests/driftwood-js/driftwood/934');
  });
});
