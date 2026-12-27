import { VS_CODE_TOKEN_FILE, VS_CODE_TOKEN_LINES, VS_CODE_TOKEN_WHERE } from './own-agent-setups';
import {
  AGENT_FIRST_PROMPT,
  AGENT_SAY,
  CLAUDE_PLUGIN_INSTALL_OLDER,
  CLAUDE_PLUGIN_ONE_LINE_FROM,
  MCP_CLIENT_FULL_NAMES,
  MCP_CLIENTS,
  MCP_CLIENTS_WITH_VS_CODE,
  MCP_OS_NAMES,
  MCP_OSES,
  MCP_PLUGIN_REPO,
  MCP_URL,
  type McpClient,
  OWN_AGENT_OPEN_PRS,
} from '@/lib/workspace/mcp/clients';
import { mcpSignInSetupOf } from '@/lib/workspace/mcp/sign-in';
import {
  MCP_TOKEN_ENV,
  MCP_TOKEN_PLACEHOLDER,
  MCP_TOKENS_MAX,
  mcpClientSetupOf,
  mcpTokenSaveOf,
} from '@/lib/workspace/mcp/token';
import { CONTINUE_PATH, GETTING_IN_PATHS, settingsPathOf, WORKSPACE_PATHS } from '@/lib/workspace/paths';

/** What the docs put where a token goes: never a real one. The setup's own placeholder. */
export const TOKEN_PLACEHOLDER = MCP_TOKEN_PLACEHOLDER;

/** One client's setup on the MCP docs page, its anchor the client's id. */
export type McpDocClient = {
  id: string;
  name: string;
  /** What to do with the lines. */
  where: string;
  /** The block's header: the shell, or the config file's path. */
  label: string;
  file: boolean;
  lines: string;
  /** A line under the block: another way to add it, or what the client can do with GitRanks. */
  after?: string;
  /** Where Windows differs: what to do, the block's header and lines there. */
  windows?: { where: string; label: string; lines: string };
};

/** A client the connect flow knows, as the docs show it: macOS and Linux first, Windows where it differs. */
function connectClientOf(client: McpClient): McpDocClient {
  const unix = mcpClientSetupOf(client, 'mac');
  const windows = mcpClientSetupOf(client, 'windows');
  return {
    id: client,
    name: MCP_CLIENT_FULL_NAMES[client],
    where: unix.where,
    label: unix.label,
    file: unix.file,
    lines: unix.lines,
    windows:
      windows.label !== unix.label || windows.lines !== unix.lines || windows.where !== unix.where
        ? { where: windows.where, label: windows.label, lines: windows.lines }
        : undefined,
  };
}

/** VS Code: in the docs, and in the connect step on the page of one issue (`own-agent-setups`). */
const VS_CODE: McpDocClient = {
  id: 'vs-code',
  name: 'VS Code',
  where: VS_CODE_TOKEN_WHERE,
  label: VS_CODE_TOKEN_FILE,
  file: true,
  lines: VS_CODE_TOKEN_LINES,
};

/** The clients the docs show, in the connect flow's order, then VS Code. */
export const MCP_DOC_CLIENTS: readonly McpDocClient[] = [...MCP_CLIENTS.map(connectClientOf), VS_CODE];

/** A client's setup when agents sign in with GitHub: no token, the agent opens GitRanks in the browser to allow it. */
export type McpDocSignIn = Omit<McpDocClient, 'id' | 'name'>;

/** A client the connect flow knows, signing in. */
function connectSignInOf(client: McpClient): McpDocSignIn {
  const unix = mcpSignInSetupOf(client, 'mac');
  const windows = mcpSignInSetupOf(client, 'windows');
  return {
    where: unix.where,
    label: unix.label,
    file: unix.file,
    lines: unix.lines,
    windows:
      windows.label !== unix.label || windows.lines !== unix.lines || windows.where !== unix.where
        ? { where: windows.where, label: windows.label, lines: windows.lines }
        : undefined,
  };
}

