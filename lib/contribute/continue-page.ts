import { AGENT_FIRST_PROMPT, MCP_CLIENT_FULL_NAMES } from '@/lib/workspace/mcp/clients';
import { type McpInstallLink, mcpAgentInstallLinkOf } from '@/lib/workspace/mcp/mcp-install-links';
import { mcpSignInSetupOf } from '@/lib/workspace/mcp/sign-in';
import { startPromptOf } from '@/lib/workspace/start/prompt';

/** The page's head: what Contribute needs, and why a client with no terminal cannot fix an issue. */
export const CONTINUE_HEAD = {
  eyebrow: 'Contribute · Another agent',
  title: 'Fix your issue in an agent with a terminal',
  lead: 'Your agent fixes an issue on your computer: it forks the project, writes the change and runs the tests. ChatGPT and claude.ai in the browser can find issues with you, but they have no terminal to fix one. Add GitRanks to Claude Code or Codex once, then paste one prompt.',
} as const;

/** One agent's setup on the page: the line to run, what happens then, and its install link when it has one. */
export type ContinueAgent = {
  name: string;
  /** The block's header. */
  label: string;
  line: string;
  /** What happens once it runs: the sign-in in the browser. */
  after: string;
  /** The app's one-click way, when the agent has one. */
  link: McpInstallLink | null;
  /** What the app asks for after its one-click way. */
  linkAfter: string | null;
};

/** Claude Code and Codex: the same lines as the connect page's, each followed by its sign-in in the browser. */
export const CONTINUE_AGENTS: readonly ContinueAgent[] = (['claude-code', 'codex'] as const).map((client) => {
  const setup = mcpSignInSetupOf(client, 'mac');
  return {
    // Codex by its own name: the line runs in its CLI, the install in its app.
    name: client === 'codex' ? 'Codex' : MCP_CLIENT_FULL_NAMES[client],
    label: 'Terminal',
    line: setup.lines,
    after: setup.where,
    link: mcpAgentInstallLinkOf(client) ?? null,
    // The Claude app's plugin: its own steps, and the server under the plugin's name in /mcp.
    linkAfter:
      client === 'claude-code'
        ? 'The Claude app opens: press Sync, then Add to this computer, then Connect, and allow it on the GitRanks page. In /mcp the server shows as plugin:gitranks-contribute:gitranks.'
        : null,
  };
});

/** The prompt to go on with, and the one that names an issue the person already picked. */
export const CONTINUE_PROMPT = AGENT_FIRST_PROMPT;
export const CONTINUE_ISSUE_PROMPT = startPromptOf('<the issue’s GitHub link>', 'fix');

/** The `issue` query the agent's link carries: `<owner>/<repo>#<number>`, as the MCP server names an issue. */
export const CONTINUE_ISSUE_PARAM = 'issue';

/** One issue the link named: its name as shown, and the prompt that names its GitHub link. */
export type ContinueIssue = { name: string; prompt: string };

const ISSUE_NAME = /^([A-Za-z0-9](?:[A-Za-z0-9-]{0,38}))\/([A-Za-z0-9._-]{1,100})#([1-9]\d{0,9})$/;

/** The issue `?issue=` names, or null for none or anything else: the page then gives the generic prompt. */
export function continueIssueOf(raw: string | null | undefined): ContinueIssue | null {
  const match = raw?.trim().match(ISSUE_NAME);
  if (!match) return null;
  const [, owner, repo, number] = match;
  if (repo === '.' || repo === '..') return null;
  return {
    name: `${owner}/${repo}#${number}`,
    prompt: startPromptOf(`https://github.com/${owner}/${repo}/issues/${number}`, 'fix'),
  };
}
