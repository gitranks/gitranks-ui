import type { Route } from 'next';

import type { LearnStartConnection, StartPageIssueView } from './start-page.types';
import type { ContributeMcpToken } from '@/lib/workspace/contribute.types';
import { relativeLabel } from '@/lib/workspace/format';
import { MCP_CLIENT_NAMES, MCP_CLIENTS_WITH_VS_CODE, type McpClient } from '@/lib/workspace/mcp/clients';
import { isSignedInAgent, reachesContribute } from '@/lib/workspace/mcp/oauth-consent';
import { PICK_ISSUE_PATHS, pullRequestPath } from '@/lib/workspace/paths';

/**
 * The Start page for one issue, `/my/start/<owner>/<repo>/<issue>`: the address it names, the agent that is connected,
 * and what the page says of an attempt it finds.
 */

/** A GitHub owner: letters, digits and hyphens, up to 39 characters. */
const OWNER = /^[A-Za-z0-9][A-Za-z0-9-]{0,38}$/;
/** A GitHub repository's name: letters, digits, `.`, `_` and `-`, up to 100 characters; never `.` or `..`. */
const NAME = /^[A-Za-z0-9._-]{1,100}$/;
const NUMBER = /^[1-9][0-9]{0,9}$/;
const NUMBER_MAX = 2_147_483_647;

/** The issue a Start page is for: `owner/name` and its number, when the address names one; else null. */
export function learnStartIssueOf(
  owner: unknown,
  name: unknown,
  number: unknown,
): { repo: string; number: number } | null {
  if (typeof owner !== 'string' || typeof name !== 'string' || typeof number !== 'string') return null;
  if (!OWNER.test(owner) || !NAME.test(name) || name === '.' || name === '..' || !NUMBER.test(number)) return null;
  const value = Number(number);
  return value <= NUMBER_MAX ? { repo: `${owner}/${name}`, number: value } : null;
}

/** `repo` as `owner/name` the Start page takes, or null. */
export function learnStartRepoOf(repo: unknown): string | null {
  if (typeof repo !== 'string') return null;
  const [owner, name, ...rest] = repo.split('/');
  return !rest.length && learnStartIssueOf(owner, name, '1') ? repo : null;
}

/** An issue number the Start page takes, or null. */
export const learnStartNumberOf = (number: unknown): number | null =>
  typeof number === 'number' && Number.isInteger(number) && number > 0 && number <= NUMBER_MAX ? number : null;

/**
 * Where the back link, and every refusal's "back to the issues", lead: Issues for you, or Learn's Issues page when the
 * person came from Learn (`?from=learn`).
 */
export const startBackOf = (from?: unknown): { href: Route; label: string } =>
  from === 'learn'
    ? { href: PICK_ISSUE_PATHS.learn, label: 'Back to the issues' }
    : { href: PICK_ISSUE_PATHS.fix, label: 'Issues for you' };

/** The issue on GitHub. */
export const githubIssueUrlOf = (repo: string, number: number) => `https://github.com/${repo}/issues/${number}`;

const GITHUB_ISSUE_URL =
  /^https:\/\/github\.com\/[A-Za-z0-9][A-Za-z0-9-]{0,38}\/[A-Za-z0-9._-]{1,100}\/issues\/[1-9][0-9]{0,9}$/;

/**
 * The issue's address: as GitHub's read spelled it when there was one (its owner and name in their own case), else
 * as the page's address names it.
 */
export const startIssueUrlOf = ({ start }: Pick<StartPageIssueView, 'start'>) =>
  start.issue?.url && GITHUB_ISSUE_URL.test(start.issue.url) && start.issue.number === start.number
    ? start.issue.url
    : githubIssueUrlOf(start.repo, start.number);

/** Names a sign-in may give besides the picker's: "Codex", "Gemini", the names clients register with. */
const CLIENT_ALIASES: Partial<Record<McpClient, readonly string[]>> = {
  codex: ['codex'],
  'gemini-cli': ['gemini'],
  antigravity: ['googleantigravity'],
  vscode: ['visualstudiocode'],
};
/**
 * Clients whose picker name is too short to tell them apart: "Claude" would also be Claude Desktop and claude.ai. Their
 * token names ("Claude on macOS") and the older ones ("Claude Code on macOS") name them in full.
 */
const CLIENT_KEYS: Partial<Record<McpClient, readonly string[]>> = { 'claude-code': ['claudecode', 'claudeon'] };
const keyOf = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '');

/**
 * The agent as its connection's name says, when it names one of the clients we set up: "Claude Code on macOS", "VS Code
 * on Windows". One answer for every page, so an agent named on one is named on all.
 */
export function mcpClientOfName(name: string | null | undefined): McpClient | null {
  const key = keyOf(name ?? '');
  if (!key) return null;
  return (
    MCP_CLIENTS_WITH_VS_CODE.find((client) => {
      const keys = [...(CLIENT_KEYS[client] ?? [keyOf(MCP_CLIENT_NAMES[client])]), ...(CLIENT_ALIASES[client] ?? [])];
      return keys.some((each) => key.startsWith(each));
    }) ?? null
  );
}

/**
 * Whether the viewer's agent has called: an agent that signed in, or a personal token with a last use. A token made and
 * never used doesn't count, nor an agent signed in to GitRanks Build alone. The connection named is the one used last.
 */
export function learnStartConnectionOf(tokens: ContributeMcpToken[] | undefined): LearnStartConnection | null {
  const live = (tokens ?? []).filter(
    (token) => reachesContribute(token) && (isSignedInAgent(token) || token.lastUsedAt),
  );
  if (!live.length) return null;
  const at = (token: ContributeMcpToken) => (token.lastUsedAt ? Date.parse(token.lastUsedAt) || 0 : -1);
  const last = live.reduce((best, token) => (at(token) > at(best) ? token : best));
  return { client: mcpClientOfName(last.name), lastCallAt: last.lastUsedAt ?? null };
}

/** The agent in running text: its name, else "your agent". */
export const agentNameOf = (client: McpClient | null | undefined) => (client ? MCP_CLIENT_NAMES[client] : 'your agent');

/** "a moment ago" within the minute, else "3 hours ago". */
export function lastCallLabel(iso: string, now: Date): string {
  const age = now.getTime() - Date.parse(iso);
  return Number.isFinite(age) && age < 60_000 ? 'a moment ago' : relativeLabel(iso, now);
}

/** Whether a refusal's limit is the one on open pull requests, which `LimitNotice` says. */
export const isOpenPrsLimit = (limit: string | null | undefined): boolean =>
  limit?.toLowerCase() === 'open_prs_at_a_time';

/** Steps 2 and 3 show with no refusal, and with `YOURS`, which the page goes on from. */
export const startStepsOpen = ({ start }: Pick<StartPageIssueView, 'start'>) =>
  !start.refusal || start.refusal === 'YOURS';

/**
 * The pull request's page of the viewer's attempt on the issue, by repo and issue (the newest attempt's, which is the
 * one the page found): the repo as GitHub's read spells it when there was one. A lesson's page shows its lesson.
 */
export const startPullRequestPathOf = (
  ref: { repo: string; issue: number },
  view?: Pick<StartPageIssueView, 'start'> | null,
): Route => {
  const read = view?.start.issue;
  return pullRequestPath({ repo: read?.repo && read.number === ref.issue ? read.repo : ref.repo, issue: ref.issue });
};
