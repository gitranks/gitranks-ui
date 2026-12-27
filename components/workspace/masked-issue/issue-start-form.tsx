'use client';

import Link from 'next/link';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { EnterKey } from '@/components/workspace/masked-issue/facts';
import { StepMark, stepBoxOf } from '@/components/workspace/masked-issue/issue-steps';
import { useEnterKey } from '@/components/workspace/masked-issue/use-enter-key';
import { cn } from '@/lib/utils';
import { reportContributeStep } from '@/lib/workspace/click-report';
import { clockOf } from '@/lib/workspace/issue/masked-issue';
import { WORKSPACE_ANCHORS, WORKSPACE_PATHS } from '@/lib/workspace/paths';
import { EARLIER_PLUGIN_LIMIT_LINE, OWN_AGENT_LIMIT_LINE } from '@/lib/workspace/start/limit-words';
import { issuePromptLineOf, startPromptOf } from '@/lib/workspace/start/prompt';

/** How the fix is made, from Learn: with the walkthrough, or the fix alone. */
export type StartWay = 'teach' | 'fix';
/** Which agent makes it, when the person has both. */
export type StartAgent = 'own' | 'hosted';

export type IssueStartFormProps = {
  /** Where the person came from: Learn offers the choice of how; Contribute does not. */
  from: 'learn' | 'contribute';
  /** The issue's page on GitHub, which the prompt names. */
  issueUrl: string;
  /**
   * From Learn, an issue kept for people who are learning: no "How" step, the walkthrough is always on, and one line
   * says so. From Contribute it changes nothing.
   */
  learnOnly?: boolean;
  /** The agents connected now. */
  agents: { own: boolean; hosted: boolean };
  /** The own agent's name, "Claude Code"; null: "your agent". */
  ownName?: string | null;
  /** From Contribute: the person also uses Learn, so one quiet line offers the walkthrough. */
  alsoLearn?: boolean;
  /**
   * From Learn: "Just fix it" is offered (a fix made with Contribute, for a person who went through its onboarding).
   * Without it there is no "How" step: the fix comes with its walkthrough.
   */
  justFix?: boolean;
  /**
   * The look was held longer already (on the way into an onboarding): when the hold ends, said after the copy in place
   * of the 30 minutes a first copy holds it for. Null: today's words.
   */
  heldUntil?: string | null;
  /** The zone `heldUntil` is written in; the browser's without it. */
  timeZone?: string;
  /** The steps that connect an agent, for someone who has none connected yet. */
  connect?: ReactNode;
  /** Pull requests waiting on maintainers, when they are too many to start another; null: room to start. */
  waitingPrs?: number | null;
  /** The person's own agent can start a plain fix all the same: the limit is the hosted agent's and a walkthrough's. */
  ownGoesOn?: boolean;
  /**
   * The issue is not read yet: the form waits as the page's second step, quiet (a plain border, its button outlined,
   * Enter not its own). Everything in it still works.
   */
  later?: boolean;
  /** The prompt was copied already (the catalogue's state). */
  initialCopied?: boolean;
  initialWay?: StartWay;
  initialAgent?: StartAgent;
  /** Each copy of the prompt: the page holds the issue longer, once. */
  onCopy?: () => void;
  /** "Start with the hosted agent". */
  onHostedStart?: () => void;
  /** The hosted agent is being started. */
  hostedSending?: boolean;
};

const TILE =
  'flex min-w-0 cursor-pointer flex-col gap-1 rounded-lg border bg-background p-3.5 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5';
const STEP_TITLE = 'text-sm font-semibold leading-6';
const LINK = 'font-medium text-link hover:underline';

/** One part of the form: its title and its body; dimmed while it waits for the part before. `n` counts it. */
function Step({
  n,
  title,
  waiting = false,
  children,
}: {
  n: number;
  title: string;
  waiting?: boolean;
  children: ReactNode;
}) {
  return (
    <li
      className={cn('flex min-w-0 flex-col gap-2.5', waiting && 'opacity-50')}
      data-step={n}
      aria-disabled={waiting || undefined}
    >
      <h3 className={cn(STEP_TITLE, 'm-0')}>{title}</h3>
      {children}
    </li>
  );
}

