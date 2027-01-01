import { CheckIcon, ChevronRight, Monitor, Terminal } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { plainButton } from './connect-styles';
import { SetupNote, SetupSteps } from './setup-steps';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CodeBlock } from '@/components/workspace/ui/code-block';
import { INSTALL_BUTTON_CLASS, InstallButton } from '@/components/workspace/ui/install-button';
import { cn } from '@/lib/utils';
import type { AgentConnectVariant } from '@/lib/workspace/agent/agent-connect';
import { type McpInstallLink, mcpInstallLinkOf } from '@/lib/workspace/mcp/mcp-install-links';
import { type McpConnectSetup, SET_IT_UP_BY_HAND, USE_A_TOKEN_INSTEAD } from '@/lib/workspace/mcp/sign-in';
import { MCP_TOKENS_MAX } from '@/lib/workspace/mcp/token';
import { settingsPathOf } from '@/lib/workspace/paths';

const foldSummary =
  'flex cursor-pointer list-none items-center gap-1 text-muted-foreground hover:text-foreground group-open:text-foreground max-sm:min-h-11 [&::-webkit-details-marker]:hidden';
const foldChevron = 'size-4 flex-none transition-transform group-open:rotate-90';

/** Step 2 signing in, done: GitRanks is in the agent, and once it has called, it is signed in. */
export function SignInAdded({
  name,
  setup: signInSetup,
  connected,
  onReopen,
}: {
  name: string;
  setup: McpConnectSetup;
  connected: boolean;
  onReopen: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3" data-agent-sign-in="added">
      <span className="flex items-center gap-2.5 text-sm">
        <CheckIcon aria-hidden="true" className="size-4.5 flex-none text-positive" strokeWidth={2.6} />
        {connected ? (
          <span className="font-semibold">{name} is signed in to GitRanks.</span>
        ) : (
          <span>
            <span className="font-semibold">GitRanks added to {name}.</span> {signInSetup.added}
          </span>
        )}
      </span>
      {connected ? null : (
        <Button type="button" variant="outline" onClick={onReopen} className={plainButton}>
          Show the setup again
        </Button>
      )}
    </div>
  );
}

/**
 * Step 2 signing in: the client's own setup (its two ways as tabs, an install link with its other way, or the file and
 * the steps), what the agent can do, and the token in a fold under it. `waitStatus` is drawn under the steps once a
 * press started the wait.
 */
