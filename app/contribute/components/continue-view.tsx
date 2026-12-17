import Link from 'next/link';

import { MorePages, PublicPageHead } from './public-pages';
import { CodeBlock } from '@/components/workspace/code-block';
import { CopyButton } from '@/components/workspace/copy-button';
import { InstallButton } from '@/components/workspace/install-button';
import { HEADING } from '@/components/workspace/primitives';
import {
  CONTINUE_AGENTS,
  CONTINUE_HEAD,
  CONTINUE_ISSUE_PROMPT,
  CONTINUE_PROMPT,
  type ContinueAgent,
} from '@/lib/contribute/continue-page';
import { MCP_DOCS_PATH } from '@/lib/workspace/paths';

const CARD = 'flex min-w-0 flex-col gap-3.5 rounded-xl border bg-card p-4.5 shadow-sm sm:p-5.5';
const LINK = 'font-semibold text-link hover:underline';

/** One agent's card: its name, the line to run once, what happens then, and its app's one-click way. */
function AgentCard({ agent }: { agent: ContinueAgent }) {
  return (
    <div className={CARD} data-continue-agent={agent.name}>
      <h3 className="m-0 text-base font-semibold">{agent.name}</h3>
      <CodeBlock label={agent.label} copyLabel={`Copy the line for ${agent.name}`}>
        {agent.line}
      </CodeBlock>
      <p className="m-0 text-sm text-muted-foreground">{agent.after}</p>
      {agent.link ? (
        <p className="m-0 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
          Or in one click:
          <InstallButton link={agent.link} />
        </p>
      ) : null}
      {agent.link && agent.linkAfter ? <p className="m-0 text-sm text-muted-foreground">{agent.linkAfter}</p> : null}
    </div>
  );
}

/**
 * `/contribute/continue`, for a person whose client has no terminal: what Contribute needs, GitRanks added to Claude
 * Code or Codex in one step each, and the prompt to go on with there. It reads nothing of the visitor's.
 */
export function ContinueScreen() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-9 px-4 pt-10 pb-16">
      <PublicPageHead eyebrow={CONTINUE_HEAD.eyebrow} title={CONTINUE_HEAD.title}>
        <p>{CONTINUE_HEAD.lead}</p>
      </PublicPageHead>

      <ol className="m-0 flex max-w-3xl list-none flex-col gap-8 p-0">
        <li className="flex flex-col gap-4" data-continue-step="add">
          <h2 className={HEADING.section}>1 · Add GitRanks to your agent</h2>
          <div className="flex flex-col gap-4">
            {CONTINUE_AGENTS.map((agent) => (
              <AgentCard key={agent.name} agent={agent} />
            ))}
          </div>
          <p className="m-0 text-sm text-muted-foreground">
            Cursor, Gemini CLI, VS Code or Antigravity?{' '}
            <Link href={MCP_DOCS_PATH} prefetch={false} className={LINK}>
              Set up another agent
            </Link>
          </p>
        </li>

        <li className="flex flex-col gap-4" data-continue-step="prompt">
          <h2 className={HEADING.section}>2 · Paste this prompt</h2>
          <div className={CARD}>
            <p className="m-0 text-sm text-muted-foreground">
              Start your agent in any folder and ask it. It shows you the issues picked for you and starts on the one
              you choose. Nothing reaches GitHub before you approve.
            </p>
            {/* The card's one copy control is the button under it. */}
            <CodeBlock label="Prompt for your agent" wrap>
              {CONTINUE_PROMPT}
            </CodeBlock>
            <CopyButton
              text={CONTINUE_PROMPT}
              label="Copy the prompt"
              variant="default"
              source="contribute_continue_copy"
              className="self-start px-4 font-semibold max-sm:w-full"
            />
            <p className="m-0 border-t pt-3.5 text-sm text-muted-foreground" data-continue-issue="">
              Already picked an issue? Name it:{' '}
              <code className="font-mono text-[13px] text-foreground [overflow-wrap:anywhere]">
                {CONTINUE_ISSUE_PROMPT}
              </code>
            </p>
          </div>
        </li>
      </ol>

      <MorePages current="continue" />
    </main>
  );
}
