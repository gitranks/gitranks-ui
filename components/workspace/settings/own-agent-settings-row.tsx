import { SquareTerminal } from 'lucide-react';

import { SettingsRow } from '@/components/workspace/settings/settings-rows';
import { AGENT_SAY } from '@/lib/workspace/mcp/clients';

/** What a person sets in their own agent and not here: the kinds of issue, the kind of project, the reply language. */
export function OwnAgentSettingsRow() {
  return (
    <SettingsRow
      icon={SquareTerminal}
      title="Set in your own agent"
      value={`Which issues come first, the kind of project, and the language it replies in. Say “${AGENT_SAY}”, then “settings”.`}
      data={{ 'data-own-agent-settings': '' }}
    />
  );
}
