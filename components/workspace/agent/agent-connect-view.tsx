'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useId, useRef } from 'react';

import { AgentPicker } from './agent-picker';
import { NextStep, WaitStatus } from './connect-hello-step';
import { SignInAdded, SignInSetup } from './connect-sign-in-step';
import { plainButton } from './connect-styles';
import { CreateToken, TokenAdded, TokenNameField } from './connect-token-step';
import { TokenReady } from './token-ready';
import { Button } from '@/components/ui/button';
import { CodeBlock } from '@/components/workspace/ui/code-block';
import { HEADING } from '@/components/workspace/ui/primitives';
import { cn } from '@/lib/utils';
import type {
  AgentConnectProof,
  AgentConnectVariant,
  AgentFocus,
  AgentStage,
} from '@/lib/workspace/agent/agent-connect';
import type { ContributeMcpToken } from '@/lib/workspace/contribute.types';
import {
  AGENT_FIRST_PROMPT,
  MCP_CLIENT_NAMES,
  MCP_CLIENTS_WITH_VS_CODE,
  type McpClient,
  type McpOs,
} from '@/lib/workspace/mcp/clients';
import { mcpAgentInstallLinkOf } from '@/lib/workspace/mcp/mcp-install-links';
import { mcpSignInSetupOf } from '@/lib/workspace/mcp/sign-in';
import { mcpTokenNameOf } from '@/lib/workspace/mcp/token';
import { WORKSPACE_PATHS } from '@/lib/workspace/paths';

const card = 'flex flex-col gap-3.5 rounded-2xl bg-card p-4.5 sm:p-5.5';
const activeCard = 'border-2 border-primary';
const idleCard = 'border';
const cardTitle = HEADING.card;

export type AgentConnectViewProps = {
  client: McpClient;
  onClient: (client: McpClient) => void;
  stage: AgentStage;
  /** The token made on this page, in its memory alone. */
  shown: string | null;
  /** The live token the user came back to, mid-setup: not shown again, only replaced. */
  pending?: ContributeMcpToken;
  os: McpOs;
  detectedOs: McpOs | null;
  onOs: (os: McpOs) => void;
  onCreate: () => void;
  onAdded: () => void;
  onReopen: () => void;
  onReplace: () => void;
  /** A token is being made or replaced. */
  working?: boolean;
  /** Every live token is taken: one must be revoked on the Agent tab first. */
  full?: boolean;
  /** The API does not answer the tokens: nothing can be made here yet. */
  unavailable?: boolean;
  error?: string | null;
  /** Long enough without a call: say where the variable must be. */
  hint?: boolean;
  /** The token replaces one the agent may hold already: its setup takes the old one out first. */
  replaced?: boolean;
  /** The old token was revoked and the new one could not be made: say so, and offer to try again. */
  revokedOnly?: boolean;
  /** The agent has called: the token is off the page, which is on its way to the next step. */
  connected?: boolean;
  /** Where focus goes after the button that had it is gone; `n` tells one move from the next. */
  focus?: AgentFocus | null;
  /** Reached from a proof's card: step 3 is the proof's prompt, and the page goes back to the card once the agent calls. */
  proof?: AgentConnectProof | null;
  /**
   * The agent signs in with GitHub: step 2 is the client's sign-in setup (`mcpSignInSetupOf`), with the token in a fold
   * under it, while no token is made or waiting on this page.
   */
  signIn?: boolean;
  /**
   * The steps inside another page (the Start page, onboarding), under its own heading: the agent and its setup, then
   * the wait for its first call. No back link, no title, no Claude key link and no first prompt: the page around it
   * offers those, and goes on to its own prompt.
   */
  embedded?: boolean;
  /** "Contributing only? You can also use a Claude key →": left out for someone who uses Learn alone. */
  keyLink?: boolean;
  /** Once the agent says hello the page stays, with the next step: the account was in the workspace already. */
  stay?: boolean;
  /** Staying, without the Contribute sign: the next step is Contribute's setup ("Finish setting up"), or Learn. */
  finishSetup?: boolean;
  /** The name the next token gets; the client and the OS until the user writes another. */
  tokenName?: string;
  onTokenName?: (name: string) => void;
  /** The agents to pick, in order. */
  clients?: readonly McpClient[];
  /**
   * Embedded, signing in: another page's own words (Build's start flow). Its line over the agent buttons, its
   * paragraph, no token fold, the agent buttons only until the setup is done, and the late line.
   */
  variant?: AgentConnectVariant | null;
  /** With a variant: long enough without a call that the waiting line says so. */
  late?: boolean;
  /** A client with an install link: its install button or its other way was pressed, and the page waits. */
  watching?: boolean;
  /** A client with an install link: its other way is open (or its tab picked), its steps in place of the install's. */
  byHand?: boolean;
  onInstall?: () => void;
  onByHand?: () => void;
  /** With tabs: the install link's tab picked again. It shows the steps and starts nothing. */
  onPickInstall?: () => void;
  /** Claude's claude.ai link pressed: the page waits, and the tab picked stays. */
  onWeb?: () => void;
};

