import { ChevronRight } from 'lucide-react';

import { DocClient, MoreClient } from './client-setup';
import { TokenFold } from './token-section';
import { DocSection } from '@/components/contribute/screens/public-pages';
import { CodeBlock } from '@/components/workspace/ui/code-block';
import { InstallButton } from '@/components/workspace/ui/install-button';
import { OpenOnHash } from '@/components/workspace/ui/open-on-hash';
import {
  CLAUDE_APP_DOC,
  MCP_DOC_CLIENTS,
  MCP_DOC_MORE_CLIENTS,
  MCP_REMOTE_BRIDGE,
  MCP_URL,
  TOKEN_PLACEHOLDER,
} from '@/lib/contribute/mcp-docs';
import { MCP_INSTALL_LINKS } from '@/lib/workspace/mcp/mcp-install-links';

/** The clients the docs list: the connect flow's, then claude.ai (which can only sign in), then VS Code. */
const CLIENTS = [...MCP_DOC_CLIENTS.slice(0, -1), CLAUDE_APP_DOC, ...MCP_DOC_CLIENTS.slice(-1)];

const CHIP = 'inline-flex min-h-9 items-center rounded-md border px-3 text-sm hover:bg-muted max-sm:min-h-11';

/** Names as a sentence: "A, B and C". */
const andList = (names: string[]) => `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

/** The names in "More clients", for its summary. */
const MORE_CLIENT_NAMES = andList(MCP_DOC_MORE_CLIENTS.map(({ name }) => name));

/** The install links' clients, by name: "Claude, Cursor, VS Code and Kiro". */
const INSTALL_LINK_NAMES = andList(MCP_INSTALL_LINKS.map(({ label }) => label.replace(/^Add to /, '')));

/** Each client's setup, the first ones open, the rest behind a fold; last, what any other client needs. */
export function SetupSection() {
  return (
    <DocSection
      id="setup"
      title="Another tool: add the server"
      text="Without the plugin, any agent that takes an MCP server works. Add ours, sign in, and say the same word. Pick your agent:"
    >
      <ul className="flex flex-wrap gap-1.5">
        {CLIENTS.map(({ id, name }) => (
          <li key={id}>
            <a href={`#${id}`} className={CHIP}>
              {name}
            </a>
          </li>
        ))}
        <li>
          <a href="#more-clients" className={CHIP}>
            More clients
          </a>
        </li>
        <li>
          <a href="#other" className={CHIP}>
            Other clients
          </a>
        </li>
      </ul>
      <div className="flex flex-col gap-3 rounded-xl bg-muted/50 p-4" data-install-links>
        <p className="text-sm">
          In one click for {INSTALL_LINK_NAMES}: each opens the client, which asks you to confirm before it adds
          GitRanks. Then sign in as its setup below says.
        </p>
        <ul className="flex flex-wrap gap-2">
          {MCP_INSTALL_LINKS.map((link) => (
            <li key={link.client} className="flex">
              <InstallButton link={link} />
            </li>
          ))}
        </ul>
      </div>
      <TokenFold />
      {CLIENTS.map((client) => (
        <DocClient key={client.id} client={client} />
      ))}
      <details id="more-clients" className="group scroll-mt-6" data-more-clients>
        <summary className="flex cursor-pointer items-center gap-1.5 text-base font-semibold hover:text-link max-sm:min-h-11">
          <ChevronRight
            aria-hidden="true"
            className="size-4 flex-none transition-transform group-open:rotate-90 motion-reduce:transition-none"
          />
          More clients: {MORE_CLIENT_NAMES}
        </summary>
        <div className="mt-3 flex flex-col gap-4">
          {MCP_DOC_MORE_CLIENTS.map((client) => (
            <MoreClient key={client.id} client={client} />
          ))}
        </div>
      </details>
      <OpenOnHash id="more-clients" />
      <div id="other" className="flex scroll-mt-6 flex-col gap-2">
        <h3 className="text-base font-semibold">Other clients</h3>
        <p className="text-sm text-muted-foreground">
          Any client that speaks Streamable HTTP works. Point it at <code className="font-mono">{MCP_URL}</code> with no
          header: a client that supports MCP sign-in opens GitRanks in your browser the first time, where you allow it.
          A client that can only send a header uses a token: send it as{' '}
          <code className="font-mono">Authorization: Bearer {TOKEN_PLACEHOLDER}</code>. If its header box takes the
          value as typed, <code className="font-mono">Authorization: {TOKEN_PLACEHOLDER}</code> works too, and so does{' '}
          <code className="font-mono">X-GitRanks-Token: {TOKEN_PLACEHOLDER}</code> where{' '}
          <code className="font-mono">Authorization</code> is taken by something else.
        </p>
        <p className="text-sm text-muted-foreground">
          A client that runs local servers only can reach GitRanks through the mcp-remote bridge: make this its command.
          Your browser opens GitRanks the first time, where you allow it.
        </p>
        <CodeBlock label="Command" copyLabel="Copy the mcp-remote command">
          {MCP_REMOTE_BRIDGE}
        </CodeBlock>
      </div>
    </DocSection>
  );
}
