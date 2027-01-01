import { CONFIG_FILES, homePathOf, MCP_CLIENT_NAMES, type McpClient, type McpOs } from '@/lib/workspace/mcp/clients';
import { type McpInstallLink, mcpInstallLinksOf } from '@/lib/workspace/mcp/mcp-install-links';
import { type McpServerEntry, mcpServerLinesOf } from '@/lib/workspace/mcp/server-lines';
import {
  ALLOW_STEP,
  type McpConnectSetup,
  type McpStep,
  RUN_ONCE,
  SIGNS_IN_ON_CALL,
} from '@/lib/workspace/mcp/sign-in';

/*
 * How each agent is added to Build: Build's own server, by its address. It stands beside Contribute's in a person's
 * agent, so it has a name of its own: under the same name one would take the other's place.
 */

/** Build's MCP server, as every setup line names it. */
export const BUILD_MCP_SERVER: McpServerEntry = {
  name: 'gitranks-build',
  url: 'https://mcp-build.gitranks.com/mcp',
};

const { name: SERVER } = BUILD_MCP_SERVER;

/** The install link of an agent that takes one for a bare address: Cursor alone. */
export const buildInstallLinkOf = (client: McpClient): McpInstallLink | undefined =>
  client === 'cursor'
    ? mcpInstallLinksOf(BUILD_MCP_SERVER.url, SERVER).find((link) => link.client === 'cursor')
    : undefined;

/** What is an agent's own in its setup; the rest is the same for all of them. */
type OwnSetup = Pick<McpConnectSetup, 'check' | 'added' | 'steps' | 'note' | 'byHand'>;

function ownSetupOf(client: McpClient, label: string, lines: string): OwnSetup {
  switch (client) {
    case 'claude-code':
      return {
        check: `In Claude Code, type /mcp: if ${SERVER} needs authentication, choose Authenticate. Then allow it in your browser.`,
        added: SIGNS_IN_ON_CALL,
        steps: [RUN_ONCE, `In Claude Code, type \`/mcp\`, pick **${SERVER}** and choose **Authenticate**.`, ALLOW_STEP],
      };
    case 'codex':
      return {
        check: `In a terminal, run codex mcp login ${SERVER} and allow it, then start Codex again.`,
        added: `Start a new chat in Codex. No browser opened? Run codex mcp login ${SERVER}.`,
        steps: [RUN_ONCE, 'It opens GitRanks in your browser: press **Allow**.'],
        note: `No browser opened? Run \`codex mcp login ${SERVER}\`.`,
      };
    case 'cursor': {
      const signIn: McpStep = `In Cursor Settings, open **Tools & MCP** and press the sign-in button next to ${SERVER}.`;
      return {
        check: `In Cursor's MCP settings, ${SERVER} should show as connected. If it shows a sign-in button, press it and allow it in your browser.`,
        added: SIGNS_IN_ON_CALL,
        steps: ['Your browser asks to open Cursor. Allow it, then press **Install** in Cursor.', signIn, ALLOW_STEP],
        byHand: {
          label,
          file: true,
          lines,
          steps: ["Add this to Cursor's MCP file and save it.", signIn, ALLOW_STEP],
        },
      };
    }
    case 'gemini-cli':
      return {
        check: `In Gemini CLI, run /mcp: ${SERVER} should show as connected. If not, run /mcp auth ${SERVER} and allow it.`,
        added: SIGNS_IN_ON_CALL,
        steps: [RUN_ONCE, `In Gemini, type \`/mcp auth ${SERVER}\`.`, ALLOW_STEP],
      };
    case 'antigravity':
      return {
        check: `In the agent's window, open Customizations and scroll down to MCP servers: ${SERVER} should show as connected. If it shows Sign in, click it and allow it in your browser.`,
        added: `Now sign in. In the agent's window, click Customizations, scroll down to MCP servers and click Sign in next to ${SERVER}.`,
        steps: [
          "Add this to Antigravity's MCP config and save it. In the IDE it opens from **…** at the top of the agent panel, **MCP Servers**, **Manage MCP Servers**, **View raw config**.",
          `In the agent's window, click **Customizations**, scroll to MCP servers and press **Sign in** next to ${SERVER}. Not the Authenticate button on Manage MCP Servers: it only opens Settings.`,
          ALLOW_STEP,
        ],
      };
    case 'vscode':
      return {
        check: `In VS Code, open Customizations, then MCP Servers: ${SERVER} should show as running. If it shows Start or Sign in, press it and allow it in your browser.`,
        added: `Now sign in. In VS Code, open Customizations, then MCP Servers, and press Start or Sign in next to ${SERVER}.`,
        steps: [
          "Add this to Copilot's MCP file and save it.",
          `In VS Code, open **Customizations**, then **MCP Servers**, and press **Start** or **Sign in** next to ${SERVER}.`,
          'VS Code asks to sign in to GitRanks. Allow it, then press **Allow** on the GitRanks page that opens.',
        ],
      };
  }
}

/** An agent's setup for Build on one OS: the line or the file that adds Build's server, then how it signs in. */
export function buildAgentSetupOf(client: McpClient, os: McpOs): McpConnectSetup {
  const shell = os === 'windows' ? 'PowerShell' : 'Terminal';
  const file = client === 'cursor' || client === 'antigravity' || client === 'vscode';
  const label = file ? homePathOf(os, CONFIG_FILES[client]) : shell;
  const lines = mcpServerLinesOf(client, BUILD_MCP_SERVER);
  return { client, name: MCP_CLIENT_NAMES[client], label, file, lines, ...ownSetupOf(client, label, lines) };
}