/** Codex's editor extension has no plugins: a server in its settings, by hand (checked 2026-11-14). */
const CODEX_EXTENSION = `In the Codex editor extension, which has no plugins: Settings → MCP servers → Add server → Streamable HTTP, enter ${MCP_URL}, then restart Codex. If it asks you to sign in, your browser opens GitRanks, where you allow it.`;

/** Each client's sign-in setup by its id. */
export const MCP_DOC_SIGN_INS: Readonly<Record<string, McpDocSignIn>> = Object.fromEntries([
  ...MCP_CLIENTS.map((client) => {
    const setup = connectSignInOf(client);
    return [client, client === 'codex' ? { ...setup, after: CODEX_EXTENSION } : setup] as const;
  }),
  [VS_CODE.id, connectSignInOf('vscode')],
]);

/** claude.ai and Claude Desktop: a connector by URL, which can only sign in (it sends no header of ours). */
export const CLAUDE_APP_DOC: McpDocClient = {
  id: 'claude-app',
  name: 'claude.ai and Claude Desktop',
  where:
    'In Claude, open Customize → Connectors → Add → Add custom connector, and paste this URL. Then press Connect: Claude opens GitRanks in your browser, where you allow it.',
  label: 'Connector URL',
  file: false,
  lines: MCP_URL,
};

/** Where the plugin lives, for the links to it. */
export const MCP_PLUGIN_REPO_URL = `https://github.com/${MCP_PLUGIN_REPO}`;
/** Where a problem with the plugin or a client's setup is reported. */
export const MCP_PLUGIN_ISSUES_URL = `${MCP_PLUGIN_REPO_URL}/issues`;

/** An older Claude Code's install, under the plugin's own (`PLUGIN_TOOLS`). */
export const CLAUDE_CODE_OLDER = {
  where: `On a Claude Code before ${CLAUDE_PLUGIN_ONE_LINE_FROM}, run these two instead:`,
  lines: CLAUDE_PLUGIN_INSTALL_OLDER,
};

/** Gemini CLI takes the plugin's repository as an extension: the server and the skill. */
export const GEMINI_EXTENSION = {
  id: 'gemini-extension',
  name: 'Gemini CLI',
  where: `Run this once, then type /mcp auth gitranks in Gemini CLI: your browser opens GitRanks, where you allow it. Then say: ${AGENT_SAY}`,
  lines: `gemini extensions install ${MCP_PLUGIN_REPO_URL}`,
};

/** Where the browser goes the first time a client signs in. */
const ALLOW = 'your browser opens GitRanks, where you allow it.';

/**
 * More clients that sign in, docs only (the connect flow does not offer them), each as its own docs say
 * (checked 2026-11-11). No token setup: a client here that can't sign in uses "Other clients".
 */
