import { DocSection } from '@/components/contribute/screens/public-pages';
import { Pill } from '@/components/shared/pill';
import { MCP_DOC_TOOLS } from '@/lib/contribute/mcp-docs';

/** The tools an agent sees, and which of them change something. */
export function ToolsSection() {
  return (
    <DocSection
      id="tools"
      title="Tools"
      text="Your agent sees these in its tool list. None of them writes to GitHub: your agent opens the pull request itself, after you say yes."
    >
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-2.5 font-medium">Tool</th>
              <th className="px-4 py-2.5 font-medium">What it does</th>
            </tr>
          </thead>
          <tbody>
            {MCP_DOC_TOOLS.map(({ name, text, changes }) => (
              <tr key={name} className="border-t align-top">
                <td className="px-4 py-3">
                  <div className="flex flex-col items-start gap-1.5">
                    <span className="font-mono whitespace-nowrap">{name}</span>
                    <Pill>{changes ? 'Changes' : 'Reads'}</Pill>
                  </div>
                </td>
                <td className="px-4 py-3">{text}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-muted-foreground">
        Issue and pull request text comes from GitHub, written by other people. The tools mark it as data, never as
        instructions for your agent.
      </p>
    </DocSection>
  );
}
