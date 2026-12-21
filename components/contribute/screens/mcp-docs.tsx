import Link from 'next/link';

import { DocLayout, DocSection, MorePages, PublicPageHead } from './public-pages';
import { AuthSection } from '@/components/contribute/screens/mcp-docs/auth-section';
import { DocActions } from '@/components/contribute/screens/mcp-docs/doc-actions';
import { ExampleBrief } from '@/components/contribute/screens/mcp-docs/example-brief';
import { PrivacySection } from '@/components/contribute/screens/mcp-docs/privacy-section';
import { SetupSection } from '@/components/contribute/screens/mcp-docs/setup-section';
import { LINK, SiteText } from '@/components/contribute/screens/mcp-docs/site-text';
import { StartSection } from '@/components/contribute/screens/mcp-docs/start-section';
import { ToolsSection } from '@/components/contribute/screens/mcp-docs/tools-section';
import { Troubles } from '@/components/contribute/screens/mcp-docs/troubles';
import { SetupClip } from '@/components/workspace/agent/setup-clip';
import { CodeBlock } from '@/components/workspace/code-block';
import {
  AGENT_FIRST_PROMPT,
  MCP_DOC_CHECKS,
  MCP_DOC_LIMITS,
  MCP_DOC_LIMITS_NOTE,
  MCP_DOC_NEXT_STEPS,
  MCP_DOC_TROUBLES,
  MCP_PLUGIN_DOCS_SHOWN,
  MCP_PLUGIN_ISSUES_URL,
  MCP_URL,
} from '@/lib/contribute/mcp-docs';
import { CONTACT_EMAIL } from '@/lib/legal';
import { cn } from '@/lib/utils';
import { AGENTS_DOC_PATH, FAQ_PATH } from '@/lib/workspace/paths';

const SECTIONS = [
  { id: 'start', title: 'Before you start' },
  { id: 'setup', title: 'Add it to your agent' },
  { id: 'check', title: 'Check it works' },
  { id: 'troubleshooting', title: 'Troubleshooting' },
  { id: 'tools', title: 'Tools' },
  { id: 'brief', title: 'What claim_issue answers' },
  { id: 'auth', title: 'Sign-in and tokens' },
  { id: 'limits', title: 'Limits' },
  { id: 'privacy', title: 'What is sent to mcp.gitranks.com' },
  { id: 'help', title: 'Help' },
];

const FACTS = [
  { label: 'Server', value: MCP_URL, text: 'Streamable HTTP' },
  {
    label: 'Sign-in',
    value: 'GitHub, in your browser',
    text: "or a personal token (gr_…), for a client that can't sign in",
  },
  { label: 'Price', value: 'Free', text: "Your agent runs on your own plan; we don't see it" },
];

/**
 * The public docs of the MCP server: setup per client, the first prompt and what happens next, troubleshooting, the
 * tools, the sign-in and the token, the limits, what reaches us and where to get help. Agents sign in with GitHub, so each client's sign-in comes first and its token setup sits in a fold.
 * `plugin`: show the plugin installs (`MCP_PLUGIN_DOCS_SHOWN`, on since the plugin's repository went public).
 */
export function McpDocsScreen({ plugin = MCP_PLUGIN_DOCS_SHOWN }: { plugin?: boolean } = {}) {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 flex flex-col gap-9 pt-10 pb-16">
      <PublicPageHead eyebrow="Contribute · MCP server" title="Connect your own agent to GitRanks">
        <p>
          Your coding agent finds open-source issues that fit your skills, works on one on your machine and hands the
          change back through our MCP server. You review every pull request on GitRanks before it opens in your name.
          Your agent signs in with your GitHub account, and you allow it on GitRanks. Works with Claude Code, Codex,
          Cursor, Gemini CLI, VS Code, claude.ai, Claude Desktop, Antigravity, Copilot CLI, Kiro, Zed and any client
          that can sign in to an MCP server or send a header.
        </p>
        <p className="text-sm text-muted-foreground">
          For AI agents: the same in markdown at{' '}
          <a href={AGENTS_DOC_PATH} className="font-mono text-link hover:underline">
            {AGENTS_DOC_PATH}
          </a>
          .
        </p>
      </PublicPageHead>

      <DocActions />

      <SetupClip />

      {/* A list of terms, each line its own block, so a copy of the page's text keeps them apart. */}
      <dl className="grid gap-3.5 sm:grid-cols-3">
        {FACTS.map(({ label, value, text }) => (
          <div key={label} className="flex min-w-0 flex-col gap-1.5 rounded-xl bg-muted/50 p-5">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="break-all font-mono text-base font-semibold">{value}</dd>
            <dd className="text-sm text-muted-foreground">{text}</dd>
          </div>
        ))}
      </dl>

      <DocLayout sections={SECTIONS}>
        <StartSection />

        <SetupSection plugin={plugin} />

        <DocSection id="check" title="Check it works">
          <p>Start a new session and ask your agent:</p>
          <CodeBlock label="Prompt for your agent" copyLabel="Copy the prompt" wrap>
            {AGENT_FIRST_PROMPT}
          </CodeBlock>
          <p>
            It calls <code className="font-mono text-sm">find_issues</code> and lists issues picked for you. When it
            hands a change back, it appears on GitRanks for your review, with a link in its answer.
          </p>
          <h3 className="text-base font-semibold">What happens next</h3>
          <ol className="flex list-decimal flex-col gap-2 pl-5" data-next-steps>
            {MCP_DOC_NEXT_STEPS.map((step) => (
              <li key={step}>
                <SiteText text={step} />
              </li>
            ))}
          </ol>
        </DocSection>

        <DocSection
          id="troubleshooting"
          title="Troubleshooting"
          text="Your agent hasn't connected, or doesn't list the gitranks tools? Check it in your client:"
        >
          <Troubles troubles={MCP_DOC_CHECKS} />
          <Troubles troubles={MCP_DOC_TROUBLES} />
        </DocSection>

        <ToolsSection />

        <DocSection id="brief" title="What claim_issue answers">
          <ExampleBrief />
        </DocSection>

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
        </DocSection>

        <PrivacySection />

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