export const MCP_DOC_MORE_CLIENTS: readonly McpDocClient[] = [
  {
    id: 'copilot-cli',
    name: 'GitHub Copilot CLI',
    where: `Run this once. Copilot CLI asks you to sign in the first time it uses gitranks: ${ALLOW} To sign in again, run /mcp auth gitranks in Copilot CLI.`,
    label: 'Terminal',
    file: false,
    lines: `copilot mcp add --transport http gitranks ${MCP_URL}`,
  },
  {
    id: 'devin',
    name: 'Devin',
    where: `Run these once with the Devin CLI. The second one signs in: ${ALLOW}`,
    label: 'Terminal',
    file: false,
    lines: [`devin mcp add gitranks ${MCP_URL}`, 'devin mcp login gitranks'].join('\n'),
  },
  {
    id: 'kiro',
    name: 'Kiro',
    where: `Use the Kiro install link, or add this to Kiro's MCP file (.kiro/settings/mcp.json in a workspace). Kiro signs in when it connects: ${ALLOW}`,
    label: '~/.kiro/settings/mcp.json',
    file: true,
    lines: JSON.stringify({ mcpServers: { gitranks: { url: MCP_URL } } }, null, 2),
  },
  {
    id: 'zed',
    name: 'Zed',
    where: `Add this to Zed's settings, or use Settings → AI → MCP Servers → Add Server → Add Remote Server. Zed asks you to sign in: ${ALLOW}`,
    label: 'settings.json',
    file: true,
    lines: JSON.stringify({ context_servers: { gitranks: { url: MCP_URL } } }, null, 2),
  },
  {
    id: 'cline',
    name: 'Cline',
    where: `Add this to Cline's MCP settings. Keep the type: without it, Cline uses an older transport. Then sign in when Cline offers it for gitranks: ${ALLOW}`,
    label: 'cline_mcp_settings.json',
    file: true,
    lines: JSON.stringify(
      { mcpServers: { gitranks: { type: 'streamableHttp', url: MCP_URL, disabled: false, autoApprove: [] } } },
      null,
      2,
    ),
  },
  {
    id: 'opencode',
    name: 'opencode',
    where: `Run these once. The second one signs in: ${ALLOW}`,
    label: 'Terminal',
    file: false,
    lines: [`opencode mcp add gitranks --url ${MCP_URL}`, 'opencode mcp auth gitranks'].join('\n'),
  },
  {
    id: 'amp',
    name: 'Amp',
    where: `Run this once. The next time Amp starts, ${ALLOW}`,
    label: 'Terminal',
    file: false,
    lines: `amp mcp add gitranks ${MCP_URL}`,
  },
];

/** For a client that runs local MCP servers only: the bridge that signs in to ours for it. */
export const MCP_REMOTE_BRIDGE = `npx -y mcp-remote ${MCP_URL} --transport http-only`;

/** The line that saves the token, per OS, with the placeholder in it. */
export const MCP_DOC_SAVES = MCP_OSES.map((os) => ({
  os,
  name: MCP_OS_NAMES[os],
  ...mcpTokenSaveOf(os, TOKEN_PLACEHOLDER),
}));

export { AGENT_SAY, MCP_TOKEN_ENV, MCP_TOKENS_MAX, MCP_URL };

/** What to say, how each tool is told by name, and what else the agent understands. */
export const MCP_DOC_SAY_NAMES: readonly { name: string; text: string }[] = [
  { name: 'Claude Code', text: '/gitranks-contribute:gitranks' },
  { name: 'Codex', text: '@GitRanks Contribute' },
  { name: 'GitHub Copilot CLI', text: '/gitranks' },
  { name: 'VS Code', text: '/gitranks-contribute:gitranks' },
];
export const MCP_DOC_SAY_MORE: readonly string[] = [
  'Find me an open-source issue to fix',
  'What do my pull requests need?',
  'Fix https://github.com/owner/repo/issues/123 with GitRanks',
  'Show my GitRanks settings',
];

/** What happens once the person said "gitranks", in order. */
export const MCP_DOC_NEXT_STEPS: readonly string[] = [
  'Your agent shows you one issue: the project, what is wrong, and why it suits you. Start it, ask for another one, or ask for a list.',
  'It reads the thread, makes the fix on your computer and runs the tests.',
  'It shows you the result and asks. After you say yes, it opens the pull request from your GitHub account.',
  'Say it again any time: your agent shows what your open pull requests need, such as a review, a failing check or a conflict, and helps you with each.',
];

