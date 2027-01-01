import { PluginSteps } from '@/components/contribute/plugin-steps';
import { DocSection } from '@/components/contribute/screens/public-pages';
import { CodeBlock } from '@/components/workspace/ui/code-block';
import { CLAUDE_CODE_OLDER, GEMINI_EXTENSION } from '@/lib/contribute/mcp-docs';
import { PLUGIN_TOOLS } from '@/lib/workspace/mcp/plugin-tools';

const CHIP = 'inline-flex min-h-9 items-center rounded-md border px-3 text-sm hover:bg-muted max-sm:min-h-11';

/** A tool's own anchor: the plain setups below keep the clients' ids (`#codex`). */
const anchorOf = (id: string) => `plugin-${id}`;

/** The plugin, per tool: its install line or button, the sign-in, and what to say. */
export function InstallSection() {
  return (
    <DocSection id="install" title="Install the plugin" text="Pick your tool:">
      <ul className="flex flex-wrap gap-1.5">
        {PLUGIN_TOOLS.map(({ id, name }) => (
          <li key={id}>
            <a href={`#${anchorOf(id)}`} className={CHIP}>
              {name}
            </a>
          </li>
        ))}
        <li>
          <a href={`#${GEMINI_EXTENSION.id}`} className={CHIP}>
            {GEMINI_EXTENSION.name}
          </a>
        </li>
        <li>
          <a href="#setup" className={CHIP}>
            Another tool
          </a>
        </li>
      </ul>
      {PLUGIN_TOOLS.map((tool) => (
        <div key={tool.id} id={anchorOf(tool.id)} className="flex scroll-mt-6 flex-col gap-3" data-plugin={tool.id}>
          <h3 className="text-base font-semibold">{tool.name}</h3>
          <PluginSteps tool={tool} />
          {tool.id === 'claude-code' ? (
            <details className="text-sm">
              <summary className="flex cursor-pointer items-center text-muted-foreground hover:text-foreground max-sm:min-h-11">
                An older Claude Code
              </summary>
              <div className="mt-2 flex flex-col gap-2">
                <p className="text-muted-foreground">{CLAUDE_CODE_OLDER.where}</p>
                <CodeBlock label="Terminal" copyLabel="Copy the install for an older Claude Code">
                  {CLAUDE_CODE_OLDER.lines}
                </CodeBlock>
              </div>
            </details>
          ) : null}
        </div>
      ))}
      <div id={GEMINI_EXTENSION.id} className="flex scroll-mt-6 flex-col gap-2" data-plugin={GEMINI_EXTENSION.id}>
        <h3 className="text-base font-semibold">{GEMINI_EXTENSION.name}</h3>
        <p className="text-sm text-muted-foreground">{GEMINI_EXTENSION.where}</p>
        <CodeBlock label="Terminal" copyLabel="Copy the Gemini CLI install">
          {GEMINI_EXTENSION.lines}
        </CodeBlock>
      </div>
      <p className="text-sm text-muted-foreground">
        Your agent opens GitRanks in your browser: sign in with GitHub, press Allow, and go back to your tool. There is
        nothing secret to copy. To make a fix, your agent also needs git and a way to open a pull request from the same
        GitHub account. The GitHub CLI, signed in with <code className="font-mono">gh auth login</code>, is the easiest.
      </p>
    </DocSection>
  );
}