/** Two tiles of the same size, one chosen. */
function Tiles<T extends string>({
  label,
  value,
  onChange,
  tiles,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  tiles: { value: T; title: string; text: string }[];
}) {
  const ids = useId();
  return (
    <RadioGroup
      aria-label={label}
      value={value}
      onValueChange={(next) => onChange(next as T)}
      className="grid gap-3 sm:grid-cols-2"
    >
      {tiles.map((tile) => (
        <label key={tile.value} htmlFor={`${ids}-${tile.value}`} className={TILE}>
          <span className="flex items-center gap-2 text-sm font-semibold">
            <RadioGroupItem id={`${ids}-${tile.value}`} value={tile.value} />
            {tile.title}
          </span>
          <span className="text-[13px] leading-normal text-muted-foreground">{tile.text}</span>
        </label>
      ))}
    </RadioGroup>
  );
}

/** The prompt in a dark box with its copy button, and what happens next under it. */
function PromptBox({
  prompt,
  line,
  agentName,
  copied,
  onCopy,
  heldUntil,
  timeZone,
  later,
  holds,
  ownPr,
  limitLine,
}: {
  prompt: string;
  /** The line over it: the prompt names this issue. */
  line: string;
  agentName: string;
  copied: boolean;
  onCopy: () => void;
  heldUntil: string | null;
  timeZone?: string;
  /** The form is the page's second step: the button outlined, with no Enter. */
  later: boolean;
  /** From Learn: a copy holds the issue 30 minutes. From Contribute nothing is held until the agent starts. */
  holds: boolean;
  /** A plain fix from Contribute: the person says yes in their agent, not on the site. */
  ownPr: boolean;
  /** At the limit that still holds for a plugin before version 1.0: the line that says so. */
  limitLine: string | null;
}) {
  return (
    <>
      <p className="m-0 text-sm text-muted-foreground" data-prompt-line="">
        {line}
      </p>
      <div className="flex flex-wrap items-center gap-3 rounded-lg bg-[#0a0a0a] px-4 py-3 font-mono text-sm text-[#fafafa]">
        <span className="min-w-0 flex-[1_1_240px] break-words" data-prompt="">
          {prompt}
        </span>
        <Button
          type="button"
          variant={copied || later ? 'outline' : 'default'}
          onClick={onCopy}
          className={cn('h-9 font-sans font-semibold max-sm:min-h-11', copied || later ? 'text-foreground' : 'px-5')}
        >
          {copied ? 'Copy again' : 'Copy the prompt'}
          {copied || later ? null : <EnterKey />}
        </Button>
      </div>
      {copied ? (
        <p role="status" className="m-0 text-sm font-medium text-foreground">
          Copied. Waiting for {agentName}.{' '}
          {!holds
            ? 'The issue is yours once it starts.'
            : heldUntil
              ? `The issue is held until ${clockOf(heldUntil, timeZone)}.`
              : 'The issue is now held for 30 minutes.'}
        </p>
      ) : (
        <p className="m-0 text-xs text-muted-foreground">
          This page moves on by itself when your agent starts.{' '}
          {ownPr ? 'Nothing reaches GitHub before you say yes.' : 'Nothing reaches GitHub before you approve.'}
        </p>
      )}
      {limitLine ? (
        <p className="m-0 text-xs text-muted-foreground" data-limit-line="">
          {limitLine}
        </p>
      ) : null}
    </>
  );
}

/** Step 2's head: its mark, "Start fixing it", and, while the issue is not read yet, when it comes. */
function StartHead({ later, className }: { later: boolean; className?: string }) {
  return (
    <div className={cn('flex flex-wrap items-center gap-x-3 gap-y-1', className)}>
      <StepMark n={2} state={later ? 'later' : 'main'} />
      <h2 id="start-fixing-title" tabIndex={-1} className="m-0 text-lg font-semibold outline-none">
        Start fixing it
      </h2>
      {later ? <span className="text-sm text-muted-foreground">once you have read it</span> : null}
    </div>
  );
}

/**
 * "Start fixing it": the page's step 2, under the issue, full width. With the brand's border and the filled button once
 * the issue is read; quiet before (`later`), though it works the same. Its parts follow where the person came from and
 * which agent they have. From Learn the first part is how (with the walkthrough or not), and the hosted agent is not
 * offered, since it has no Learn mode. From Contribute there is no choice of how; a person who also uses Learn gets one
 * quiet line that adds the walkthrough. With no agent connected the first part connects one, and the prompt waits
 * dimmed. When too many pull requests wait for maintainers, the last part says so, with nothing to paste.
 */
