import { SetupSteps } from '@/components/workspace/agent/setup-steps';
import { CodeBlock } from '@/components/workspace/ui/code-block';
import { InstallButton } from '@/components/workspace/ui/install-button';
import type { ContributeSource } from '@/lib/workspace/click-tracking';
import type { PluginTool } from '@/lib/workspace/mcp/plugin-tools';

/** One tool's way in, numbered: its install lines or button, the sign-in, and what to say. */
export function PluginSteps({ tool, copySource }: { tool: PluginTool; copySource?: ContributeSource }) {
  return (
    <SetupSteps
      steps={[tool.first, ...tool.steps]}
      first={
        tool.link ? (
          <InstallButton link={tool.link} variant="default" />
        ) : tool.lines ? (
          <CodeBlock
            label="Terminal"
            copyLabel={`Copy the ${tool.name} install`}
            copySource={copySource}
            className="w-full"
          >
            {tool.lines}
          </CodeBlock>
        ) : null
      }
    />
  );
}
