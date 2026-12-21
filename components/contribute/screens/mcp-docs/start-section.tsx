import Link from 'next/link';

import { LINK, SiteText } from './site-text';
import { DocSection } from '@/components/contribute/screens/public-pages';
import { CodeBlock } from '@/components/workspace/ui/code-block';
import { MCP_DOC_SAVES, MCP_DOC_SETUP_FIRST, MCP_TOKEN_ENV } from '@/lib/contribute/mcp-docs';
import { USE_A_TOKEN_INSTEAD } from '@/lib/workspace/mcp/sign-in';
import { START_AGENT_PATH } from '@/lib/workspace/paths';

/** Before the setups: the sign-in, or a token in the environment for a client that cannot sign in. */
export function StartSection() {
  return (
    <DocSection id="start" title="Before you start">
      <p data-sign-in-start>
        Your agent signs in with your GitHub account. Add GitRanks to it below and sign in as its setup says: your
        browser opens GitRanks, where you sign in with GitHub and press Allow. Nothing to copy, and nothing secret to
        keep. Every agent you connect is listed on Contribute&apos;s Agent tab, each with Disconnect.
      </p>
      <p data-setup-first>
        <SiteText text={MCP_DOC_SETUP_FIRST} />
      </p>
      <details className="text-sm" data-token-start>
        <summary className="flex cursor-pointer items-center text-muted-foreground hover:text-foreground max-sm:min-h-11">
          {USE_A_TOKEN_INSTEAD}: for scripts, or a client that can&apos;t sign in
        </summary>
        <div className="mt-2 flex flex-col gap-3 text-base">
          <ol className="flex list-decimal flex-col gap-2 pl-5">
            <li>
              Sign in with GitHub on{' '}
              <Link href={START_AGENT_PATH} prefetch={false} className={LINK} data-token-connect="">
                Connect your own agent
              </Link>{' '}
              and create a token there, in its &ldquo;{USE_A_TOKEN_INSTEAD}&rdquo; fold, or later under &ldquo;Connect
              another agent&rdquo; on the Agent tab. Give it a name you will recognise. It is shown once, so copy it
              then.
            </li>
            <li>
              Save it in your environment as <code className="font-mono text-sm">{MCP_TOKEN_ENV}</code>, where the token
              setups below read it. On Antigravity, skip this: its setup holds the token.
            </li>
          </ol>
          {MCP_DOC_SAVES.map(({ os, name, shell, line, note }) => (
            <div key={os} className="flex flex-col gap-1.5">
              <span className="text-sm text-muted-foreground">
                {name}: {note}
              </span>
              <CodeBlock label={shell} copyLabel={`Copy the ${name} line`}>
                {line}
              </CodeBlock>
            </div>
          ))}
        </div>
      </details>
    </DocSection>
  );
}