/** What a tool can't do, or does in its own way. */
export const MCP_DOC_TOOL_LIMITS: readonly McpDocTrouble[] = [
  {
    title: 'Claude Code',
    text: 'It opens no browser by itself after the install: sign in from /mcp. If the plugin does not show, run /reload-plugins.',
  },
  {
    title: 'Codex',
    text: 'The plugin works from the next session on. The editor extension takes no plugins: add the server by hand there, and say the same word.',
  },
  {
    title: 'GitHub Copilot CLI',
    text: 'It opens no browser by itself: sign in with /mcp auth gitranks.',
  },
  {
    title: 'VS Code',
    text: 'The server waits for Start, or shows Authenticate in the chat, the first time.',
  },
  {
    title: 'claude.ai and Claude Desktop',
    text: 'In a chat you can see issues, your pull requests and your settings. Fixing needs a coding agent on your computer, such as Claude Code, Codex or Copilot, with GitRanks Contribute installed.',
  },
  {
    title: 'Every tool',
    text: 'Your agent needs git, and a way to push to GitHub and open a pull request, such as the GitHub CLI (gh), signed in as you. It checks this before it starts.',
  },
];

/** A tool the server offers, as an agent's tool list names it. `changes`: it changes something on GitRanks. */
export type McpDocTool = { name: string; text: string; changes: boolean };

export const MCP_DOC_TOOLS: readonly McpDocTool[] = [
  {
    name: 'home',
    text: 'What matters now: pull requests that need you, issues you are working on, and one issue to start next.',
    changes: false,
  },
  { name: 'list_issues', text: '10 issues picked for you, to choose from yourself.', changes: false },
  {
    name: 'get_issue',
    text: 'One issue in full: what to change, why it is a good one, and what the project asks of a pull request.',
    changes: false,
  },
  {
    name: 'start_issue',
    text: 'Holds an issue for you and answers everything needed to fix it. Your agent calls it before any work.',
    changes: true,
  },
  { name: 'skip_issue', text: 'Passes over an issue you were shown, and shows another one.', changes: true },
  { name: 'release_issue', text: 'Gives back an issue you started, with the reason.', changes: true },
  {
    name: 'prepare_pull_request',
    text: 'The check before the pull request: the names of the changed files, how many lines changed, and the tests that ran. It sends no code, and answers what your agent shows you before it asks for your yes.',
    changes: true,
  },
  {
    name: 'report_pull_request',
    text: 'Tells GitRanks the address of the pull request your agent opened, so it can follow the reviews and checks.',
    changes: true,
  },
  { name: 'my_pull_requests', text: 'Your pull requests from GitRanks issues, with their status.', changes: false },
  {
    name: 'get_pull_request',
    text: 'What one pull request needs now: comments, failing checks, conflicts.',
    changes: false,
  },
  {
    name: 'report_resolution',
    text: 'What your agent did on a pull request, or that you chose to wait, skip or close. It sends counts, never code.',
    changes: true,
  },
  {
    name: 'get_settings',
    text: 'Your languages, kinds of issue, kind of project, reply language and emails.',
    changes: false,
  },
  { name: 'update_settings', text: 'Changes those settings.', changes: true },
  {
    name: 'answer_fair_use',
    text: 'Sends your own words in answer to a message from GitRanks about fair use.',
    changes: true,
  },
];

/** The limits per account, as the server counts them. */
export const MCP_DOC_LIMITS: readonly { what: string; limit: string }[] = [
  { what: 'Requests', limit: '300 a minute, every message counted' },
  { what: 'Tool calls', limit: '60 a minute, 1,000 a day' },
  {
    what: 'Full issues a day',
    limit:
      'From your GitRanks tier, 10 to 70, plus 5 for each pull request merged through GitRanks, up to 100. Every issue you see in full for the first time counts, in your agent and on GitRanks together',
  },
  {
    what: 'An issue you start',
    limit: 'Yours for 24 hours from the last time your agent names it, 7 days at most',
  },
  { what: 'Open pull requests', limit: `${OWN_AGENT_OPEN_PRS} at once with your own agent` },
  { what: 'One project', limit: 'About 10 pull requests through GitRanks in 30 days, from everyone together' },
  { what: 'Personal tokens', limit: `${MCP_TOKENS_MAX} live at once; agents that sign in don't count` },
];

/** The line under the limits. */
export const MCP_DOC_LIMITS_NOTE = 'Under a fair-use warning you can see 5 full issues a day. These limits may change.';

