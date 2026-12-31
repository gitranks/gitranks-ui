import { describe, expect, it } from 'vitest';

import { BUILD_MCP_SERVER, buildAgentSetupOf, buildInstallLinkOf } from './agent-setup';
import { MCP_CLIENTS_WITH_VS_CODE, MCP_OSES } from '@/lib/workspace/mcp/clients';

const URL_OF_BUILD = 'https://mcp-build.gitranks.com/mcp';

describe("an agent's setup for Build", () => {
  it("names Build's own server and address for every agent, never Contribute's or a plugin", () => {
    for (const client of MCP_CLIENTS_WITH_VS_CODE) {
      for (const os of MCP_OSES) {
        const setup = buildAgentSetupOf(client, os);
        expect(setup.lines, client).toContain(URL_OF_BUILD);
        expect(setup.lines, client).toContain('gitranks-build');
        // Every mention of the server is of Build's name, since "gitranks" alone is Contribute's in the same agent.
        const said = JSON.stringify([setup, buildInstallLinkOf(client)]);
        expect(said, client).not.toMatch(/plugin|contribute|\/\/mcp\.gitranks\.com|\bgitranks\b(?!-build|\.com)/);
      }
    }
  });

  it('gives each agent the line that adds a server by its address', () => {
    const lineOf = (client: Parameters<typeof buildAgentSetupOf>[0]) => buildAgentSetupOf(client, 'mac').lines;
    expect(lineOf('claude-code')).toBe(`claude mcp add --scope user --transport http gitranks-build ${URL_OF_BUILD}`);
    expect(lineOf('codex')).toBe(`codex mcp add gitranks-build --url ${URL_OF_BUILD}`);
    expect(lineOf('gemini-cli')).toBe(`gemini mcp add --scope user --transport http gitranks-build ${URL_OF_BUILD}`);
    expect(JSON.parse(lineOf('cursor'))).toEqual({ mcpServers: { 'gitranks-build': { url: URL_OF_BUILD } } });
    expect(JSON.parse(lineOf('antigravity'))).toEqual({
      mcpServers: { 'gitranks-build': { serverUrl: URL_OF_BUILD } },
    });
    expect(JSON.parse(lineOf('vscode'))).toEqual({
      mcpServers: { 'gitranks-build': { type: 'http', url: URL_OF_BUILD } },
    });
  });

  it("opens Cursor with Build's server filled in, and offers no install link elsewhere", () => {
    const link = new URL(buildInstallLinkOf('cursor')?.href ?? '');
    expect(link.searchParams.get('name')).toBe(BUILD_MCP_SERVER.name);
    expect(JSON.parse(atob(link.searchParams.get('config') ?? ''))).toEqual({ url: URL_OF_BUILD });
    expect(MCP_CLIENTS_WITH_VS_CODE.filter((client) => buildInstallLinkOf(client))).toEqual(['cursor']);
  });
});
