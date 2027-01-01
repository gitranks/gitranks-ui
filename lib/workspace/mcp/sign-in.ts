import {
  AGENT_FIRST_PROMPT,
  ANTIGRAVITY_RAW_CONFIG,
  CLAUDE_PLUGIN_INSTALL,
  CONFIG_FILES,
  homePathOf,
  MCP_CLIENT_NAMES,
  MCP_CLIENTS,
  MCP_URL,
  type McpClient,
  type McpOs,
} from './clients';
import { MCP_SERVER_NAME } from './mcp-install-links';
import { type McpServerEntry, mcpServerLinesOf } from './server-lines';

/** Contribute's server, as its setup lines name it. */
const CONTRIBUTE_SERVER: McpServerEntry = { name: MCP_SERVER_NAME, url: MCP_URL };

/**
 * Antigravity's sign-in button, and the one that looks like it but isn't: "Authenticate" on the Manage MCP servers
 * page only opens Settings → Customizations, which lists no MCP servers (the owner, 2026-11-14).
 */
const ANTIGRAVITY_SIGN_IN =
  "In the agent's window, click Customizations, scroll down to MCP servers and click Sign in next to gitranks";
const ANTIGRAVITY_NOT_AUTHENTICATE =
  "Don't use the Authenticate button on the Manage MCP Servers page: it only opens Settings, which has no MCP servers.";

/**
 * A client's setup when agents sign in with GitHub: no token, nothing in the environment. The first time the agent
 * calls, it opens GitRanks in the browser, and the user allows it there.
 */
export type McpSignInSetup = {
  client: McpClient;
  name: string;
  /** The header of the block: the shell to run it in, or the file to add it to. */
  label: string;
  file: boolean;
  /** What to do with the lines, and how the sign-in starts. */
  where: string;
  lines: string;
  /** Where to look when the agent has not called yet. */
  check: string;
  /** What happens next, once the user says they added it. */
  added: string;
  /** What the connect page numbers under the setup. */
  steps: readonly McpStep[];
  /** A small line under the steps. */
  note?: McpStep;
  /** The other way (beside an install link, or as the second tab): the connect page shows it in place of the steps. */
  byHand?: McpByHand;
  /** For Claude: the fold for someone without the Claude app, with claude.ai's connector link and its steps. */
  web?: McpWebInstall;
  /**
   * The two ways as tabs, by these names, in place of two buttons: each tab's first step holds its action (the install
   * link's button, the lines to copy). A client with no install link (Codex) has steps alone in its first tab.
   */
  tabs?: { install: string; byHand: string };
};

/** A setup as the connect steps draw it, without the docs' own line (`where`). */
export type McpConnectSetup = Omit<McpSignInSetup, 'where'>;

/** A fold with claude.ai's connector link: its summary, a line, the button's words and the steps after it. */
export type McpWebInstall = { summary: string; text: McpStep; button: string; steps: readonly McpStep[] };

/** One numbered step on the connect page: `**…**` marks what the client shows (a button, a menu), `` `…` `` what to type. */
export type McpStep = string;

/**
 * The other way beside a client's install link (its setup by hand, or Claude's plugin): the block to copy, the steps
 * after it, and the button that opens it.
 */
export type McpByHand = {
  label: string;
  file: boolean;
  lines: string;
  steps: readonly McpStep[];
  /** The button's words: "Set it up by hand" unless said. */
  button?: string;
  /** A small line under the steps. */
  note?: McpStep;
};

/** The button beside an install link, unless the other way names its own. */
export const SET_IT_UP_BY_HAND = 'Set it up by hand';

/** The last step of most sign-ins. */
export const ALLOW_STEP: McpStep = 'Press **Allow** on the GitRanks page that opens.';
export const RUN_ONCE: McpStep = 'Run this once, in any terminal.';

/** What happens next for a client that signs in by itself the first time it calls. */
export const SIGNS_IN_ON_CALL = 'It signs in the first time it calls.';

/** Where the browser goes the first time: the one step every sign-in shares. */
const ALLOW_IN_BROWSER = 'your browser opens GitRanks, where you allow it.';

/**
 * A client's sign-in setup on one OS. Antigravity's sign-in was checked by the owner on 2026-11-14: it registers as
 * "Google Antigravity" and signs in from the agent window's Customizations.
 */