/**
 * B1, the own-agent path on one screen: which agent, then a token and the setup for it in place (B1b), then the first
 * call, which the page waits for.
 */
export function AgentConnectView({
  client,
  onClient,
  stage,
  shown,
  pending,
  os,
  detectedOs,
  onOs,
  onCreate,
  onAdded,
  onReopen,
  onReplace,
  working = false,
  full = false,
  unavailable = false,
  error,
  hint = false,
  replaced = false,
  revokedOnly = false,
  connected = false,
  focus = null,
  proof = null,
  signIn = false,
  embedded = false,
  keyLink = true,
  stay = false,
  finishSetup = false,
  tokenName,
  onTokenName = () => {},
  clients = MCP_CLIENTS_WITH_VS_CODE,
  variant = null,
  late = false,
  watching = false,
  byHand = false,
  onInstall = () => {},
  onByHand = () => {},
  onPickInstall = () => {},
  onWeb = () => {},
}: AgentConnectViewProps) {
  const id = useId();
  const name = MCP_CLIENT_NAMES[client];
  const added = stage === 'added' || connected;
  const signInSetup = signIn ? (variant?.setupOf ?? mcpSignInSetupOf)(client, os) : null;
  // One click instead of the file, for the clients that take an install link: the client asks before it adds anything.
  const install = signInSetup ? (variant?.installOf ?? mcpAgentInstallLinkOf)(client) : undefined;
  const connectHeading = useRef<HTMLHeadingElement>(null);
  const helloHeading = useRef<HTMLHeadingElement>(null);
  // In Learn the steps have no headings of their own: focus goes to the blocks.
  const connectBlock = useRef<HTMLDivElement>(null);
  const helloBlock = useRef<HTMLDivElement>(null);

  // By what it says, not by the object: while a token is being made, React replays the state's later changes on each
  // draw, and a move already made must not be made again.
  const { target, n } = focus ?? {};
  // biome-ignore lint/correctness/useExhaustiveDependencies: `n` tells one move from the next.
  useEffect(() => {
    if (target === 'connect') (connectHeading.current ?? connectBlock.current)?.focus();
    if (target === 'hello') (helloHeading.current ?? helloBlock.current)?.focus();
  }, [target, n]);

  const picker = <AgentPicker client={client} clients={clients} onClient={onClient} otherAgent={variant?.otherAgent} />;
  const nameField = (
    <TokenNameField id={id} value={tokenName ?? mcpTokenNameOf(client, os)} onChange={onTokenName} disabled={working} />
  );
  // The tabs' Terminal tab starts the same wait as an install link's button.
  const signInWait = Boolean(install || signInSetup?.tabs) && watching;
  const waitStatus = (
    <WaitStatus
      name={name}
      client={client}
      os={os}
      signInSetup={signInSetup}
      signInWait={signInWait}
      added={added}
      connected={connected}
      hint={hint}
      variant={variant}
      late={late}
      embedded={embedded}
      stay={stay}
      finishSetup={finishSetup}
      proof={proof}
    />
  );

  const connectBody = unavailable ? (
    <p className="text-sm text-muted-foreground">Not available yet. It is coming soon.</p>
  ) : stage === 'token' && shown && !connected ? (
    <TokenReady
      token={shown}
      client={client}
      os={os}
      detectedOs={detectedOs}
      onOs={onOs}
      onDone={onAdded}
      onReplace={onReplace}
      replacing={working}
      replaced={replaced}
      focusOnShow={focus?.target === 'token'}
    />
  ) : signInSetup && added ? (
    <SignInAdded name={name} setup={signInSetup} connected={connected} onReopen={onReopen} />
  ) : added ? (
    <TokenAdded
      name={name}
      connected={connected}
      shown={shown}
      pending={pending}
      working={working}
      onReopen={onReopen}
      onReplace={onReplace}
    />
  ) : signInSetup ? (
    <SignInSetup
      name={name}
      setup={signInSetup}
      install={install}
      variant={variant}
      watching={watching}
      byHand={byHand}
      waitStatus={waitStatus}
      nameField={nameField}
      working={working}
      full={full}
      onCreate={onCreate}
      onAdded={onAdded}
      onInstall={onInstall}
      onByHand={onByHand}
      onPickInstall={onPickInstall}
      onWeb={onWeb}
    />
  ) : (
    <CreateToken nameField={nameField} onCreate={onCreate} working={working} full={full} revokedOnly={revokedOnly} />
  );

  const errorBlock = error ? (
    <div role="alert" className="flex flex-wrap items-center gap-x-3 gap-y-1" data-agent-error>
      <p className="text-sm font-medium text-destructive">
        {revokedOnly ? `Your old token is revoked, and a new one wasn't made. ${error}` : error}
      </p>
      {revokedOnly ? (
        <Button type="button" variant="outline" onClick={onCreate} disabled={working} className={plainButton}>
          {working ? 'Creating…' : 'Try again'}
        </Button>
      ) : null}
    </div>
  ) : null;

  if (embedded) {
    // Inside another page, under its "Connect your agent": the agent, its setup, then the wait for its call.
    return (
      <div className="flex flex-col gap-3.5" data-connect-path="agent" data-connect-mode="embedded">
        {variant && !added ? <p className="text-sm text-muted-foreground">{variant.intro}</p> : null}
        {variant && added ? null : picker}
        <div ref={connectBlock} tabIndex={-1} className="flex flex-col gap-3.5 outline-none" data-agent-stage={stage}>
          {connectBody}
          {errorBlock}
        </div>
        {added ? (
          <div ref={helloBlock} tabIndex={-1} className="outline-none" data-agent-hello="waiting">
            {waitStatus}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 sm:gap-5" data-connect-path="agent">
      <div className="flex flex-col gap-2 pb-1">
        <Link
          href={WORKSPACE_PATHS.agent}
          prefetch={false}
          className="inline-flex items-center gap-1.5 self-start rounded text-sm font-semibold text-link max-sm:min-h-11"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Agent
        </Link>
        <span className="text-xs font-semibold text-primary">About a minute · once per computer</span>
        <h1 className={HEADING.page}>Connect your own agent</h1>
        <p className="text-foreground/80">
          Your agent fixes issues on your computer, with the plan you already pay for, and hands each change back.
          Nothing reaches GitHub before you approve it. One connection serves Contribute and Learn.
        </p>
        {keyLink ? (
          <p className="text-sm text-muted-foreground" data-key-link="">
            Contributing only?{' '}
            <Link
              href={WORKSPACE_PATHS.agentKey}
              prefetch={false}
              className="underline underline-offset-4 hover:text-foreground"
            >
              You can also use a Claude key →
            </Link>
          </p>
        ) : null}
      </div>

      <section aria-labelledby={`${id}-a1`} className={cn(card, idleCard)}>
        <h2 id={`${id}-a1`} className={cardTitle}>
          1 · Which agent do you use?
        </h2>
        {picker}
      </section>

      <section
        aria-labelledby={`${id}-a2`}
        className={cn(card, added ? idleCard : activeCard)}
        data-agent-stage={stage}
      >
        <h2 id={`${id}-a2`} ref={connectHeading} tabIndex={-1} className={cn(cardTitle, 'outline-none')}>
          2 · Add GitRanks to {name}
        </h2>
        {/* Mounted from the start, so the call is announced when step 3 drops its status block for a page that stays. */}
        <p role="status" aria-live="polite" className="sr-only" data-agent-connected-status>
          {connected && stay && !proof ? `${name} is connected to GitRanks.` : ''}
        </p>
        {connectBody}
        {errorBlock}
      </section>

      <section
        aria-labelledby={`${id}-a3`}
        className={cn(card, added ? activeCard : cn(idleCard, 'opacity-55'))}
        data-agent-hello={added ? 'waiting' : 'next'}
      >
        <h2 id={`${id}-a3`} ref={helloHeading} tabIndex={-1} className={cn(cardTitle, 'outline-none')}>
          {proof ? '3 · Run the proof prompt' : '3 · Say hello from your agent'}
        </h2>
        {added ? (
          <div className="flex flex-col gap-3.5" data-agent-prompt={proof ? 'proof' : 'hello'}>
            <p className="text-sm text-foreground/80">
              {proof
                ? `Start ${name} in any folder and ask it. It connects, reads the brief and starts on the proof:`
                : `Start ${name} and ask it:`}
            </p>
            <CodeBlock label={proof ? 'Prompt for your agent' : `Prompt for ${name}`} copyLabel="Copy the prompt" wrap>
              {proof ? proof.prompt : AGENT_FIRST_PROMPT}
            </CodeBlock>
            {/* Connected and staying: step 2 says so, and the prompt and the buttons are what comes next. */}
            {connected && stay && !proof ? <NextStep name={name} finishSetup={finishSetup} /> : waitStatus}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            {signInSetup
              ? `Comes next, once ${name} is signed in to GitRanks.`
              : `Comes next, once GitRanks is added to ${name}.`}
          </p>
        )}
      </section>
    </div>
  );
}
