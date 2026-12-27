import { CodeBlock } from '@/components/workspace/ui/code-block';
import { InstallButton } from '@/components/workspace/ui/install-button';
import { MCP_DOC_SIGN_INS, type McpDocClient, type McpDocSignIn } from '@/lib/contribute/mcp-docs';
import { mcpInstallLinkOf } from '@/lib/workspace/mcp/mcp-install-links';
import { USE_A_TOKEN_INSTEAD } from '@/lib/workspace/mcp/sign-in';

/**
 * One way to add GitRanks to a client: what to do, its lines, Windows' where they differ, then the line under them.
 */
function DocSetup({ name, setup }: { name: string; setup: McpDocSignIn }) {
  const { where, label, file, lines, after, windows } = setup;
  return (
    <>
      <p className="text-sm text-muted-foreground">{where}</p>
      <CodeBlock label={label} file={file} copyLabel={`Copy the ${name} setup`}>
        {lines}
      </CodeBlock>
      {windows ? (
        <details className="text-sm">
          <summary className="flex cursor-pointer items-center text-muted-foreground hover:text-foreground max-sm:min-h-11">
            On Windows
          </summary>
          {windows.where !== where ? <p className="mt-1 text-muted-foreground">{windows.where}</p> : null}
          <CodeBlock
            label={windows.label}
            file={file}
            copyLabel={`Copy the ${name} setup for Windows`}
            className="mt-2"
          >
            {windows.lines}
          </CodeBlock>
        </details>
      ) : null}
      {after ? <p className="text-sm text-muted-foreground">{after}</p> : null}
    </>
  );
}

/**
 * A client's setup on the docs: its install link, its sign-in, and the token setup in a fold under it; one that can only sign in (claude.ai) has no fold.
 */
export function DocClient({ client }: { client: McpDocClient }) {
  const viaSignIn = MCP_DOC_SIGN_INS[client.id];
  const link = mcpInstallLinkOf(client.id);
  return (
    <div id={client.id} className="flex scroll-mt-6 flex-col gap-2">
      <h3 className="text-base font-semibold">{client.name}</h3>
      {link ? <InstallButton link={link} /> : null}
      {viaSignIn ? (
        <>
          <DocSetup name={client.name} setup={viaSignIn} />
          <details className="text-sm" data-token-fold>
            <summary className="flex cursor-pointer items-center text-muted-foreground hover:text-foreground max-sm:min-h-11">
              {USE_A_TOKEN_INSTEAD}
            </summary>
            <div className="mt-2 flex flex-col gap-2">
              <DocSetup name={`${client.name} token`} setup={client} />
            </div>
          </details>
        </>
      ) : (
        <DocSetup name={client.name} setup={client} />
      )}
    </div>
  );
}

/** A client from "More clients": sign-in only, its install link where it has one. */
export function MoreClient({ client }: { client: McpDocClient }) {
  const link = mcpInstallLinkOf(client.id);
  return (
    <div id={client.id} className="flex scroll-mt-6 flex-col gap-2">
      <h3 className="text-base font-semibold">{client.name}</h3>
      {link ? <InstallButton link={link} /> : null}
      <DocSetup name={client.name} setup={client} />
    </div>
  );
}
