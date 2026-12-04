/** The longest name a token may have, and the longest note sent back to the user's own agent. */
export const MCP_TOKEN_NAME_MAX = 40;
export const SEND_BACK_NOTE_MAX = 2_000;
/** Live tokens a user may hold at once. Creating one never revokes the others. */
export const MCP_TOKENS_MAX = 5;
/**
 * What the user asks their own agent first, once it is connected: one prompt everywhere we show one (the connect step,
 * the consent page, Overview, the MCP docs).
 */
export const AGENT_FIRST_PROMPT = 'Find me an open-source issue to work on with GitRanks.';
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
 * The environment variable the setup lines read the token from, so the token stays out of config files. Not
 * Antigravity's (`tokenInConfigOf`).
 */
export const MCP_TOKEN_ENV = 'GITRANKS_MCP_TOKEN';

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

/**
 * A token setup with the token in the client's own config file: Antigravity sends `${VAR}` in its MCP config as written
 * (google-antigravity/antigravity-cli#233, open on 2026-11-03), so nothing is saved in the environment for it. Its
 * sign-in needs no token at all (`mcpSignInSetupOf`).
 */
export const tokenInConfigOf = (client: McpClient): boolean => client === 'antigravity';

/** What the setup shows in place of the token where it has none (the MCP docs). */
export const MCP_TOKEN_PLACEHOLDER = '<your GitRanks token>';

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

/** The name a token gets for us, "{client} on {OS}". */
export const mcpTokenNameOf = (client: McpClient, os: McpOs): string =>
  `${MCP_CLIENT_NAMES[client]} on ${MCP_OS_NAMES[os]}`.slice(0, MCP_TOKEN_NAME_MAX);

/** The line that puts the token in the environment, for the shell profile. */
export const exportLineOf = (token: string): string => `export ${MCP_TOKEN_ENV}="${token}"`;

/** Where a token is saved, as one line the user pastes. */
export type McpTokenSave = {
  /** The header of the block: where the line is pasted. */
  shell: 'Terminal' | 'PowerShell';
  line: string;
  note: string;
};

const PROFILES: Record<Exclude<McpOs, 'windows'>, string> = { mac: '~/.zshrc', linux: '~/.bashrc' };

/** The one line that saves the token on this computer, the token in it. */
export function mcpTokenSaveOf(os: McpOs, token: string): McpTokenSave {
  if (os === 'windows') {
    return {
      shell: 'PowerShell',
      line: `[Environment]::SetEnvironmentVariable("${MCP_TOKEN_ENV}", "${token}", "User")`,
      note: 'Paste it in PowerShell. It saves the token for your Windows user. Open a new PowerShell window afterwards.',
    };
  }
  const profile = PROFILES[os];
  return {
    shell: 'Terminal',
    line: `echo '${exportLineOf(token)}' >> ${profile} && source ${profile}`,
    note:
      os === 'mac'
        ? 'Paste it in Terminal. It adds the token to your zsh profile and loads it right away.'
        : 'Paste it in your terminal. It adds the token to your bash profile and loads it right away. On zsh, use ~/.zshrc instead.',
  };
}

/** The same, by hand: nothing pasted in a shell, so nothing lands in its history. */
export type McpTokenByHand = { steps: string; line?: string };

export function mcpTokenByHandOf(os: McpOs, token: string): McpTokenByHand {
  if (os === 'windows') {
    return {
      steps: `Open Settings, search for "environment variables" and choose "Edit environment variables for your account". Add a new variable named ${MCP_TOKEN_ENV}, with the token as its value, then open a new PowerShell window.`,
    };
  }
  return {
    steps: `Open ${PROFILES[os]} in an editor, add this line at the end and save it. Then open a new terminal.`,
    line: exportLineOf(token),
  };
}

/** How to check the variable is set, in the shell the agent runs in. */
export const mcpTokenCheckOf = (os: McpOs): string =>
  os === 'windows' ? `echo $env:${MCP_TOKEN_ENV}` : `echo $${MCP_TOKEN_ENV}`;

/**
 * The lines that add GitRanks to a client, reading the token from the environment, in the OS's form. Antigravity's
 * hold the token itself (`tokenInConfigOf`): `token`, or the placeholder.
 */
export function mcpSetupLinesOf(client: McpClient, os: McpOs, token?: string): string {
  switch (client) {
    case 'claude-code': {
      const variable = os === 'windows' ? `$env:${MCP_TOKEN_ENV}` : `$${MCP_TOKEN_ENV}`;
      return `claude mcp add --scope user --transport http gitranks ${MCP_URL} --header "Authorization: Bearer ${variable}"`;
    }
    case 'codex':
      return [`[mcp_servers.gitranks]`, `url = "${MCP_URL}"`, `bearer_token_env_var = "${MCP_TOKEN_ENV}"`].join('\n');
    case 'cursor':
      return JSON.stringify(
        { mcpServers: { gitranks: { url: MCP_URL, headers: { Authorization: `Bearer \${env:${MCP_TOKEN_ENV}}` } } } },
        null,
        2,
      );
    case 'gemini-cli':
      return JSON.stringify(
        { mcpServers: { gitranks: { httpUrl: MCP_URL, headers: { Authorization: `Bearer $${MCP_TOKEN_ENV}` } } } },
        null,
        2,
      );
    case 'antigravity':
      return JSON.stringify(
        {
          mcpServers: {
            gitranks: { serverUrl: MCP_URL, headers: { Authorization: `Bearer ${token ?? MCP_TOKEN_PLACEHOLDER}` } },
          },
        },
        null,
        2,
      );
    case 'vscode':
      return VS_CODE_TOKEN_LINES;
  }
}

