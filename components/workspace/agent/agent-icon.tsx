import type { IconType } from 'react-icons';
import { BsOpenai } from 'react-icons/bs';
import { PiPlanet } from 'react-icons/pi';
import { SiClaude, SiCursor, SiGooglegemini } from 'react-icons/si';
import { VscVscode } from 'react-icons/vsc';

import { cn } from '@/lib/utils';
import type { McpClient } from '@/lib/workspace/mcp-setup';

/** Each agent's mark, from react-icons. Antigravity has none there: a planet stands in. */
const AGENT_ICONS: Record<McpClient, IconType> = {
  'claude-code': SiClaude,
  codex: BsOpenai,
  cursor: SiCursor,
  'gemini-cli': SiGooglegemini,
  antigravity: PiPlanet,
  vscode: VscVscode,
};

/** An agent's mark beside its name: decoration, the name says which agent it is. */
export function AgentIcon({ client, className }: { client: McpClient; className?: string }) {
  const Icon = AGENT_ICONS[client];
  return <Icon aria-hidden="true" className={cn('size-4 flex-none', className)} />;
}
