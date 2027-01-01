import Link from 'next/link';

import { AgentIcon } from './agent-icon';
import { cn } from '@/lib/utils';
import { MCP_CLIENT_NAMES, type McpClient } from '@/lib/workspace/mcp/clients';
import { MCP_DOCS_PATH } from '@/lib/workspace/paths';

/** Which agent: a button each, and the docs for any other, or the page's own line in their place (`otherAgent`). */
export function AgentPicker({
  client,
  clients,
  onClient,
  otherAgent,
}: {
  client: McpClient;
  clients: readonly McpClient[];
  onClient: (client: McpClient) => void;
  otherAgent?: string;
}) {
  return (
    <>
      <fieldset className="flex flex-wrap gap-2">
        <legend className="sr-only">Your agent</legend>
        {clients.map((each) => (
          <button
            key={each}
            type="button"
            aria-pressed={each === client}
            onClick={() => onClient(each)}
            className={cn(
              'inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors',
              each === client
                ? 'border-2 border-primary bg-brand-soft'
                : 'border border-input bg-background hover:bg-accent',
            )}
          >
            <AgentIcon client={each} />
            {MCP_CLIENT_NAMES[each]}
          </button>
        ))}
      </fieldset>
      {otherAgent ? (
        <p className="text-sm text-muted-foreground wrap-anywhere">{otherAgent}</p>
      ) : (
        <Link
          href={MCP_DOCS_PATH}
          prefetch={false}
          className="inline-flex items-center max-sm:min-h-11 self-start text-sm font-semibold text-link"
        >
          {clients.includes('vscode') ? 'Another agent? The MCP docs →' : 'VS Code or another agent? The MCP docs →'}
        </Link>
      )}
    </>
  );
}
