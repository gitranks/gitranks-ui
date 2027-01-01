import type { McpClient } from './clients';

/** An MCP server as a setup line names it: the name the client gives it, and its address. */
export type McpServerEntry = { name: string; url: string };

const fileOf = (config: object) => JSON.stringify(config, null, 2);

/** What adds a server to a client by its address alone: the command to run, or what goes in the client's file. */
export function mcpServerLinesOf(client: McpClient, { name, url }: McpServerEntry): string {
  switch (client) {
    case 'claude-code':
      return `claude mcp add --scope user --transport http ${name} ${url}`;
    case 'codex':
      return `codex mcp add ${name} --url ${url}`;
    case 'cursor':
      return fileOf({ mcpServers: { [name]: { url } } });
    case 'gemini-cli':
      // For every folder: without --scope user it lands in the current folder's settings, and refuses in the home folder.
      return `gemini mcp add --scope user --transport http ${name} ${url}`;
    case 'antigravity':
      return fileOf({ mcpServers: { [name]: { serverUrl: url } } });
    case 'vscode':
      return fileOf({ mcpServers: { [name]: { type: 'http', url } } });
  }
}
