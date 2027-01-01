import { ArrowLeft, CheckIcon, LoaderCircle } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import { type ReactNode, useId } from 'react';

import { Pill } from '@/components/shared/pill';
import { Button } from '@/components/ui/button';
import { type PlacesAllow, PlacesNotice } from '@/components/workspace/start/places-notice';
import { StartRefusal } from '@/components/workspace/start/start-refusal';
import { CodeBlock } from '@/components/workspace/ui/code-block';
import { CopyButton } from '@/components/workspace/ui/copy-button';
import { HEADING } from '@/components/workspace/ui/primitives';
import { RefChips } from '@/components/workspace/ui/ref-chips';
import { cn } from '@/lib/utils';
import { SIZES } from '@/lib/workspace/format';
import { settingsPathOf } from '@/lib/workspace/paths';
import { startPromptOf } from '@/lib/workspace/start/prompt';
import {
  agentNameOf,
  githubIssueUrlOf,
  lastCallLabel,
  startIssueUrlOf,
  startStepsOpen,
} from '@/lib/workspace/start/start-page';
import type { LearnStartConnection, StartPageIssueView } from '@/lib/workspace/start/start-page.types';
import { startRefusalOf } from '@/lib/workspace/start/start-refusals';
import type { ContributeIssueSize } from '@/types/generated/graphql';

const card = 'flex flex-col gap-3.5 rounded-2xl bg-card p-4.5 sm:p-5.5';
const activeCard = 'border-2 border-primary';
const idleCard = 'border';
/** A step that comes later: its title and when it shows. */
const laterCard = 'gap-2 border opacity-60';
const link = 'font-semibold text-link hover:underline';
/** A link on its own line: 44px tall on phones. */
const phoneTarget = 'inline-flex items-center max-sm:min-h-11';

/** Where the prompt goes, and what the agent then does. */
const PROMPT_LINE = 'In a terminal, in any folder. Your agent copies the project to your computer and fixes the issue.';
/** VS Code takes the prompt in its chat, not in a terminal. */
const PROMPT_LINE_VS_CODE = PROMPT_LINE.replace('In a terminal, in any folder.', "In VS Code's chat, in Agent mode.");

/** "Small", "Medium": an issue's size as the rows word it; nothing for a size we don't know. */
const sizeNameOf = (size: string | null | undefined): string | null =>
  size && Object.hasOwn(SIZES, size) ? SIZES[size as ContributeIssueSize] : null;

/** What the issue card shows in place of a read, or over it: a repo and title it knows. */
export type StartPageCard = { repo?: string; title?: string };

/** The issue: the repo and its Issue chip, language and size, the title, and why it was picked. */
function IssueCard({
  issueRef,
  issue,
  card: given,
}: {
  issueRef: { repo: string; issue: number };
  issue: StartPageIssueView | null;
  card?: StartPageCard;
}) {
  const row = issue?.start.issue ?? null;
  const repo = given?.repo ?? row?.repo ?? (issue ? issueRef.repo : null);
  const title = given?.title ?? row?.title ?? null;
  const size = sizeNameOf(row?.size);
  const why = row?.why?.trim();
  const url = issue ? startIssueUrlOf(issue) : githubIssueUrlOf(issueRef.repo, issueRef.issue);
  return (
    <div className="flex flex-col gap-1.5 rounded-xl border bg-card p-4" data-start-issue={row ? 'read' : 'unread'}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        {repo ? (
          <RefChips repo={repo} issue={issueRef.issue} />
        ) : (
          <>
            <span className="text-sm">The issue you picked</span>
            <a href={url} target="_blank" rel="noopener noreferrer" className={cn(link, 'font-mono')}>
              Issue #{issueRef.issue} ↗
            </a>
          </>
        )}
        {row?.language ? <span>{row.language}</span> : null}
        {size ? <span>Size {size.toLowerCase()}</span> : null}
      </div>
      {title ? (
        <span className="font-semibold text-pretty">{title}</span>
      ) : repo ? (
        <span className="font-mono font-semibold break-all">
          {repo}#{issueRef.issue}
        </span>
      ) : null}
      {why ? (
        <span className="text-sm text-muted-foreground" data-why="">
          <span className="sr-only">Why it was picked: </span>
          {why}
        </span>
      ) : null}
    </div>
  );
}

