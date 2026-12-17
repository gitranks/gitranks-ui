import { type McpInstallLink, mcpAgentInstallLinkOf } from '@/lib/workspace/mcp-install-links';
import { AGENT_FIRST_PROMPT, MCP_CLIENT_FULL_NAMES, mcpSignInSetupOf } from '@/lib/workspace/mcp-setup';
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
};

/** Claude Code and Codex: the same lines as the connect page's, signed in from the browser on the first call. */
export const CONTINUE_AGENTS: readonly ContinueAgent[] = (['claude-code', 'codex'] as const).map((client) => {
  const setup = mcpSignInSetupOf(client, 'mac');
  return {
    // Codex by its own name: the line runs in its CLI, the install in its app.
    name: client === 'codex' ? 'Codex' : MCP_CLIENT_FULL_NAMES[client],
    label: 'Terminal',
    line: setup.lines,
    after: setup.where,
    link: mcpAgentInstallLinkOf(client) ?? null,
  };
});

/** The prompt to go on with, and the one that names an issue the person already picked. */
export const CONTINUE_PROMPT = AGENT_FIRST_PROMPT;
export const CONTINUE_ISSUE_PROMPT = startPromptOf('<the issue’s GitHub link>', 'fix');
