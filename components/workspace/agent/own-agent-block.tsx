'use client';

import { SquareTerminal } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { flushSync } from 'react-dom';

import { Pill } from '@/components/shared/pill';
import { Button, buttonVariants } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/workspace/ui/confirm-dialog';
import { HEADING } from '@/components/workspace/ui/primitives';
import { cn } from '@/lib/utils';
import type { ContributeMcpToken, ContributeOwnAgent } from '@/lib/workspace/contribute.types';
import { contributeErrorMessage } from '@/lib/workspace/errors';
import { dayLabel, relativeLabel } from '@/lib/workspace/format';
import { revokeMcpToken } from '@/lib/workspace/mcp/mcp-oauth.actions';
import { connectionProductOf, isSignedInAgent } from '@/lib/workspace/mcp/oauth-consent';
import { MCP_DOCS_PATH, WORKSPACE_PATHS } from '@/lib/workspace/paths';

/** Said under the connections: the agent works on strangers' text. */
export const OWN_AGENT_SAFETY = 'Your agent reads issue text written by strangers. Keep its permission prompts on.';

/** A connection's line: the product it opens, its last call, then the token's last 4 or when the agent signed in. */
function connectionLineOf(token: ContributeMcpToken, now: Date): string {
  return [
    connectionProductOf(token),
    token.lastUsedAt ? `Last call ${relativeLabel(token.lastUsedAt, now)}` : 'No call yet',
    isSignedInAgent(token) ? `signed in ${dayLabel(token.createdAt)}` : `token gr_…${token.last4 ?? ''}`,
  ]
    .filter(Boolean)
    .join(' · ');
}

/** Connected once the agent called with it, or signed in; a token not used yet is only live. */
const isConnected = (token: ContributeMcpToken) => isSignedInAgent(token) || !!token.lastUsedAt;

/** One connection: the agent and where, whether it called, and Revoke (Disconnect for one that signed in). */
function ConnectionCard({ token, now }: { token: ContributeMcpToken; now?: Date }) {
  const signedIn = isSignedInAgent(token);
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Revoked: the card says so, without its button, until the page reads the connections again. */
  const [revoked, setRevoked] = useState(false);
  const [pending, startTransition] = useTransition();
  const done = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (revoked) done.current?.focus();
  }, [revoked]);

  const revoke = () =>
    startTransition(async () => {
      setError(null);
      const result = await revokeMcpToken(token.id);
      if (!result.ok) {
        setError(contributeErrorMessage(result.error, result.message));
        return;
      }
      setConfirming(false);
      setRevoked(true);
      router.refresh();
    });

  return (
    <li
      data-mcp-token={token.id}
      className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border bg-card px-4 py-3.5"
    >
      <span
        aria-hidden="true"
        className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground"
      >
        <SquareTerminal className="size-4" />
      </span>
      <span className="flex min-w-0 flex-[1_1_220px] flex-col gap-0.5">
        <span className="flex flex-wrap items-center gap-2 font-medium">
          {token.name}
          {revoked ? null : isConnected(token) ? (
            <Pill tone="green">Connected</Pill>
          ) : (
            <Pill tone="neutral">Not used yet</Pill>
          )}
        </span>
        {revoked ? (
          <span ref={done} role="status" tabIndex={-1} className="text-sm text-muted-foreground outline-none">
            {signedIn
              ? 'Disconnected. It can no longer reach us.'
              : 'Revoked. An agent using it can no longer reach us.'}
          </span>
        ) : (
          <span className="text-sm text-muted-foreground">{connectionLineOf(token, now ?? new Date())}</span>
        )}
      </span>
      {revoked ? null : (
        <ConfirmDialog
          trigger={
            <Button
              type="button"
              variant="ghost"
              className="ml-auto min-h-10 px-2 text-sm underline underline-offset-4 max-sm:ml-12"
            >
              {signedIn ? 'Disconnect' : 'Revoke'}
              <span className="sr-only"> {token.name}</span>
            </Button>
          }
          open={confirming}
          onOpenChange={(open) => {
            if (open) setError(null);
            setConfirming(open);
          }}
          title={signedIn ? `Disconnect "${token.name}"?` : `Revoke "${token.name}"?`}
          description={
            signedIn
              ? 'It can no longer reach us, and the issues it is working on go back if it is your only connection. Sign in from it again to reconnect.'
              : 'An agent using this token can no longer reach us, and the token cannot be brought back. Connect it again with a new one.'
          }
          action={signedIn ? 'Disconnect' : 'Revoke token'}
          pendingAction={signedIn ? 'Disconnecting…' : 'Revoking…'}
          pending={pending}
          error={error}
          onConfirm={revoke}
        />
      )}
    </li>
  );
}