const capitalized = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** What step 3 shows: the connect step first, the wait, the 30 minutes up, or a refusal. */
export type StartPageStage = 'connect' | 'waiting' | 'timeout' | 'refused';

export type StartPageScreenProps = {
  issueRef: { repo: string; issue: number };
  /** Attempts at a time full: one more place, saved from the notice, which stays once the steps open. */
  allow?: PlacesAllow;
  /** The issue's answer; null: nothing was read (a visitor), and the card draws from `card`. */
  issue: StartPageIssueView | null;
  card?: StartPageCard;
  /** Step 1 done: the agent has called. Null until it has. */
  connection: LearnStartConnection | null;
  /** Step 1's connect steps, while no agent has called. */
  connect: ReactNode;
  /** 30 minutes of the page shown and nothing from the agent. */
  timedOut?: boolean;
  checking?: boolean;
  onCheckAgain?: () => void;
  /** Drawn before "Connect your agent"; the steps after it are then numbered from 2. */
  firstSection?: ReactNode;
  /** The steps after `firstSection` drawn dimmed and inert. */
  locked?: boolean;
  back: { href: Route; label: string };
  /** `flow`: no back link row of its own. */
  frame: 'tabs' | 'flow';
  now: Date;
};

/**
 * The Start page for one issue: the issue, then three steps. Connect the agent (once), paste one prompt, and the page
 * goes on to the issue's page when the agent takes it. A refusal says why the issue can't be started now and leaves
 * only step 1.
 */