/**
 * VS Code's Copilot reads the portable MCP file (`mcpServers`): `~/.copilot/mcp-config.json`, or `.mcp.json` at a
 * workspace root. It takes no `${input:…}` prompt (a password input is not forwarded to it, and VS Code marks such a
 * `.vscode/mcp.json` server "Unsupported"), so the header reads the token from the environment like the other
 * clients; VS Code reads the environment when it starts. Checked live in VS Code on 2026-11-07.
 */
export const VS_CODE_TOKEN_LINES = JSON.stringify(
  {
    mcpServers: {
      gitranks: {
        type: 'http',
        url: MCP_URL,
        headers: { Authorization: `Bearer \${${MCP_TOKEN_ENV}}` },
        tools: ['*'],
      },
    },
  },
  null,
  2,
);
export const VS_CODE_TOKEN_FILE = '~/.copilot/mcp-config.json';
export const VS_CODE_TOKEN_WHERE =
  "Add this to Copilot's MCP file (%USERPROFILE%\\.copilot\\mcp-config.json on Windows; $COPILOT_HOME/mcp-config.json if you set COPILOT_HOME), or to .mcp.json at your project's root. VS Code reads the token from your environment when it starts, so quit it fully and open it again after you save the token. Then use Agent mode in chat.";

const CONFIG_FILES: Record<Exclude<McpClient, 'claude-code'>, string[]> = {
  codex: ['.codex', 'config.toml'],
  cursor: ['.cursor', 'mcp.json'],
  'gemini-cli': ['.gemini', 'settings.json'],
  antigravity: ['.gemini', 'config', 'mcp_config.json'],
  vscode: ['.copilot', 'mcp-config.json'],
};

/** A config file under the user's home, in the OS's spelling. */
const homePathOf = (os: McpOs, parts: string[]) =>
  os === 'windows' ? `%USERPROFILE%\\${parts.join('\\')}` : `~/${parts.join('/')}`;

/** A client's setup on one OS, as the own-agent path shows it. */
export type McpClientSetup = {
  client: McpClient;
  name: string;
  /** The header of the block: the shell to run it in, or the file to add it to. */
  label: string;
  /** The label is a path. */
  file: boolean;
  /** What to do with the lines. */
  where: string;
  lines: string;
};

/**
 * The line that drops Claude Code's GitRanks entry, its error silenced when there is none: Claude Code keeps the token
 * it read when the entry was added, and refuses to add a name it holds already.
 */
export const claudeCodeRemoveOf = (os: McpOs): string =>
  `claude mcp remove --scope user gitranks ${os === 'windows' ? '2>$null' : '2>/dev/null'}`;

/**
 * How Antigravity reads its MCP config again, as its docs say (antigravity.google/docs/mcp, read 2026-11-14): the MCP
 * servers live under Customizations in the agent's window, not under Settings (the owner, 2026-11-14).
 */
export const ANTIGRAVITY_RELOAD =
  "restart its gitranks server (in the agent's window: Customizations, MCP servers, ⋮ next to gitranks → Restart; in the CLI, /mcp)";

/** Where Antigravity's MCP config opens in the IDE. */
const ANTIGRAVITY_RAW_CONFIG = '… at the top of the agent panel → MCP Servers → Manage MCP Servers → View raw config';

/**
 * Antigravity's sign-in button, and the one that looks like it but isn't: "Authenticate" on the Manage MCP servers
 * page only opens Settings → Customizations, which lists no MCP servers (the owner, 2026-11-14).
 */
const ANTIGRAVITY_SIGN_IN =
  "In the agent's window, click Customizations, scroll down to MCP servers and click Sign in next to gitranks";
const ANTIGRAVITY_NOT_AUTHENTICATE =
  "Don't use the Authenticate button on the Manage MCP Servers page: it only opens Settings, which has no MCP servers.";

/**
 * A client's setup on one OS. `replacing`: the token replaces one the agent may hold already, so Claude Code's entry
 * is removed before it is added again, and the clients that read the variable when they start are restarted.
 * `token`: the token itself, for a client that holds it in its config (`tokenInConfigOf`).
 */
