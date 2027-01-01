import { MCP_PLUGIN_REPO, MCP_URL, type McpClient } from './clients';

/** The name clients give the server, as in every setup line. */
export const MCP_SERVER_NAME = 'gitranks';
/** The name claude.ai shows for the connector. */
export const MCP_CONNECTOR_NAME = 'GitRanks Contribute';

/** A client that takes an install link: the link opens it, and it asks the user to confirm before it adds anything. */
export type McpInstallClient = 'claude-app' | 'cursor' | 'vs-code' | 'kiro' | 'chatgpt';

/** The connect flow's Claude app link, beside the clients the docs list. */
export type McpAgentInstallClient = McpInstallClient | 'claude-desktop';

export type McpInstallLink<C extends McpAgentInstallClient = McpAgentInstallClient> = {
  client: C;
  label: string;
  href: string;
};

/** Base64 of an ASCII string, in Node and the browser alike. */
const base64Of = (text: string) => btoa(text);

/**
 * VS Code: our plugin, from its repository, into Copilot. The server alone (VS Code's MCP install link) lands in a file
 * Copilot asks to migrate; the plugin brings the server and the skill (checked live on 2026-11-29).
 */
export const VS_CODE_PLUGIN_INSTALL =
  'vscode://chat-plugin/install?source=gitranks%2Fcontribute&plugin=gitranks-contribute&harness=copilot';

/** Our listing in the OpenAI plugin directory (ChatGPT and Codex), published on 2026-12-04. */
export const CHATGPT_PLUGIN_PAGE = 'https://chatgpt.com/plugins/plugin_asdk_app_6afdb40f4a68819197f8b138e9a15210';

/**
 * The Claude app: its Plugins page with our repository as a marketplace and our plugin picked (the app's own
 * `claude://claude.ai/customize/plugins/new` route, checked in the Windows app 7.37 on 2026-11-30). The person presses
 * Sync, adds the plugin to the computer and signs in; the app's Code sessions then load it. A connector added on
 * claude.ai does not reach them until it is added in the app too.
 */
export const CLAUDE_APP_PLUGIN_INSTALL = `claude://claude.ai/customize/plugins/new?marketplace=${encodeURIComponent(MCP_PLUGIN_REPO)}&plugin=gitranks-contribute`;

const CLAUDE_APP_LINK: McpInstallLink = {
  client: 'claude-desktop',
  label: 'Add to Claude app',
  href: CLAUDE_APP_PLUGIN_INSTALL,
};

/**
 * The install links, each in the form its client's docs give (checked 2026-11-11), built from the server's URL:
 * - claude.ai and Claude Desktop: the Add custom connector dialog, name and URL filled in;
 * - Cursor: the server's config (no name key) as base64 JSON, then URL-encoded;
 * - VS Code: our plugin (`VS_CODE_PLUGIN_INSTALL`), which opens VS Code itself;
 * - Kiro: the config as URL-encoded JSON (not base64);
 * - ChatGPT: our plugin's page in the OpenAI plugin directory, where the person presses Install plugin.
 * Every value is URL-encoded on its own (`encodeURIComponent`, so a space is %20, never +).
 */
export function mcpInstallLinksOf(
  url: string = MCP_URL,
  serverName: string = MCP_SERVER_NAME,
): McpInstallLink<McpInstallClient>[] {
  const name = encodeURIComponent(serverName);
  const json = (config: object) => encodeURIComponent(JSON.stringify(config));
  return [
    {
      client: 'claude-app',
      label: 'Add to Claude',
      href: `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=${encodeURIComponent(MCP_CONNECTOR_NAME)}&connectorUrl=${encodeURIComponent(url)}`,
    },
    {
      client: 'cursor',
      label: 'Add to Cursor',
      href: `https://cursor.com/en/install-mcp?name=${name}&config=${encodeURIComponent(base64Of(JSON.stringify({ url })))}`,
    },
    {
      client: 'vs-code',
      label: 'Add to VS Code',
      href: VS_CODE_PLUGIN_INSTALL,
    },
    {
      client: 'kiro',
      label: 'Add to Kiro',
      href: `https://kiro.dev/launch/mcp/add?name=${name}&config=${json({ url })}`,
    },
    {
      client: 'chatgpt',
      label: 'Add to ChatGPT',
      href: CHATGPT_PLUGIN_PAGE,
    },
  ];
}

/** The links for our server, in the order the docs show them. */
export const MCP_INSTALL_LINKS: readonly McpInstallLink<McpInstallClient>[] = mcpInstallLinksOf();

/** A client's install link, if it has one. */
export const mcpInstallLinkOf = (client: string): McpInstallLink<McpInstallClient> | undefined =>
  MCP_INSTALL_LINKS.find((link) => link.client === client);

/** The connect flow's agents that take an install link, by their id there. Claude's is the Claude app's. */
const AGENT_INSTALL_CLIENTS: Partial<Record<McpClient, McpInstallClient>> = {
  cursor: 'cursor',
  vscode: 'vs-code',
};

/** The install link of an agent the connect flow offers, if it has one. */
export const mcpAgentInstallLinkOf = (client: McpClient): McpInstallLink | undefined => {
  if (client === 'claude-code') return CLAUDE_APP_LINK;
  const installClient = AGENT_INSTALL_CLIENTS[client];
  return installClient ? mcpInstallLinkOf(installClient) : undefined;
};