/** With more connections than this, the latest `CONNECTIONS_SHOWN` show and the rest fold into one line. */
const CONNECTIONS_UNFOLDED = 3;
const CONNECTIONS_SHOWN = 2;

/** When a connection was last in use: its last call, or its making for one that has not called yet. */
const lastUseOf = (token: ContributeMcpToken) => token.lastUsedAt ?? token.createdAt;

/** The connections, the one used last first. */
const byLastUse = (tokens: readonly ContributeMcpToken[]) =>
  [...tokens].sort((a, b) => lastUseOf(b).localeCompare(lastUseOf(a)));

/**
 * The connections as cards, the one used last first. Up to three show whole; with more, the latest two, then one line
 * for the rest ("3 more connections, the latest call 16 hours ago") whose button opens them in place.
 */
function ConnectionList({ tokens, now }: { tokens: readonly ContributeMcpToken[]; now?: Date }) {
  const [all, setAll] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  // The button leaves the page once pressed: the focus goes on to the first connection it opened.
  const showAll = () => {
    flushSync(() => setAll(true));
    list.current?.children[CONNECTIONS_SHOWN]?.querySelector<HTMLElement>('button, a')?.focus();
  };
  const sorted = byLastUse(tokens);
  const folds = !all && sorted.length > CONNECTIONS_UNFOLDED;
  const shown = folds ? sorted.slice(0, CONNECTIONS_SHOWN) : sorted;
  const rest = folds ? sorted.slice(CONNECTIONS_SHOWN) : [];
  const latest = rest.find((token) => token.lastUsedAt)?.lastUsedAt;
  return (
    <>
      <ul ref={list} className="flex flex-col gap-2" data-own-agent="connected">
        {shown.map((token) => (
          <ConnectionCard key={token.id} token={token} now={now} />
        ))}
      </ul>
      {rest.length ? (
        <p
          className="rounded-xl border border-dashed px-4 py-3 text-sm text-muted-foreground"
          data-connections-folded={rest.length}
        >
          {rest.length} more connections,{' '}
          {latest ? `the latest call ${relativeLabel(latest, now ?? new Date())}` : 'none has called yet'}.{' '}
          <button
            type="button"
            onClick={showAll}
            className="inline-flex font-semibold text-link hover:underline max-sm:min-h-11 max-sm:items-center"
          >
            Show all {sorted.length}
          </button>
        </p>
      ) : null}
    </>
  );
}

const MCP_DOCS_LINK =
  'inline-flex items-center self-center text-sm font-semibold text-link hover:underline max-sm:min-h-11';

/**
 * The Agent tab's "Your own agent" (`#own-agent`): one card per live connection, each with Revoke (the one used last
 * first; past three, the rest fold into a line), then "Connect another agent" and the MCP docs. None: "No agent is
 * connected." and Connect your agent. `ownAgent` is `undefined` when its read failed. The chip says what it serves:
 * Contribute and Learn.
 */
export function OwnAgentBlock({ ownAgent, now }: { ownAgent: ContributeOwnAgent | undefined; now?: Date }) {
  const tokens = ownAgent?.tokens ?? [];
  return (
    <section id="own-agent" aria-labelledby="own-agent-title" className="flex scroll-mt-20 flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <h2 id="own-agent-title" className={HEADING.section}>
          Your own agent
        </h2>
        <Pill tone="neutral">For Contribute and Learn</Pill>
      </div>
      {ownAgent === undefined ? (
        <p
          className="rounded-xl border border-dashed px-4 py-3.5 text-sm text-muted-foreground"
          data-own-agent="failed"
        >
          Your connections didn&apos;t load. Reload to try again.
        </p>
      ) : tokens.length ? (
        <>
          <ConnectionList tokens={tokens} now={now} />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href={WORKSPACE_PATHS.agentConnect}
              prefetch={false}
              className={cn(buttonVariants({ variant: 'outline' }), 'min-h-10 px-4')}
            >
              Connect another agent
            </Link>
            <Link href={MCP_DOCS_PATH} prefetch={false} className={MCP_DOCS_LINK}>
              The MCP docs: setup and tools for every agent →
            </Link>
          </div>
          <p data-safety="" className="text-sm font-medium">
            {OWN_AGENT_SAFETY}
          </p>
        </>
      ) : (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed px-4 py-3.5"
          data-own-agent="none"
        >
          <span className="text-sm text-muted-foreground">No agent is connected.</span>
          <Link
            href={WORKSPACE_PATHS.agentConnect}
            prefetch={false}
            className={cn(buttonVariants(), 'min-h-10 px-4 font-semibold')}
          >
            Connect your agent
          </Link>
        </div>
      )}
    </section>
  );
}