export function StartPageScreen({
  issueRef,
  issue,
  card: given,
  connection,
  connect,
  timedOut = false,
  checking = false,
  onCheckAgain,
  firstSection,
  locked = false,
  back,
  frame,
  now,
  allow,
}: StartPageScreenProps) {
  const id = useId();
  const refusal = issue ? startRefusalOf(issue, back) : null;
  // Every place taken, or a place just allowed here and now free: the notice that names the places.
  const places = refusal?.kind === 'places' ? refusal.words : !refusal && allow?.saved != null ? allow.kept : null;
  const open = issue ? startStepsOpen(issue) : true;
  const agent = agentNameOf(connection?.client);
  const waits = !!issue && open && !!connection;
  const issueUrl = issue ? startIssueUrlOf(issue) : githubIssueUrlOf(issueRef.repo, issueRef.issue);
  const stage: StartPageStage = !open ? 'refused' : waits && timedOut ? 'timeout' : waits ? 'waiting' : 'connect';
  const first = firstSection ? 2 : 1;

  const steps = (
    <>
      <section
        aria-labelledby={`${id}-s1`}
        className={cn(card, connection ? idleCard : activeCard)}
        data-start-step="connect"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 id={`${id}-s1`} className={HEADING.card}>
            {first} · Connect your agent
          </h2>
          {connection ? (
            <Pill tone="green">
              <CheckIcon aria-hidden="true" />
              Done
            </Pill>
          ) : null}
        </div>
        {connection ? (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl bg-positive/10 px-3.5 py-3 text-sm text-positive-strong"
          >
            <CheckIcon aria-hidden="true" className="mt-0.5 size-4 flex-none" />
            <span>
              <span className="font-semibold">{capitalized(agent)} is connected.</span>
              {connection.lastCallAt ? ` Its last call was ${lastCallLabel(connection.lastCallAt, now)}.` : null}
            </span>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              Once per computer. Your agent works with the plan you already have.
            </p>
            {connect}
          </>
        )}
      </section>

      {open ? (
        <>
          {connection ? (
            <section
              aria-labelledby={`${id}-s2`}
              className={cn(card, stage === 'waiting' ? activeCard : idleCard)}
              data-start-step="prompt"
            >
              <h2 id={`${id}-s2`} className={HEADING.card}>
                {first + 1} · Paste this in {agent}
              </h2>
              <p className="text-sm text-muted-foreground">
                {connection.client === 'vscode' ? PROMPT_LINE_VS_CODE : PROMPT_LINE}
              </p>
              {/* The page's one copy control is the button under it. */}
              <CodeBlock label="Ask your agent" wrap>
                {startPromptOf(issueUrl)}
              </CodeBlock>
              <CopyButton
                text={startPromptOf(issueUrl)}
                label="Copy the prompt"
                variant="default"
                source="contribute_start_copy"
                className="self-start px-4 font-semibold max-sm:w-full"
              />
            </section>
          ) : (
            <section aria-labelledby={`${id}-s2`} aria-disabled="true" className={cn(card, laterCard)}>
              <h2 id={`${id}-s2`} className={HEADING.card}>
                {first + 1} · Paste one prompt in your agent
              </h2>
              <p className="text-sm text-muted-foreground">Shows when your agent is connected.</p>
            </section>
          )}

          <section
            aria-labelledby={`${id}-s3`}
            aria-disabled={waits ? undefined : 'true'}
            className={cn(card, !waits ? laterCard : stage === 'timeout' ? activeCard : idleCard)}
            data-start-step="opens"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id={`${id}-s3`} className={HEADING.card}>
                {first + 2} · This issue’s page opens
              </h2>
              {stage === 'waiting' ? (
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin" />
                  Waiting for {agent}
                </span>
              ) : null}
            </div>
            {/* Announced as it changes: the wait ran out. */}
            <div aria-live="polite" className="flex flex-col gap-3.5">
              {!waits ? (
                <p className="text-sm text-muted-foreground">As soon as your agent takes the issue.</p>
              ) : stage === 'timeout' ? (
                <p className="text-sm" data-start-timeout="">
                  Nothing from your agent yet. Check that it is connected, or paste the prompt again.
                </p>
              ) : (
                <>
                  <p className="max-w-prose text-sm text-muted-foreground">
                    This page moves on by itself when your agent takes the issue, usually within a minute of the prompt.{' '}
                    You can close it: the work shows under Right now on the Contribute tab.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Nothing after a few minutes?{' '}
                    <Link href={settingsPathOf('own-agent')} prefetch={false} className={link}>
                      Check your agent’s connection
                    </Link>{' '}
                    ·{' '}
                    <Link href={back.href} prefetch={false} className={link}>
                      Pick another issue
                    </Link>
                  </p>
                </>
              )}
              {waits && timedOut && onCheckAgain ? (
                <Button
                  type="button"
                  onClick={onCheckAgain}
                  disabled={checking}
                  className="min-h-11 self-start px-5 font-semibold max-sm:w-full"
                >
                  {checking ? 'Checking…' : 'Check again'}
                </Button>
              ) : null}
            </div>
          </section>
        </>
      ) : null}
    </>
  );

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 sm:gap-5" data-start-page={stage}>
      {frame === 'tabs' ? (
        <Link
          href={back.href}
          prefetch={false}
          className={cn('flex items-center gap-1 self-start text-sm font-semibold text-link', phoneTarget)}
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          {back.label}
        </Link>
      ) : null}
      <div className="flex flex-col items-start gap-2 pb-1">
        <h1 className={HEADING.page}>Fix this issue</h1>
        <p className="max-w-prose text-foreground/80">
          Your agent fixes this issue on your computer and shows you the change. After you say yes, it opens the pull
          request from your GitHub account.
        </p>
      </div>

      <IssueCard issueRef={issueRef} issue={issue} card={given} />

      {places ? (
        // The places' notice in one place, before a save and after it: it changes in place.
        <PlacesNotice
          words={places}
          allow={allow}
          code={refusal ? (issue?.start.refusal ?? '') : undefined}
          kept={!refusal}
          onCheckAgain={onCheckAgain}
          checking={checking}
        />
      ) : refusal ? (
        <StartRefusal copy={refusal} code={issue?.start.refusal ?? ''} allow={allow} />
      ) : null}

      {firstSection}
      {locked ? (
        <div inert className="flex flex-col gap-4 opacity-60 sm:gap-5" data-start-locked="">
          {steps}
        </div>
      ) : (
        steps
      )}
    </div>
  );
}
