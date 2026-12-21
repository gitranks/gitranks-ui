import { CodeBlock } from '@/components/workspace/ui/code-block';
import { InstallButton } from '@/components/workspace/ui/install-button';
import {
  MCP_DOC_PLUGINS,
  MCP_DOC_SIGN_INS,
  type McpDocClient,
  type McpDocPlugin,
  type McpDocSignIn,
  OR_INSTALL_THE_PLUGIN,
} from '@/lib/contribute/mcp-docs';
import { mcpInstallLinkOf } from '@/lib/workspace/mcp/mcp-install-links';
import { USE_A_TOKEN_INSTEAD } from '@/lib/workspace/mcp/sign-in';

/**
 * One way to add GitRanks to a client: what to do, its lines, Windows' where they differ, then the line under them.
 * `linked`: the lines are the address its install button above opens, so they are not shown again.
 */
function DocSetup({ name, setup, linked = false }: { name: string; setup: McpDocSignIn; linked?: boolean }) {
  const { where, label, file, lines, after, windows } = setup;
  return (
    <>
      <p className="text-sm text-muted-foreground">{where}</p>
      {linked ? null : (
        <CodeBlock label={label} file={file} copyLabel={`Copy the ${name} setup`}>
          {lines}
        </CodeBlock>
      )}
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

/** The plugin's install for a client, in a fold under its setup. */
function DocPlugin({ name, plugin }: { name: string; plugin: McpDocPlugin }) {
  return (
    <details className="text-sm" data-plugin>
      <summary className="flex cursor-pointer items-center text-muted-foreground hover:text-foreground max-sm:min-h-11">
        {OR_INSTALL_THE_PLUGIN}
      </summary>
      <div className="mt-2 flex flex-col gap-2">
        <p className="text-muted-foreground">{plugin.where}</p>
        <CodeBlock label={plugin.label} copyLabel={`Copy the ${name} plugin install`}>
          {plugin.lines}
        </CodeBlock>
        {plugin.older ? (
          <>
            <p className="text-muted-foreground">{plugin.older.where}</p>
            <CodeBlock label={plugin.label} copyLabel={`Copy the ${name} plugin install for older versions`}>
              {plugin.older.lines}
            </CodeBlock>
          </>
        ) : null}
        <p className="text-muted-foreground">{plugin.after}</p>
      </div>
    </details>
  );
}

/**
 * A client's setup on the docs: its install link, its sign-in, the plugin where it has one (and `plugin`), and the
 * token setup in a fold under it; one that can only sign in (claude.ai) has no fold.
 */
export function DocClient({ client, plugin }: { client: McpDocClient; plugin: boolean }) {
  const viaSignIn = MCP_DOC_SIGN_INS[client.id];
  const link = mcpInstallLinkOf(client.id);
  const viaPlugin = plugin ? MCP_DOC_PLUGINS[client.id] : undefined;
  return (
    <div id={client.id} className="flex scroll-mt-6 flex-col gap-2">
      <h3 className="text-base font-semibold">{client.name}</h3>
      {link ? <InstallButton link={link} /> : null}
      {viaSignIn ? (
        <>
          <DocSetup name={client.name} setup={viaSignIn} />
          {viaPlugin ? <DocPlugin name={client.name} plugin={viaPlugin} /> : null}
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
      <DocSetup name={client.name} setup={client} linked={link?.href === client.lines} />
    </div>
  );
}