export function IssueStartForm({
  from,
  issueUrl,
  learnOnly = false,
  agents,
  ownName = null,
  alsoLearn = false,
  justFix = true,
  heldUntil = null,
  timeZone,
  connect = null,
  waitingPrs = null,
  ownGoesOn = true,
  initialCopied = false,
  initialWay,
  initialAgent,
  onCopy,
  onHostedStart,
  hostedSending = false,
  later = false,
}: IssueStartFormProps) {
  const learn = from === 'learn';
  // Kept for learners from Learn, or "Just fix it" not offered: the walkthrough is always on, with nothing to choose.
  const teachOnly = learn && (learnOnly || !justFix);
  const [chosenWay, setWay] = useState<StartWay>(initialWay ?? (learn ? 'teach' : 'fix'));
  const way: StartWay = teachOnly ? 'teach' : chosenWay;
  const hosted = agents.hosted && !learn;
  const own = agents.own;
  const [agent, setAgent] = useState<StartAgent>(initialAgent ?? (own ? 'own' : 'hosted'));
  const [copied, setCopied] = useState(initialCopied);
  const agentName = ownName ?? 'your agent';
  const prompt = startPromptOf(issueUrl, way === 'teach' ? 'lesson' : 'fix');
  const chosen: StartAgent | null = own && hosted ? agent : own ? 'own' : hosted ? 'hosted' : null;

  // The first copy starts the 30 minutes; a copy after it changes nothing.
  const reported = useRef(initialCopied);
  const copy = () => {
    navigator.clipboard
      ?.writeText(prompt)
      .then(() => {
        setCopied(true);
        // Each copy from Contribute counts, by its button or by Enter.
        if (!learn) reportContributeStep('contribute_issue_copy');
        if (reported.current) return;
        reported.current = true;
        onCopy?.();
      })
      .catch(() => {});
  };
  // The limit on open pull requests is GitRanks' own agent's, and a walkthrough's: a plain fix by the person's own agent
  // from Contribute is not held by it.
  const waiting = !learn && chosen === 'own' && way === 'fix' && ownGoesOn ? null : waitingPrs;
  const ready = !waiting && chosen !== null;
  useEnterKey(!ready || later ? null : chosen === 'own' ? copy : hostedSending ? null : (onHostedStart ?? null));

  // A new prompt (the way changed) has not been copied yet.
  const shownPrompt = useRef(prompt);
  useEffect(() => {
    if (shownPrompt.current === prompt) return;
    shownPrompt.current = prompt;
    setCopied(false);
  }, [prompt]);

  const steps: ReactNode[] = [];
  let count = 0;
  const next = () => {
    count += 1;
    return count;
  };
  const change = (
    <Link href={WORKSPACE_PATHS.agent} prefetch={false} className={LINK}>
      Change
    </Link>
  );

  if (learn && !teachOnly) {
    steps.push(
      <Step key="how" n={next()} title="How">
        <Tiles
          label="How"
          value={way}
          onChange={setWay}
          tiles={[
            {
              value: 'teach',
              title: 'Fix it and teach me',
              text: 'Your agent fixes it and writes the walkthrough. You answer a few questions, then send the pull request.',
            },
            {
              value: 'fix',
              title: 'Just fix it',
              text: 'Your agent fixes it. You read the change, then send the pull request.',
            },
          ]}
        />
      </Step>,
    );
  }

  if (!chosen) {
    steps.push(
      <Step key="connect" n={next()} title="Connect your agent">
        {connect}
      </Step>,
      <Step key="wait" n={next()} title="Paste one prompt in your agent" waiting>
        <p className="m-0 text-sm text-muted-foreground">Shows when your agent is connected.</p>
      </Step>,
    );
  } else {
    steps.push(
      <Step key="agent" n={next()} title="Your agent">
        {own && hosted ? (
          <Tiles
            label="Your agent"
            value={agent}
            onChange={setAgent}
            tiles={[
              {
                value: 'own',
                title: 'My own agent',
                text: ownName
                  ? `${ownName}, on your machine. You paste one prompt.`
                  : 'On your machine. You paste one prompt.',
              },
              {
                value: 'hosted',
                title: 'The hosted agent',
                text: 'On your Claude key, up to your caps. You paste nothing.',
              },
            ]}
          />
        ) : own ? (
          <p className="m-0 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{ownName ?? 'Your agent'}</span> is connected. {change}
          </p>
        ) : (
          <p className="m-0 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">The hosted agent</span>, on your Claude key. It stops at the
            caps you set. {change}
          </p>
        )}
      </Step>,
    );
    const lastTitle = chosen === 'own' ? `Paste this in ${ownName ?? 'your agent'}` : 'Start';
    steps.push(
      <Step key="last" n={next()} title={lastTitle}>
        {waiting ? (
          <p role="status" className="m-0 text-sm font-medium text-foreground">
            {waiting === 1
              ? 'Your pull request is waiting on maintainers. A new one can start when it is merged or closed.'
              : `${waiting} of your pull requests are waiting on maintainers. A new one can start when one is merged or closed.`}{' '}
            {!learn && own && ownGoesOn && chosen === 'hosted' ? `${OWN_AGENT_LIMIT_LINE} ` : null}
            <Link href={WORKSPACE_ANCHORS.limitRow} prefetch={false} className={LINK}>
              Change the limit in Settings
            </Link>
          </p>
        ) : chosen === 'own' ? (
          <PromptBox
            prompt={prompt}
            line={issuePromptLineOf(agentName, way === 'teach' ? 'lesson' : 'fix')}
            agentName={agentName}
            copied={copied}
            onCopy={copy}
            heldUntil={heldUntil}
            timeZone={timeZone}
            later={later}
            holds={learn}
            ownPr={!learn && way === 'fix'}
            limitLine={waitingPrs ? EARLIER_PLUGIN_LIMIT_LINE : null}
          />
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant={later ? 'outline' : 'default'}
              onClick={hostedSending ? undefined : onHostedStart}
              aria-disabled={hostedSending || undefined}
              className="h-10 px-6 font-semibold aria-disabled:opacity-60 max-sm:min-h-11"
            >
              {hostedSending ? 'Starting…' : 'Start with the hosted agent'}
              {hostedSending || later ? null : <EnterKey />}
            </Button>
            <span className="text-sm text-muted-foreground">
              It brings you a tested change to review. Nothing reaches GitHub before you approve.
            </span>
          </div>
        )}
      </Step>,
    );
  }

  return (
    <section
      className={cn(stepBoxOf(later ? 'later' : 'main'), 'gap-5')}
      aria-labelledby="start-fixing-title"
      data-start-form={from}
      data-later={later ? '' : undefined}
    >
      <StartHead later={later} />
      {learn && learnOnly ? (
        <p className="m-0 max-w-[70ch] text-sm text-muted-foreground sm:pl-9" data-learn-only="">
          Your agent fixes it and writes the walkthrough. You answer a few questions, then send the pull request. This
          issue is kept for people who are learning, so it always comes with its walkthrough.
        </p>
      ) : null}
      <ol className="m-0 flex list-none flex-col gap-5 p-0 sm:pl-9">{steps}</ol>
      {!learn && alsoLearn && chosen === 'own' ? (
        <p className="m-0 border-t pt-3 text-sm text-muted-foreground sm:ml-9" data-walkthrough-line="">
          {way === 'teach' ? 'The walkthrough is added to this fix. ' : 'You also use GitRanks Learn. '}
          <button type="button" className={LINK} onClick={() => setWay(way === 'teach' ? 'fix' : 'teach')}>
            {way === 'teach' ? 'Leave it out' : 'Add the walkthrough to this fix'}
          </button>
        </p>
      ) : null}
    </section>
  );
}