/** What reaches GitRanks from a person's own agent. */
export const MCP_DOC_RECEIVES: readonly string[] = [
  'At the sign-in: your GitHub login and your verified email.',
  'With each request: a token from that sign-in, the name and version of your tool, and, as for any server, your IP address.',
  'When you open GitRanks: the name and model of your agent, and the programming languages of the project open in it.',
  'The issues you open, start, skip and give back, and the reason you give.',
  'When you start an issue: the GitHub login your computer uses, and how it can push and open a pull request.',
  'Before a pull request: the names of the changed files, how many lines changed in each, and the commands and tests that ran, with their results. Never the code.',
  "The pull request's address. We read the rest from GitHub, where it is public.",
  'What your agent did on a review or a failing check, as counts and a short note, and your own words when you answer a message from us.',
  'The settings you change, the email address and the emails you choose among them.',
];

/** What GitRanks never does or asks for. */
export const MCP_DOC_NEVER: readonly string[] = [
  'It does not write to GitHub: no fork, no push, no pull request, no comment. Your own agent does that, after you say yes.',
  'It asks GitHub for no access to your repositories.',
  'It runs nothing on your computer, and sees no other file on it.',
  "It never asks for your conversation with your agent, or for your model provider's key or bill.",
];

/** The setup a person of the earlier version finishes once before their agent takes a first issue. */
const SETUP_FIRST_LINE = `Before your agent takes its first issue, you finish a 2-minute setup on GitRanks once: gitranks.com${GETTING_IN_PATHS.contributeStart}`;

/**
 * The plugin before version 1.0, while a plugin directory still installs it: its own first sentence, its approval on
 * GitRanks and its tools.
 */
export const MCP_DOC_EARLIER = {
  title: 'With version 0.9',
  text: 'A plugin directory can take some time to serve a new version. The directory of ChatGPT and Codex may still install 0.9. It goes on working, in its own way:',
  points: [
    `Say: ${AGENT_FIRST_PROMPT}`,
    SETUP_FIRST_LINE,
    'Your agent finds an issue with find_issues, takes it with claim_issue and hands the change back with submit_patch. The patch, the tests it ran and its report reach GitRanks.',
    `You review the change at gitranks.com${WORKSPACE_PATHS.contribute} and approve it there. GitRanks then opens the pull request in your name. The first time, GitHub asks you for one permission: to write to your public repositories.`,
    `ChatGPT has no terminal: it finds and tracks issues, and gitranks.com${CONTINUE_PATH} says how to go on in Claude Code or Codex.`,
    'GitRanks Learn in your agent works with these tools.',
  ],
  update:
    'To move to the new version: in Claude Code, type /plugin update gitranks-contribute. In Codex, install it from our repository, as under "Install the plugin". ChatGPT gets it once its directory has it.',
} as const;

/** One problem and what to do about it. */
export type McpDocTrouble = { title: string; text: string };

/**
 * Each client the connect flow knows, and where it shows whether gitranks is connected (its sign-in setup's check), then
 * one line for every other client.
 */
export const MCP_DOC_CHECKS: readonly McpDocTrouble[] = [
  ...MCP_CLIENTS_WITH_VS_CODE.map((client) => ({
    title: MCP_CLIENT_FULL_NAMES[client],
    text: mcpSignInSetupOf(client, 'mac').check,
  })),
  {
    title: 'Other clients',
    text: "In your client's MCP or connector settings, gitranks should show as connected. If it doesn't, sign in again from there.",
  },
];

/** The problems every client can have, after each client's own check. */
export const MCP_DOC_TROUBLES: readonly McpDocTrouble[] = [
  {
    title: "Signed in, but your agent says it isn't connected",
    text: 'Reload or restart the client: most read their MCP servers only when they start.',
  },
  {
    title: 'Your agent finds no issues',
    text: `Your first picks take a minute or two after you join. If you picked languages, widen them: say it to your agent, or change them at gitranks.com${settingsPathOf('work')}.`,
  },
];
