import type { Metadata } from 'next';

import { McpDocsScreen } from '@/components/contribute/screens/mcp-docs';
import { pageMetadata } from '@/lib/seo/page-metadata';
import { AGENTS_DOC_PATH, MCP_DOCS_PATH } from '@/lib/workspace/paths';

const page = pageMetadata({
  title: { absolute: 'Documentation · GitRanks Contribute' },
  description:
    'Install GitRanks Contribute in Claude Code, Codex, GitHub Copilot, VS Code and more: what to say, what GitRanks receives, the known limits per tool, and what to do when it does not connect.',
  path: MCP_DOCS_PATH,
});

export const metadata: Metadata = {
  ...page,
  // The same for agents, in markdown.
  alternates: { ...page.alternates, types: { 'text/markdown': AGENTS_DOC_PATH } },
};

/** The preview list's until the launch, then every visitor's (the proxy decides); it reads nothing of theirs. */
export default function McpDocsPage() {
  return <McpDocsScreen />;
}
