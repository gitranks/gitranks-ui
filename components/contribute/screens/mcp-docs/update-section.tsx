import { SiteText } from './site-text';
import { DocSection } from '@/components/contribute/screens/public-pages';
import { CodeBlock } from '@/components/workspace/ui/code-block';
import { MCP_DOC_UPDATE } from '@/lib/contribute/mcp-docs';

/** For a person whose plugin is from before version 1.0: why it stopped, and the update, per tool. */
export function UpdateSection() {
  const { title, text, tools, after } = MCP_DOC_UPDATE;
  return (
    <DocSection id="update" title={title} text={text}>
      {tools.map(({ name, text: how, lines }) => (
        <div key={name} className="flex flex-col gap-2" data-update={name}>
          <h3 className="text-base font-semibold">{name}</h3>
          <p className="text-sm text-muted-foreground">{how}</p>
          {lines ? (
            <CodeBlock label="Terminal" copyLabel={`Copy the update for ${name}`}>
              {lines}
            </CodeBlock>
          ) : null}
        </div>
      ))}
      <p>
        <SiteText text={after} />
      </p>
    </DocSection>
  );
}