export function mcpSignInSetupOf(client: McpClient, os: McpOs): McpSignInSetup {
  const name = MCP_CLIENT_NAMES[client];
  const shell = os === 'windows' ? 'PowerShell' : 'Terminal';
  switch (client) {
    case 'claude-code':
      return {
        client,
        name,
        label: shell,
        file: false,
        where: `Run this once. Then, in Claude Code, type /mcp, pick gitranks and choose Authenticate: ${ALLOW_IN_BROWSER}`,
        lines: mcpServerLinesOf(client, CONTRIBUTE_SERVER),
        check:
          'In the Claude app, open Customize, then Plugins: GitRanks Contribute should show as connected, else press Connect next to it. In Claude Code, type /mcp: if GitRanks needs authentication, choose Authenticate. Then allow it in your browser.',
        added: SIGNS_IN_ON_CALL,
        // The connect page leads with the Claude app (its install link): the plugin, in one click, on this computer.
        steps: [
          'Open GitRanks in the Claude app.',
          'The app opens **Add marketplace** with `gitranks/contribute` filled in. Press **Sync**.',
          'Press **Add to this computer** next to GitRanks Contribute.',
          'Press **Connect**, then **Allow** on the GitRanks page that opens.',
        ],
        note: "It goes on the Claude app on this computer, and the app's Code sessions use it.",
        byHand: {
          label: shell,
          file: false,
          lines: CLAUDE_PLUGIN_INSTALL,
          steps: [
            RUN_ONCE,
            'In Claude Code, type `/mcp`, pick **plugin:gitranks-contribute:gitranks** and choose **Authenticate**.',
            ALLOW_STEP,
          ],
          note: 'The plugin brings the same connection, plus the `/gitranks-contribute:find` and `/gitranks-contribute:status` commands.',
        },
        tabs: { install: 'Claude app', byHand: 'Terminal' },
        web: {
          summary: 'No Claude app? Add GitRanks on claude.ai',
          text: 'It goes on your Claude account: claude.ai, and Claude Code signed in with that account.',
          button: 'Add on claude.ai',
          steps: [
            'claude.ai opens with GitRanks Contribute filled in. Press **Add**.',
            'Press **Connect** next to GitRanks Contribute.',
            ALLOW_STEP,
          ],
        },
      };
    case 'codex':
      return {
        client,
        name,
        label: shell,
        file: false,
        // Adding it signs in when the server offers OAuth, as ours does (codex-rs/cli/src/mcp_cmd.rs, 0.172.0).
        where: `Run this once. It signs in right away: ${ALLOW_IN_BROWSER} If no browser opens, run codex mcp login gitranks.`,
        lines: mcpServerLinesOf(client, CONTRIBUTE_SERVER),
        check:
          'In the Codex app, open a new chat: if GitRanks Contribute asks to connect, allow it in your browser. In a terminal, run codex mcp login gitranks and allow it, then start Codex again.',
        added: 'Start a new chat in Codex. Added in a terminal and no browser opened? Run codex mcp login gitranks.',
        // The Codex app (in the ChatGPT desktop app) installs our plugin from the OpenAI plugin directory, where it is
        // listed since 2026-12-04: the server and the skills, signed in when Codex asks. The IDE extension has no
        // plugins: the Terminal tab's server works there too.
        steps: [
          'In the Codex app, open **Plugins** and search for `GitRanks Contribute`.',
          'Press **+** to install it.',
          'When Codex asks you to connect GitRanks, press **Allow** on the GitRanks page that opens.',
        ],
        note: 'Then start a new chat. The plugin brings the GitRanks skills too. In the Codex CLI, type `/plugins` to install it the same way.',
        byHand: {
          label: shell,
          file: false,
          lines: mcpServerLinesOf(client, CONTRIBUTE_SERVER),
          steps: [RUN_ONCE, 'It opens GitRanks in your browser: press **Allow**.'],
          note: 'Without the plugin, or in the IDE extension, which has no plugins. No browser opened? Run `codex mcp login gitranks`.',
        },
        tabs: { install: 'Codex app', byHand: 'Terminal' },
      };
    case 'cursor': {
      const label = homePathOf(os, CONFIG_FILES.cursor);
      const lines = mcpServerLinesOf(client, CONTRIBUTE_SERVER);
      const signIn: McpStep = 'In Cursor Settings, open **Tools & MCP** and press the sign-in button next to gitranks.';
      return {
        client,
        name,
        label,
        file: true,
        where: `Add this to the Cursor MCP file. Cursor offers to sign in to gitranks: ${ALLOW_IN_BROWSER}`,
        lines,
        check:
          "In Cursor's MCP settings, gitranks should show as connected. If it shows a sign-in button, press it and allow it in your browser.",
        added: SIGNS_IN_ON_CALL,
        steps: ['Your browser asks to open Cursor. Allow it, then press **Install** in Cursor.', signIn, ALLOW_STEP],
        byHand: { label, file: true, lines, steps: ["Add this to Cursor's MCP file and save it.", signIn, ALLOW_STEP] },
      };
    }
    case 'gemini-cli':
      return {
        client,
        name,
        label: shell,
        file: false,
        where: `Run this once. Then, in Gemini CLI, run /mcp auth gitranks: ${ALLOW_IN_BROWSER}`,
        lines: mcpServerLinesOf(client, CONTRIBUTE_SERVER),
        check:
          'In Gemini CLI, run /mcp: gitranks should show as connected. If not, run /mcp auth gitranks and allow it.',
        added: SIGNS_IN_ON_CALL,
        steps: [RUN_ONCE, 'In Gemini, type `/mcp auth gitranks`.', ALLOW_STEP],
      };
    case 'antigravity':
      return {
        client,
        name,
        label: homePathOf(os, CONFIG_FILES.antigravity),
        file: true,
        where: `Add this to Antigravity's MCP config (in the IDE: ${ANTIGRAVITY_RAW_CONFIG}). Then sign in. ${ANTIGRAVITY_SIGN_IN}: ${ALLOW_IN_BROWSER} ${ANTIGRAVITY_NOT_AUTHENTICATE}`,
        lines: mcpServerLinesOf(client, CONTRIBUTE_SERVER),
        check:
          "In the agent's window, open Customizations and scroll down to MCP servers: gitranks should show as connected. If it shows Sign in, click it and allow it in your browser.",
        added: `Now sign in. ${ANTIGRAVITY_SIGN_IN}.`,
        steps: [
          "Add this to Antigravity's MCP config and save it. In the IDE it opens from **…** at the top of the agent panel, **MCP Servers**, **Manage MCP Servers**, **View raw config**.",
          "In the agent's window, click **Customizations**, scroll to MCP servers and press **Sign in** next to gitranks. Not the Authenticate button on Manage MCP Servers: it only opens Settings.",
          ALLOW_STEP,
        ],
      };
    case 'vscode': {
      // Copilot's own file: VS Code's mcp.json shows "Migration available" to Copilot (checked live on 2026-11-29).
      const label = homePathOf(os, CONFIG_FILES.vscode);
      const lines = mcpServerLinesOf(client, CONTRIBUTE_SERVER);
      return {
        client,
        name,
        label,
        file: true,
        // The docs show this under the install button, which brings its own server: the file is the other way.
        where: `The Add to VS Code button installs the GitRanks plugin: in the window VS Code opens, click MCP Servers, then Start next to gitranks, and allow the sign-in. Or, by hand, add this to Copilot's MCP file. The first time you ask VS Code's chat about GitRanks, it shows MCP authentication required: press Authenticate, and ${ALLOW_IN_BROWSER}`,
        lines,
        check:
          'In VS Code, open Customizations, then MCP Servers: gitranks should show as running. If it shows Start or Sign in, press it and allow it in your browser.',
        added: 'It asks you to sign in the first time you ask about GitRanks.',
        // The install link adds our plugin to Copilot, whose server waits for Start (checked live on 2026-11-29).
        steps: [
          'Your browser asks to open VS Code. Allow it, and VS Code installs the GitRanks plugin.',
          'In the window VS Code opens, click **MCP Servers**, then **Start** next to gitranks.',
          'VS Code asks to sign in to GitRanks. Allow it, then press **Allow** on the GitRanks page that opens.',
        ],
        byHand: {
          label,
          file: true,
          lines,
          steps: [
            "Add this to Copilot's MCP file and save it.",
            `Ask VS Code's chat: \`${AGENT_FIRST_PROMPT}\` It shows **MCP authentication required**: press **Authenticate**, then **Allow** on the GitRanks page that opens.`,
          ],
        },
      };
    }
  }
}

/** The sign-in setup of each client, as the MCP docs list it (macOS), in `MCP_CLIENTS` order. */
export const MCP_SIGN_IN_SETUPS: readonly McpSignInSetup[] = MCP_CLIENTS.map((client) =>
  mcpSignInSetupOf(client, 'mac'),
);

/** The fold that holds a client's token setup, under its sign-in setup. */
export const USE_A_TOKEN_INSTEAD = 'Use a token instead';
