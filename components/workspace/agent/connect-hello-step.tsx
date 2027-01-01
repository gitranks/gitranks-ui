import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { INSTALL_BUTTON_CLASS } from '@/components/workspace/ui/install-button';
import { cn } from '@/lib/utils';
import type { AgentConnectProof, AgentConnectVariant } from '@/lib/workspace/agent/agent-connect';
import { contributeSource } from '@/lib/workspace/click-tracking';
import { ANTIGRAVITY_RELOAD, type McpClient, type McpOs } from '@/lib/workspace/mcp/clients';
import type { McpConnectSetup } from '@/lib/workspace/mcp/sign-in';
import { mcpTokenCheckOf, tokenInConfigOf } from '@/lib/workspace/mcp/token';
import { GETTING_IN_PATHS, PICK_ISSUE_PATHS, WORKSPACE_PATHS } from '@/lib/workspace/paths';

/** Without the Contribute sign, the setup comes before the agent's first issue there. */
function FinishSetupLine({ name }: { name: string }) {
  return (
    <p className="text-sm" data-agent-next="finish-setup">
      Before {name} takes issues on Contribute,{' '}
      <Link
        href={GETTING_IN_PATHS.contributeStart}
        prefetch={false}
        className="font-semibold text-link hover:underline"
        {...contributeSource('contribute_finish_setup')}
      >
        finish setting up
      </Link>
      . On{' '}
      <Link href={PICK_ISSUE_PATHS.learn} prefetch={false} className="font-semibold text-link hover:underline">
        Learn
      </Link>{' '}
      it can start now.
    </p>
  );
}

/** Connected on the page that stays: where to go now, as buttons under the prompt. */
export function NextStep({ name, finishSetup }: { name: string; finishSetup: boolean }) {
  return (
    <div className="flex flex-col gap-3 border-t pt-3.5" data-agent-next={finishSetup ? 'finish-setup' : 'go'}>
      <p className="text-sm">
        {finishSetup ? (
          `Before ${name} takes issues on Contribute, finish setting up. On Learn it can start now.`
        ) : (
          <>
            {name} picks an issue and starts on it. Or pick one yourself on Contribute or Learn and press{' '}
            <span className="font-semibold">Start</span>.
          </>
        )}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button asChild className={INSTALL_BUTTON_CLASS}>
          <Link
            href={finishSetup ? GETTING_IN_PATHS.contributeStart : WORKSPACE_PATHS.contribute}
            prefetch={false}
            {...(finishSetup ? contributeSource('contribute_finish_setup') : {})}
          >
            {finishSetup ? 'Finish setting up' : 'Go to Contribute'}
          </Link>
        </Button>
        <Button asChild variant="outline" className={INSTALL_BUTTON_CLASS}>
          <Link href={PICK_ISSUE_PATHS.learn} prefetch={false}>
            Go to Learn
          </Link>
        </Button>
      </div>
    </div>
  );
}

/**
 * The wait for the agent's first call: what starts it, a hint or a late line after a while without one, and that it is
 * connected.
 */
