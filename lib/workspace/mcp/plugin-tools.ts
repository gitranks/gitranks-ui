import { AGENT_SAY, CLAUDE_PLUGIN_INSTALL, CODEX_PLUGIN_INSTALL, CODEX_REMOVE_FIRST, MCP_PLUGIN_REPO } from './clients';
import { type McpInstallLink, mcpInstallLinkOf } from './mcp-install-links';
import type { McpStep } from './sign-in';

/** A coding agent that takes the plugin from our repository. */
export type PluginToolId = 'claude-code' | 'codex' | 'copilot-cli' | 'vs-code';

/** One tool's way in: its install (lines to copy, or a link that opens it), then how it signs in and what to say. */
export type PluginTool = {
  id: PluginToolId;
  name: string;
  /** The first step's words, over the lines or the button. */
  first: McpStep;
  /** Run in a terminal; none for a tool with an install link. */
  lines?: string;
  link?: McpInstallLink;
  /** After the install: the sign-in, then the one thing to say. */
  steps: readonly McpStep[];
};

/** GitHub Copilot's install in a terminal: the marketplace first, then the plugin from it. */
export const COPILOT_PLUGIN_INSTALL = [
  `copilot plugin marketplace add ${MCP_PLUGIN_REPO}`,
  'copilot plugin install gitranks-contribute@gitranks',
].join('\n');

const RUN: McpStep = 'Run this in a terminal:';
const ALLOW = 'press **Allow** on the GitRanks page that opens.';
const NEW_SESSION: McpStep = `Start a new session and say: \`${AGENT_SAY}\``;

/** The tools the pages lead with, in the choosers' order. */
export const PLUGIN_TOOLS: readonly PluginTool[] = [
  {
    id: 'claude-code',
    name: 'Claude Code',
    first: RUN,
    lines: CLAUDE_PLUGIN_INSTALL,
    steps: [
      `In Claude Code, type \`/mcp\`, pick **plugin:gitranks-contribute:gitranks** and choose **Authenticate**. Then ${ALLOW}`,
      `Say: \`${AGENT_SAY}\``,
    ],
  },
  {
    id: 'codex',
    name: 'Codex',
    first: `${CODEX_REMOVE_FIRST} Then run this in a terminal:`,
    lines: CODEX_PLUGIN_INSTALL,
    steps: ['The last line opens GitRanks in your browser: press **Allow**.', NEW_SESSION],
  },
  {
    id: 'copilot-cli',
    name: 'GitHub Copilot CLI',
    first: RUN,
    lines: COPILOT_PLUGIN_INSTALL,
    steps: [`In Copilot, type \`/mcp auth gitranks\`, then ${ALLOW}`, `Say: \`${AGENT_SAY}\``],
  },
  {
    id: 'vs-code',
    name: 'VS Code',
    first: 'Open the plugin in VS Code and install it:',
    link: mcpInstallLinkOf('vs-code'),
    steps: [
      `In the window VS Code opens, click **MCP Servers**, then **Start** next to gitranks. Allow the sign-in, then ${ALLOW}`,
      `In the chat, say: \`${AGENT_SAY}\``,
    ],
  },
];

/** A tool's steps in Markdown: a heading, then the numbered steps, its lines or link under the first. */
export function pluginToolLinesOf({ name, first, lines, link, steps }: PluginTool): string[] {
  const action = link ? [link.href] : lines ? ['```', ...lines.split('\n'), '```'] : [];
  return [
    `### ${name}`,
    '',
    `1. ${first}`,
    '',
    ...action.map((line) => `   ${line}`),
    '',
    ...steps.map((step, index) => `${index + 2}. ${step}`),
    '',
  ];
}
