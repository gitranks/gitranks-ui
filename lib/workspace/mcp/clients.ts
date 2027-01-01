/** What a person says to their own agent to start: one word, everywhere the plugin is shown. */
export const AGENT_SAY = 'gitranks';
/**
 * The same as a sentence, which starts every version of the plugin and a server added by hand: on the pages for a person
 * who may still have the earlier version (the connect steps, the consent page's first words, the setup).
 */
export const AGENT_FIRST_PROMPT = 'Find me an open-source issue to work on with GitRanks.';
/** The most pull requests a person may have open with their own agent: one number for everyone, no setting. */
export const OWN_AGENT_OPEN_PRS = 20;
/** Where the user's own agent connects. */
export const MCP_URL = 'https://mcp.gitranks.com/mcp';
/** The plugin's repository on GitHub, which is its own marketplace too. */
export const MCP_PLUGIN_REPO = 'gitranks/contribute';
/** The first Claude Code whose `plugin install` takes a marketplace by its repository, in one line. */
export const CLAUDE_PLUGIN_ONE_LINE_FROM = '2.1.292';
/** Claude Code's plugin install, in one line. */
export const CLAUDE_PLUGIN_INSTALL = `claude plugin install gitranks-contribute --marketplace ${MCP_PLUGIN_REPO}`;
/** The same on an older Claude Code: the marketplace first, then the plugin from it. */
export const CLAUDE_PLUGIN_INSTALL_OLDER = [
  `claude plugin marketplace add ${MCP_PLUGIN_REPO}`,
  'claude plugin install gitranks-contribute@gitranks',
].join('\n');

/**
 * Codex's install from our own repository: the marketplace first, then the plugin from it. Installing opens no browser,
 * so the last line signs in.
 */
export const CODEX_PLUGIN_INSTALL = [
  `codex plugin marketplace add ${MCP_PLUGIN_REPO}`,
  'codex plugin add gitranks-contribute@gitranks',
  'codex mcp login gitranks',
].join('\n');
/** Codex keeps a plugin installed from its own directory apart from ours: the old one goes first. */
export const CODEX_REMOVE_FIRST =
  'Did you install GitRanks Contribute inside Codex before? First remove it there: type `/plugins` and remove GitRanks Contribute.';

/** A client we have setup for. The pickers offer every one (`MCP_CLIENTS_WITH_VS_CODE`). */
export type McpClient = 'claude-code' | 'codex' | 'cursor' | 'gemini-cli' | 'antigravity' | 'vscode';

/** The clients the MCP docs set up with a token, in the pickers' order; VS Code's docs are its own. */
export const MCP_CLIENTS: readonly McpClient[] = ['claude-code', 'codex', 'cursor', 'gemini-cli', 'antigravity'];

/** Every agent the pickers offer, VS Code last. */
export const MCP_CLIENTS_WITH_VS_CODE: readonly McpClient[] = [...MCP_CLIENTS, 'vscode'];

export const MCP_CLIENT_NAMES: Record<McpClient, string> = {
  'claude-code': 'Claude',
  codex: 'Codex',
  cursor: 'Cursor',
  'gemini-cli': 'Gemini',
  antigravity: 'Antigravity',
  vscode: 'VS Code',
};

/** The products' full names, for the MCP docs and agents.md, where claude.ai and Claude Desktop stand beside them. */
export const MCP_CLIENT_FULL_NAMES: Record<McpClient, string> = {
  ...MCP_CLIENT_NAMES,
  'claude-code': 'Claude Code',
  codex: 'Codex CLI',
  'gemini-cli': 'Gemini CLI',
};

/** One of our clients, from a query parameter or anything else untrusted. */
export const isMcpClient = (value: unknown): value is McpClient =>
  typeof value === 'string' && (MCP_CLIENTS as readonly string[]).includes(value);

/** The computer the token is saved on: the save line and the config paths differ. */
export type McpOs = 'mac' | 'linux' | 'windows';

export const MCP_OSES: readonly McpOs[] = ['mac', 'linux', 'windows'];

export const MCP_OS_NAMES: Record<McpOs, string> = { mac: 'macOS', linux: 'Linux', windows: 'Windows' };

/** What the browser says of the computer it runs on. */
export type NavigatorLike = { userAgentData?: { platform?: string } | null; userAgent?: string | null };

/**
 * The user's computer, as the browser tells it: the client hints' platform when there is one, else the user agent.
 * A phone, a tablet or anything unknown is macOS, the most common computer an agent runs on.
 */
export function mcpOsOf(browser: NavigatorLike | null | undefined): McpOs {
  const said = `${browser?.userAgentData?.platform ?? ''} ${browser?.userAgent ?? ''}`.toLowerCase();
  if (/android/.test(said)) return 'mac';
  if (/windows|\bwin(?:32|64)\b/.test(said)) return 'windows';
  if (/linux|\bcros\b|chrome os|x11/.test(said)) return 'linux';
  return 'mac';
}

export const CONFIG_FILES: Record<Exclude<McpClient, 'claude-code'>, string[]> = {
  codex: ['.codex', 'config.toml'],
  cursor: ['.cursor', 'mcp.json'],
  'gemini-cli': ['.gemini', 'settings.json'],
  antigravity: ['.gemini', 'config', 'mcp_config.json'],
  vscode: ['.copilot', 'mcp-config.json'],
};

/** A config file under the user's home, in the OS's spelling. */
export const homePathOf = (os: McpOs, parts: string[]) =>
  os === 'windows' ? `%USERPROFILE%\\${parts.join('\\')}` : `~/${parts.join('/')}`;

/**
 * How Antigravity reads its MCP config again, as its docs say (antigravity.google/docs/mcp, read 2026-11-14): the MCP
 * servers live under Customizations in the agent's window, not under Settings (the owner, 2026-11-14).
 */
export const ANTIGRAVITY_RELOAD =
  "restart its gitranks server (in the agent's window: Customizations, MCP servers, ⋮ next to gitranks → Restart; in the CLI, /mcp)";

/** Where Antigravity's MCP config opens in the IDE. */
export const ANTIGRAVITY_RAW_CONFIG =
  '… at the top of the agent panel → MCP Servers → Manage MCP Servers → View raw config';
