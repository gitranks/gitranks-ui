import type { IconType } from 'react-icons';
import { RiClaudeFill, RiCursorAiFill, RiGeminiLine, RiOpenaiFill, RiPlanetLine } from 'react-icons/ri';
import { VscVscode } from 'react-icons/vsc';

import { cn } from '@/lib/utils';
import type { McpClient } from '@/lib/workspace/mcp/clients';

/** Each agent's mark, from react-icons, the same as the coming-soon cards. Antigravity has none there: a planet stands in. */
const AGENT_ICONS: Record<McpClient, IconType> = {
  'claude-code': RiClaudeFill,
  codex: RiOpenaiFill,
  cursor: RiCursorAiFill,
  'gemini-cli': RiGeminiLine,
  antigravity: RiPlanetLine,
  vscode: VscVscode,
};

/** An agent's mark beside its name: decoration, the name says which agent it is. */
export function AgentIcon({ client, className }: { client: McpClient; className?: string }) {
  const Icon = AGENT_ICONS[client];
  return <Icon aria-hidden="true" className={cn('size-4 flex-none', className)} />;
}