export function WaitStatus({
  name,
  client,
  os,
  signInSetup,
  signInWait,
  added,
  connected,
  hint,
  variant,
  late,
  embedded,
  stay,
  finishSetup,
  proof,
}: {
  name: string;
  client: McpClient;
  os: McpOs;
  signInSetup: McpConnectSetup | null;
  signInWait: boolean;
  added: boolean;
  connected: boolean;
  hint: boolean;
  variant: AgentConnectVariant | null;
  late: boolean;
  embedded: boolean;
  stay: boolean;
  finishSetup: boolean;
  proof: AgentConnectProof | null;
}) {
  // What starts the agent's first call: the page's prompt asks for one; embedded, starting the agent (and signing it
  // in) is the call, and the page's own prompt comes after.
  const waitingText =
    signInWait && !added ? (
      <>
        <span className="font-semibold">Waiting for {name} to sign in…</span>{' '}
        <span className="text-muted-foreground">
          {embedded ? 'This step closes by itself the moment it does.' : 'This page moves on by itself.'}
        </span>
      </>
    ) : embedded ? (
      <>
        <span className="font-semibold">Waiting for {name} to call GitRanks…</span>{' '}
        <span className="text-muted-foreground">
          {signInSetup
            ? `Start ${name} and sign it in. ${signInSetup.check}`
            : client === 'vscode'
              ? 'Open VS Code and send a message in Agent mode: it calls GitRanks then. This step closes by itself the moment it does.'
              : `Start ${name}, or restart it if it is open: it calls GitRanks as it starts. This step closes by itself the moment it does.`}
        </span>
      </>
    ) : (
      <>
        <span className="font-semibold">Waiting for your agent to connect…</span>{' '}
        <span className="text-muted-foreground">This page moves on by itself the moment it calls.</span>
      </>
    );

  // The page can't see this agent's call: nothing is waited for, so no pulse and no hint.
  const unseen = connected ? undefined : variant?.unseen;

  // With a variant, long without a call: the line says so in its place, and its dot turns to a warning.
  const lateText =
    variant && late && signInSetup && !connected && !unseen ? (
      <>
        <span className="font-semibold">{variant.late.title(name)}</span>{' '}
        <span className="text-muted-foreground">{variant.late.text(client, signInSetup.check)}</span>
      </>
    ) : null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col gap-2.5 rounded-xl border border-dashed border-primary/40 bg-muted/40 px-4 py-3.5"
      data-agent-late={lateText ? '' : undefined}
    >
      <div className="flex items-center gap-3.5">
        <span aria-hidden="true" className="relative size-3 flex-none">
          <span
            className={cn(
              'absolute inset-0 rounded-full',
              lateText ? 'bg-warning' : 'bg-primary',
              !connected && !lateText && !unseen && 'motion-safe:animate-contribute-pulse',
            )}
          />
          <span className={cn('absolute inset-0 rounded-full', lateText ? 'bg-warning' : 'bg-primary')} />
        </span>
        {connected ? (
          <span className="text-sm font-semibold">
            {proof
              ? `Your agent is connected. Taking you back to PR #${proof.prNumber}…`
              : embedded || stay
                ? 'Your agent is connected.'
                : 'Your agent is connected. Taking you on…'}
          </span>
        ) : (
          <span className="text-sm">
            {unseen ? <span className="font-semibold">{unseen}</span> : (lateText ?? waitingText)}
          </span>
        )}
      </div>
      {/* The embedded sign-in says how to check it already, but beside an install link. */}
      {hint && !connected && !unseen && !(embedded && signInSetup && !signInWait) ? (
        // In the status region, so it is announced when it appears.
        <span className="text-xs text-muted-foreground" data-agent-hint>
          {signInSetup ? (
            `Nothing yet? ${signInSetup.check}`
          ) : tokenInConfigOf(client) ? (
            `Nothing yet? Check that the gitranks entry in ${name}'s MCP config holds your latest token, then ${ANTIGRAVITY_RELOAD} and ask again.`
          ) : (
            <>
              Nothing yet? The variable must be set where {name} runs. In that terminal,{' '}
              <code className="font-mono">{mcpTokenCheckOf(os)}</code> should print your token. If it prints nothing,
              open a new terminal, check again, and start {name} from there.{' '}
              {client === 'claude-code'
                ? 'If you made a new token since you added GitRanks, run the setup again: Claude keeps the token it read then.'
                : `If you made a new token since, restart ${name}, so it reads the new one.`}
            </>
          )}
        </span>
      ) : null}
      {embedded && connected && stay && !proof && finishSetup ? <FinishSetupLine name={name} /> : null}
      {embedded && connected && stay && !proof && !finishSetup ? (
        <p className="text-sm" data-agent-next="">
          Next, pick an issue on{' '}
          <Link href={WORKSPACE_PATHS.contribute} prefetch={false} className="font-semibold text-link hover:underline">
            Contribute
          </Link>{' '}
          or{' '}
          <Link href={PICK_ISSUE_PATHS.learn} prefetch={false} className="font-semibold text-link hover:underline">
            Learn
          </Link>{' '}
          and press Start.
        </p>
      ) : null}
    </div>
  );
}
