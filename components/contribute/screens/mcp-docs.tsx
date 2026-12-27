import Link from 'next/link';

import { AuthSection } from './mcp-docs/auth-section';
import { EarlierSection } from './mcp-docs/earlier-section';
import { InstallSection } from './mcp-docs/install-section';
import { PrivacySection } from './mcp-docs/privacy-section';
import { SetupSection } from './mcp-docs/setup-section';
import { LINK } from './mcp-docs/site-text';
import { ToolsSection } from './mcp-docs/tools-section';
import { Troubles } from './mcp-docs/troubles';
import { DocLayout, DocSection, MorePages, PublicPageHead } from './public-pages';
import { CodeBlock } from '@/components/workspace/ui/code-block';
import {
  AGENT_SAY,
  MCP_DOC_CHECKS,
  MCP_DOC_EARLIER,
  MCP_DOC_LIMITS,
  MCP_DOC_LIMITS_NOTE,
  MCP_DOC_NEXT_STEPS,
  MCP_DOC_SAY_MORE,
  MCP_DOC_SAY_NAMES,
  MCP_DOC_TOOL_LIMITS,
  MCP_DOC_TROUBLES,
  MCP_PLUGIN_ISSUES_URL,
  MCP_URL,
} from '@/lib/contribute/mcp-docs';
import { CONTACT_EMAIL } from '@/lib/legal';
import { cn } from '@/lib/utils';
import { AGENTS_DOC_PATH, FAQ_PATH } from '@/lib/workspace/paths';

const SECTIONS = [
  { id: 'install', title: 'Install the plugin' },
  { id: 'say', title: 'What to say' },
  { id: 'privacy', title: 'What GitRanks receives' },
  { id: 'known-limits', title: 'Known limits per tool' },
  { id: 'setup', title: 'Another tool: add the server' },
  { id: 'troubleshooting', title: 'Troubleshooting' },
  { id: 'tools', title: 'Tools' },
  { id: 'auth', title: 'Sign-in and tokens' },
  { id: 'limits', title: 'Limits' },
  { id: 'version-0-9', title: MCP_DOC_EARLIER.title },
  { id: 'help', title: 'Help' },
];

const FACTS = [
  { label: 'Say', value: AGENT_SAY, text: 'In your agent, once the plugin is installed' },
  {
    label: 'Sign-in',
    value: 'GitHub, in your browser',
    text: 'Your profile and email only, no access to your repositories',
  },
  { label: 'Price', value: 'Free', text: "Your agent runs on your own plan; we don't see it" },
];

/**
 * The documentation every listing links to: the plugin's install per tool, what to say and what happens next, what
 * GitRanks receives, the known limits per tool; then the server by hand, troubleshooting, the tools, the sign-in and the
 * token, the limits, the plugin before version 1.0, and where to get help.
 */
export function McpDocsScreen() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 flex flex-col gap-9 pt-10 pb-16">
      <PublicPageHead eyebrow="Contribute · Documentation" title="GitRanks Contribute, in your own agent">
        <p>
          GitRanks picks open-source issues that are worth fixing and likely to be merged. Your own agent reads the
          thread, makes the fix on your computer and opens the pull request from your GitHub account, after your yes. It
          also follows your open pull requests and helps you answer reviews, failing checks and conflicts.
        </p>
        <p className="text-sm text-muted-foreground">
          For AI agents: the same in markdown at{' '}
          <a href={AGENTS_DOC_PATH} className="font-mono text-link hover:underline">
            {AGENTS_DOC_PATH}
          </a>
          .
        </p>
      </PublicPageHead>

      {/* A list of terms, each line its own block, so a copy of the page's text keeps them apart. */}
      <dl className="grid gap-3.5 sm:grid-cols-3">
        {FACTS.map(({ label, value, text }) => (
          <div key={label} className="flex min-w-0 flex-col gap-1.5 rounded-xl bg-muted/50 p-5">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="break-words font-mono text-base font-semibold">{value}</dd>
            <dd className="text-sm text-muted-foreground">{text}</dd>
          </div>
        ))}
      </dl>

      <DocLayout sections={SECTIONS}>
        <InstallSection />

        <DocSection id="say" title="What to say" text="One word opens GitRanks, in the language you like:">
          <CodeBlock label="Say to your agent" copyLabel="Copy the word" wrap>
            {AGENT_SAY}
          </CodeBlock>
          <h3 className="text-base font-semibold">What happens next</h3>
          <ol className="flex list-decimal flex-col gap-2 pl-5" data-next-steps>
            {MCP_DOC_NEXT_STEPS.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <h3 className="text-base font-semibold">Other things to say</h3>
          <ul className="flex list-disc flex-col gap-1.5 pl-5">
            {MCP_DOC_SAY_MORE.map((line) => (
              <li key={line} className="break-words">
                {line}
              </li>
            ))}
          </ul>
          <h3 className="text-base font-semibold">If the word alone does not open it</h3>
          <dl className="grid grid-cols-1 gap-x-4 gap-y-1 text-sm sm:grid-cols-[180px_1fr]">
            {MCP_DOC_SAY_NAMES.map(({ name, text }) => (
              <div key={name} className="contents">
                <dt className="text-muted-foreground">{name}</dt>
                <dd className="font-mono max-sm:mb-1.5">{text}</dd>
              </div>
            ))}
          </dl>
        </DocSection>

        <PrivacySection />

        <DocSection id="known-limits" title="Known limits per tool">
          <Troubles troubles={MCP_DOC_TOOL_LIMITS} />
        </DocSection>

        <SetupSection />

        <DocSection
          id="troubleshooting"
          title="Troubleshooting"
          text="Your agent hasn't connected, or doesn't list the gitranks tools? Check it in your client:"
        >
          <Troubles troubles={MCP_DOC_CHECKS} />
          <Troubles troubles={MCP_DOC_TROUBLES} />
        </DocSection>

        <ToolsSection />

        <AuthSection />

        <DocSection
          id="limits"
          title="Limits"
          text="Per account, across all your agents and tokens. A call past a limit gets an error that says how long to wait."
        >
          <dl className="grid grid-cols-1 rounded-xl border text-sm sm:grid-cols-[200px_1fr]">
            {MCP_DOC_LIMITS.map(({ what, limit }, index) => (
              <div key={what} className="contents">
                <dt className={cn('px-4 pt-3 text-muted-foreground sm:py-3', index > 0 && 'border-t')}>{what}</dt>
                <dd className={cn('px-4 pb-3 sm:py-3', index > 0 && 'sm:border-t')}>{limit}</dd>
              </div>
            ))}
          </dl>
          <p className="text-sm text-muted-foreground">{MCP_DOC_LIMITS_NOTE}</p>
          <p className="text-sm text-muted-foreground">
            The server: <code className="break-all font-mono">{MCP_URL}</code>, over Streamable HTTP.
          </p>
        </DocSection>

        <EarlierSection />

        <DocSection id="help" title="Help">
          <p>
            Stuck? Write to{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} className={LINK}>
              {CONTACT_EMAIL}
            </a>
            , report a setup problem in the{' '}
            <a href={MCP_PLUGIN_ISSUES_URL} className={LINK}>
              plugin&apos;s issues
            </a>{' '}
            on GitHub, or read the{' '}
            <Link href={FAQ_PATH} prefetch={false} className={LINK}>
              questions
            </Link>
            .
          </p>
        </DocSection>
      </DocLayout>

      <MorePages current="mcp" />
    </main>
  );
}
