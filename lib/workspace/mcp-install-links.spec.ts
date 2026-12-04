import { describe, expect, it } from 'vitest';

import { MCP_INSTALL_LINKS, mcpInstallLinkOf, mcpInstallLinksOf } from './mcp-install-links';

describe('the MCP install links', () => {
  it('match the forms the clients document, byte for byte', () => {
    expect(Object.fromEntries(MCP_INSTALL_LINKS.map(({ client, href }) => [client, href]))).toEqual({
      'claude-app':
        'https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=GitRanks%20Contribute&connectorUrl=https%3A%2F%2Fmcp.gitranks.com%2Fmcp',
      cursor:
        'https://cursor.com/en/install-mcp?name=gitranks&config=eyJ1cmwiOiJodHRwczovL21jcC5naXRyYW5rcy5jb20vbWNwIn0%3D',
      'vs-code': 'vscode://chat-plugin/install?source=gitranks%2Fcontribute&plugin=gitranks-contribute&harness=copilot',
      kiro: 'https://kiro.dev/launch/mcp/add?name=gitranks&config=%7B%22url%22%3A%22https%3A%2F%2Fmcp.gitranks.com%2Fmcp%22%7D',
      chatgpt: 'https://chatgpt.com/plugins/plugin_asdk_app_6afdb40f4a68819197f8b138e9a15210',
    });
  });

  it('are built from the server URL, and say what they do', () => {
    const url = 'https://example.test/mcp';
    const configs = Object.fromEntries(
      mcpInstallLinksOf(url).map(({ client, href }) => {
        const query = new URL(href).searchParams;
        return [client, query.get('connectorUrl') ?? query.get('config')];
      }),
    );
    expect(configs['claude-app']).toBe(url);
    expect(JSON.parse(atob(configs.cursor ?? ''))).toEqual({ url });
    // VS Code installs our plugin, which names the server itself.
    expect(mcpInstallLinksOf(url).find(({ client }) => client === 'vs-code')?.href).not.toContain('example.test');
    expect(JSON.parse(configs.kiro ?? '')).toEqual({ url });
    // ChatGPT installs our listing, which names the server itself.
    expect(mcpInstallLinkOf('chatgpt')?.href).toBe(
      'https://chatgpt.com/plugins/plugin_asdk_app_6afdb40f4a68819197f8b138e9a15210',
    );
    expect(MCP_INSTALL_LINKS.map(({ label }) => label)).toEqual([
      'Add to Claude',
      'Add to Cursor',
      'Add to VS Code',
      'Add to Kiro',
      'Add to ChatGPT',
    ]);
    expect(mcpInstallLinkOf('kiro')?.label).toBe('Add to Kiro');
    expect(mcpInstallLinkOf('codex')).toBeUndefined();
  });
});
