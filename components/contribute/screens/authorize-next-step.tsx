import Link from 'next/link';

import { CodeBlock } from '@/components/workspace/ui/code-block';
import { buildStartPath } from '@/lib/build/paths';
import { CONTACT_EMAIL } from '@/lib/legal';
import { AGENT_FIRST_PROMPT, AGENT_SAY } from '@/lib/workspace/mcp/clients';
import { MCP_DOCS_PATH } from '@/lib/workspace/paths';

const LINK = 'font-semibold text-link hover:underline';

/**
 * Setup help: the MCP docs, each agent's setup and what to check when it does not connect. For an agent that asks for
 * Build, Build's start page: it has each agent's setup there.
 */
export function AuthorizeDocsLine({ contact = false, build = false }: { contact?: boolean; build?: boolean }) {
  return (
    <p className="text-sm text-muted-foreground" data-authorize-help>
      Setting it up?{' '}
      <Link href={build ? buildStartPath() : MCP_DOCS_PATH} prefetch={false} className={LINK}>
        {build ? "Build's start page" : 'The MCP docs'}
      </Link>{' '}
      {build ? 'shows' : 'show'} each agent&apos;s setup
      {contact ? (
        <>
          . Questions:{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className={LINK}>
            {CONTACT_EMAIL}
          </a>
        </>
      ) : null}
      .
    </p>
  );
}

/** The word a person says to their agent, as code: it stands out from the sentence it ends. */
export function SayWord() {
  return <code className="rounded bg-muted px-1.5 py-0.5 font-mono font-semibold">{AGENT_SAY}</code>;
}

const BACK_LINE = 'Started on gitranks.com? Go back to that tab: it moves on by itself.';

/**
 * What to do once the agent is allowed: the prompt to ask it, that each pull request waits for the user's approval on
 * Contribute, and the docs. A web client goes back at once; a desktop or CLI client's user stays on this page.
 */
export function AuthorizeNextStep({ clientName }: { clientName?: string }) {
  return (
    <div className="flex flex-col gap-3 text-sm" data-authorize-next>
      <p className="font-semibold">Then ask it:</p>
      <CodeBlock label={`Prompt for ${clientName ?? 'your agent'}`} copyLabel="Copy the prompt" wrap>
        {AGENT_FIRST_PROMPT}
      </CodeBlock>
      <p className="text-muted-foreground" data-authorize-back="">
        {BACK_LINE}
      </p>
      <p className="text-muted-foreground">
        It shows you a few issues to choose from. Each pull request waits for your approval at{' '}
        <Link href="/contribute" prefetch={false} className={LINK}>
          gitranks.com/contribute
        </Link>
        .
      </p>
      <AuthorizeDocsLine />
    </div>
  );
}

/**
 * What to do once an agent is allowed on Build: its start page says it, with the sentence of the project the person
 * picked, and moves on by itself.
 */
export function AuthorizeBuildNextStep() {
  return (
    <p className="text-sm text-muted-foreground" data-authorize-build-next>
      {BACK_LINE} No tab open?{' '}
      <Link href={buildStartPath()} prefetch={false} className={LINK}>
        Build&apos;s start page
      </Link>{' '}
      says what to do next.
    </p>
  );
}