export type IssueSetupFormProps = {
  /** The line under the button: how long the setup takes, and that it comes back here. */
  line: string;
  /** "Start fixing it": the look held longer, then the onboarding. */
  onPress: () => void;
  /** The press is on its way. */
  pressing?: boolean;
  /** The issue is not read yet: the page's second step, its button outlined, with no Enter. */
  later?: boolean;
};

/**
 * "Start fixing it" for a person who has not gone through the onboarding the fix needs: in the form's place, its
 * heading, one button with Enter, and one line that says the setup comes back to this issue.
 */
export function IssueSetupForm({ line, onPress, pressing = false, later = false }: IssueSetupFormProps) {
  useEnterKey(pressing || later ? null : onPress);
  return (
    <section
      className={cn(stepBoxOf(later ? 'later' : 'main'), 'items-start gap-2.5')}
      aria-labelledby="start-fixing-title"
      data-start-setup=""
      data-later={later ? '' : undefined}
    >
      <StartHead later={later} className="mb-2.5" />
      <Button
        type="button"
        variant={later ? 'outline' : 'default'}
        onClick={pressing ? undefined : onPress}
        aria-disabled={pressing || undefined}
        className="h-10 px-6 font-semibold aria-disabled:opacity-60 max-sm:min-h-11 sm:ml-9"
        data-setup-press=""
      >
        Start fixing it
        {later ? null : <EnterKey />}
      </Button>
      <p className="m-0 text-sm text-muted-foreground sm:pl-9" data-setup-line="">
        {line}
      </p>
    </section>
  );
}