export function mcpClientSetupOf(
  client: McpClient,
  os: McpOs,
  { replacing = false, token }: { replacing?: boolean; token?: string } = {},
): McpClientSetup {
  const lines = mcpSetupLinesOf(client, os, token);
  const name = MCP_CLIENT_NAMES[client];
  if (client === 'claude-code') {
    // On Windows the saved variable reaches new windows only.
    const run =
      os === 'windows' ? 'Run this once, in a new PowerShell window.' : 'Run this once, in the same terminal.';
    return {
      client,
      name,
      label: os === 'windows' ? 'PowerShell' : 'Terminal',
      file: false,
      where: replacing
        ? `${run} It removes the GitRanks entry Claude Code has, which keeps the old token, then adds it again.`
        : `${run} It works in every project.`,
      lines: replacing ? `${claudeCodeRemoveOf(os)}; ${lines}` : lines,
    };
  }
  if (client === 'antigravity') {
    return {
      client,
      name,
      label: homePathOf(os, CONFIG_FILES[client]),
      file: true,
      where: replacing
        ? `In Antigravity's MCP config, put the new token in the Authorization line of the gitranks entry, as below, then ${ANTIGRAVITY_RELOAD}.`
        : `Add the gitranks entry to Antigravity's MCP config (in the IDE: ${ANTIGRAVITY_RAW_CONFIG}), then ${ANTIGRAVITY_RELOAD}. Antigravity can't read environment variables in this file yet, so the token sits in it${token ? '' : `, in place of ${MCP_TOKEN_PLACEHOLDER}`}: keep the file to yourself.`,
      lines,
    };
  }
  const where = {
    codex: 'Add this to the Codex config file.',
    // A Cursor started from the dock does not read the shell profile; Windows hands it the saved variable.
    cursor:
      os === 'windows'
        ? 'Add this to the Cursor MCP file, then restart Cursor.'
        : 'Add this to the Cursor MCP file, then start Cursor again from a terminal, so it sees the variable.',
    'gemini-cli': 'Add this to the Gemini CLI settings file.',
    vscode: VS_CODE_TOKEN_WHERE,
  }[client];
  const restart =
    replacing && client !== 'cursor' && client !== 'vscode'
      ? ` If ${name} is running, restart it, so it reads the new token.`
      : '';
  return { client, name, label: homePathOf(os, CONFIG_FILES[client]), file: true, where: where + restart, lines };
}

export type McpSetup = {
  client: McpClient;
  name: string;
  /** Where the lines go: a shell, or a config file, and what to know about the token there. */
  where: string;
  lines: string;
};

const SETTINGS_WHERE: Record<McpClient, string> = {
  'claude-code': 'In a terminal, with the variable set: Claude Code keeps the token it reads then',
  codex: '~/.codex/config.toml',
  cursor: '~/.cursor/mcp.json (start Cursor from a shell that has the variable)',
  'gemini-cli': '~/.gemini/settings.json',
  antigravity: `~/.gemini/config/mcp_config.json, with your token in place of ${MCP_TOKEN_PLACEHOLDER}: Antigravity can't read environment variables there yet`,
  vscode: `${VS_CODE_TOKEN_FILE} (quit VS Code fully and open it again, so it reads the variable)`,
};

/**
 * Ready-made setup for each client, as the MCP docs list it, checked against each client's own docs: every one reads the
 * token from `GITRANKS_MCP_TOKEN` but Antigravity, which holds it in its config (`tokenInConfigOf`). Claude Code's
 * shell expands it once, when the server is added for every project (`--scope user`), and Claude Code keeps the token
 * in its own config; Codex, Cursor and Gemini CLI read the variable each time they start.
 */
export const MCP_SETUPS: readonly McpSetup[] = MCP_CLIENTS.map((client) => ({
  client,
  name: MCP_CLIENT_NAMES[client],
  where: SETTINGS_WHERE[client],
  lines: mcpSetupLinesOf(client, 'mac'),
}));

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
const ALLOW_STEP: McpStep = 'Press **Allow** on the GitRanks page that opens.';
const RUN_ONCE: McpStep = 'Run this once, in any terminal.';

/** What happens next for a client that signs in by itself the first time it calls. */
const SIGNS_IN_ON_CALL = 'It signs in the first time it calls.';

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
        lines: `claude mcp add --scope user --transport http gitranks ${MCP_URL}`,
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
        lines: `codex mcp add gitranks --url ${MCP_URL}`,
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
          lines: `codex mcp add gitranks --url ${MCP_URL}`,
          steps: [RUN_ONCE, 'It opens GitRanks in your browser: press **Allow**.'],
          note: 'Without the plugin, or in the IDE extension, which has no plugins. No browser opened? Run `codex mcp login gitranks`.',
        },
        tabs: { install: 'Codex app', byHand: 'Terminal' },
      };
    case 'cursor': {
      const label = homePathOf(os, CONFIG_FILES.cursor);
      const lines = JSON.stringify({ mcpServers: { gitranks: { url: MCP_URL } } }, null, 2);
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
        // For every folder: without --scope user it lands in the current folder's settings, and refuses in the home folder.
        lines: `gemini mcp add --scope user --transport http gitranks ${MCP_URL}`,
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
        lines: JSON.stringify({ mcpServers: { gitranks: { serverUrl: MCP_URL } } }, null, 2),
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
      const lines = JSON.stringify({ mcpServers: { gitranks: { type: 'http', url: MCP_URL } } }, null, 2);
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