export function SignInSetup({
  name,
  setup: signInSetup,
  install,
  variant,
  watching,
  byHand,
  waitStatus,
  nameField,
  working,
  full,
  onCreate,
  onAdded,
  onInstall,
  onByHand,
  onPickInstall,
  onWeb,
}: {
  name: string;
  setup: McpConnectSetup;
  /** One click instead of the file, for the clients that take an install link. */
  install?: McpInstallLink;
  variant: AgentConnectVariant | null;
  watching: boolean;
  byHand: boolean;
  waitStatus: ReactNode;
  nameField: ReactNode;
  working: boolean;
  full: boolean;
  onCreate: () => void;
  onAdded: () => void;
  onInstall: () => void;
  onByHand: () => void;
  onPickInstall: () => void;
  onWeb: () => void;
}) {
  // Claude without the app: claude.ai's connector, on the Claude account. Its press starts the wait, and leaves the tab.
  const webLink = install && signInSetup?.web ? mcpInstallLinkOf('claude-app') : undefined;
  const webFold =
    webLink && signInSetup?.web ? (
      <details className="group text-sm" data-web-install>
        <summary className={foldSummary}>
          <ChevronRight aria-hidden="true" className={foldChevron} />
          {signInSetup.web.summary}
        </summary>
        <div className="mt-2 flex flex-col items-start gap-2.5 pl-5">
          <p className="max-w-2xl text-muted-foreground">{signInSetup.web.text}</p>
          <InstallButton link={{ ...webLink, label: signInSetup.web.button }} onClick={onWeb} />
          <SetupSteps steps={signInSetup.web.steps} />
        </div>
      </details>
    ) : null;
  return (
    <div className="flex flex-col gap-3.5" data-agent-sign-in="setup">
      {variant ? <p className="max-w-2xl text-sm text-foreground/80">{variant.about(name)}</p> : null}
      {signInSetup.tabs && signInSetup.byHand ? (
        <>
          {/*
            The two ways as tabs: picking one only shows its steps, whose first step holds its action. The install link's
            button opens the client; the Terminal tab has no other press, so picking it starts the wait. A first tab with
            no install link (the Codex app) has steps alone, and I added it under the tabs moves on to the added step,
            as a setup without tabs does. The waiting block comes under the steps.
          */}
          <Tabs
            value={byHand ? 'by-hand' : 'install'}
            onValueChange={(way) => (way === 'by-hand' ? onByHand() : onPickInstall())}
            className="gap-3.5"
            data-install-tabs
          >
            <TabsList aria-label={`How to add GitRanks to ${name}`} className="h-auto max-w-full self-start">
              <TabsTrigger value="install" className="min-h-10 px-3 sm:min-h-8">
                <Monitor aria-hidden="true" />
                {signInSetup.tabs.install}
              </TabsTrigger>
              <TabsTrigger value="by-hand" className="min-h-10 px-3 sm:min-h-8" data-by-hand-button>
                <Terminal aria-hidden="true" />
                {signInSetup.tabs.byHand}
              </TabsTrigger>
            </TabsList>
            <TabsContent value="install" className="flex flex-col gap-3.5" data-install-step>
              <SetupSteps
                steps={signInSetup.steps}
                first={install ? <InstallButton link={install} variant="default" onClick={onInstall} /> : undefined}
              />
              {signInSetup.note ? <SetupNote note={signInSetup.note} /> : null}
            </TabsContent>
            <TabsContent value="by-hand" className="flex flex-col gap-3.5" data-by-hand>
              <SetupSteps
                steps={signInSetup.byHand.steps}
                first={
                  <div className="w-full min-w-0">
                    <CodeBlock
                      label={signInSetup.byHand.label}
                      file={signInSetup.byHand.file}
                      copyLabel={`Copy the ${name} setup`}
                    >
                      {signInSetup.byHand.lines}
                    </CodeBlock>
                  </div>
                }
              />
              {signInSetup.byHand.note ? <SetupNote note={signInSetup.byHand.note} /> : null}
            </TabsContent>
          </Tabs>
          {watching ? (
            waitStatus
          ) : install ? null : (
            <Button type="button" onClick={onAdded} className={cn(INSTALL_BUTTON_CLASS, 'self-start')}>
              I added it
            </Button>
          )}
        </>
      ) : install ? (
        <>
          {/* The two buttons stay as they are once pressed: the waiting block comes under the steps. */}
          <div className="flex flex-wrap items-center gap-2" data-install-step>
            <InstallButton link={install} variant="default" onClick={onInstall} />
            {signInSetup.byHand ? (
              <Button
                type="button"
                variant={byHand ? 'secondary' : 'outline'}
                aria-expanded={byHand}
                onClick={onByHand}
                className={INSTALL_BUTTON_CLASS}
                data-by-hand-button
              >
                {signInSetup.byHand.button ?? SET_IT_UP_BY_HAND}
              </Button>
            ) : null}
          </div>
          {byHand && signInSetup.byHand ? (
            <div className="flex flex-col gap-3" data-by-hand>
              <CodeBlock
                label={signInSetup.byHand.label}
                file={signInSetup.byHand.file}
                copyLabel={`Copy the ${name} setup`}
              >
                {signInSetup.byHand.lines}
              </CodeBlock>
              <SetupSteps steps={signInSetup.byHand.steps} />
              {signInSetup.byHand.note ? <SetupNote note={signInSetup.byHand.note} /> : null}
            </div>
          ) : (
            <>
              <SetupSteps steps={signInSetup.steps} />
              {signInSetup.note ? <SetupNote note={signInSetup.note} /> : null}
            </>
          )}
          {watching ? waitStatus : null}
        </>
      ) : (
        <>
          <CodeBlock label={signInSetup.label} file={signInSetup.file} copyLabel={`Copy the ${name} setup`}>
            {signInSetup.lines}
          </CodeBlock>
          <SetupSteps steps={signInSetup.steps} />
          {signInSetup.note ? <SetupNote note={signInSetup.note} /> : null}
          <Button type="button" onClick={onAdded} className={INSTALL_BUTTON_CLASS}>
            I added it
          </Button>
        </>
      )}
      {variant ? (
        webFold ? (
          <div className="border-t pt-3.5">{webFold}</div>
        ) : null
      ) : (
        <div className="flex flex-col gap-1.5 border-t pt-3.5">
          {webFold}
          <details className="group text-sm" data-agent-can>
            <summary className={foldSummary}>
              <ChevronRight aria-hidden="true" className={foldChevron} />
              What {name} can do on GitRanks
            </summary>
            <p className="mt-2 max-w-2xl pl-5 text-muted-foreground">
              {name} signs in with your GitHub account. It can see the issues picked for you, start one, follow your
              pull requests, and see and change your GitRanks settings. It makes the fix on your computer and opens the
              pull request from your GitHub account, after you say yes. The sign-in gives GitRanks no way to write to
              your GitHub account, and {name} can&apos;t see your Claude key. Disconnect it any time on the Agent tab.
            </p>
          </details>
          <details className="group text-sm" data-token-fold>
            <summary className={foldSummary}>
              <ChevronRight aria-hidden="true" className={foldChevron} />
              {USE_A_TOKEN_INSTEAD}
            </summary>
            <div className="mt-2 flex flex-col items-start gap-3 pl-5">
              {full ? null : nameField}
              <Button
                type="button"
                variant="outline"
                onClick={onCreate}
                disabled={working || full}
                className={plainButton}
              >
                {working ? 'Creating…' : 'Create a GitRanks token'}
              </Button>
              <span className="text-xs text-muted-foreground">
                {full ? (
                  <>
                    You have {MCP_TOKENS_MAX} live tokens.{' '}
                    <Link href={settingsPathOf('own-agent')} prefetch={false} className="font-semibold text-link">
                      Revoke one on the Agent tab
                    </Link>{' '}
                    to create another.
                  </>
                ) : (
                  <>
                    We show its setup here, and list it on the Agent tab by this name. For clients that can&apos;t sign
                    in, and for scripts.
                  </>
                )}
              </span>
            </div>
          </details>
        </div>
      )}
    </div>
  );
}
