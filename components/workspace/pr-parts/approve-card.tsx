'use client';

import { CircleAlert, CircleCheck, Files, FlaskConical, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import type { ReactNode, Ref } from 'react';

import { TONE_CLASSES } from './agent-report';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { SendKey } from '@/components/workspace/pr-parts/send-key';
import { cn } from '@/lib/utils';
import { SEND_BACK_NOTE_MAX } from '@/lib/workspace/mcp/token';
import type { AgentFact } from '@/lib/workspace/pull-request/agent-checks';
import type { ApproveNote } from '@/lib/workspace/pull-request/pull-request-approve';

const NOTE_TONES = {
  plain: 'bg-muted/50 text-foreground',
  warning: 'bg-warning-soft text-warning-soft-foreground',
  error: 'bg-negative/10 text-foreground',
} as const;

/** A fact's icon: what it is about, and whether it is good news. */
function FactIcon({ fact }: { fact: AgentFact }) {
  const good = fact.tone === 'good';
  const Icon =
    fact.kind === 'risk'
      ? good
        ? ShieldCheck
        : ShieldAlert
      : fact.kind === 'size'
        ? Files
        : fact.kind === 'proof'
          ? FlaskConical
          : good
            ? CircleCheck
            : CircleAlert;
  return <Icon aria-hidden="true" className={cn('mt-0.5 size-4 shrink-0', TONE_CLASSES[fact.tone])} />;
}

/** The send-back field: what the agent should change, open in the card while it is written. */
export type CardSendBack = {
  text: string;
  fieldRef: Ref<HTMLTextAreaElement>;
  onText: (text: string) => void;
  onClose: () => void;
};

/**
 * Approve's card, in the place the pull request's page keeps for its one action: what to do, why it waits for the
 * person, the facts a reviewer decides on, the sign-off when the project wants one, then the two buttons side by side
 * at one size, and the status under them. "Send it back to your agent" opens its field in the card; the buttons never
 * move.
 */
export function ApproveCard({
  id,
  reason,
  walkthroughDone,
  facts,
  signOff,
  note,
  walkthroughHref,
  button,
  ready,
  sending,
  keyName,
  onSend,
  sendBack,
  onOpenSendBack,
  onSubmitSendBack,
  backButtonRef,
  buttonsRef,
  after,
}: {
  id: string;
  reason: string | null;
  /** Learn: the walkthrough is passed, with where its answers are. */
  walkthroughDone: { answers: Route | null } | null;
  facts: AgentFact[];
  /** The sign-off tick, when the project checks every commit for it. */
  signOff: { checked: boolean; onChange: (checked: boolean) => void } | null;
  note: ApproveNote;
  walkthroughHref: Route | null;
  button: string;
  ready: boolean;
  sending: boolean;
  keyName: string;
  onSend: () => void;
  /** The send-back field while it is open; null when it is closed. */
  sendBack: CardSendBack | null;
  /** Opens the field; absent when the change cannot go back to the agent. */
  onOpenSendBack?: () => void;
  onSubmitSendBack: () => void;
  backButtonRef?: Ref<HTMLButtonElement>;
  /** The buttons' row, which the bar at the window's foot watches. */
  buttonsRef?: Ref<HTMLDivElement>;
  /** What follows the status (the lesson offered after sending). */
  after?: ReactNode;
}) {
  return (
    <section
      id="approve"
      className="flex min-w-0 scroll-mt-6 flex-col gap-4 rounded-xl border-2 border-primary bg-card p-5"
      aria-labelledby={`${id}-send`}
      data-approve-card=""
    >
      <div className="flex flex-col gap-1">
        <h2 id={`${id}-send`} className="m-0 text-lg font-semibold text-balance">
          Read the change, then send the pull request
        </h2>
        {reason ? (
          <p className="m-0 text-sm break-words text-muted-foreground" data-review-reason="">
            {reason}
          </p>
        ) : null}
        {walkthroughDone ? (
          <p className="m-0 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 text-foreground">
              <CircleCheck aria-hidden="true" className="size-4 text-positive" />
              You finished the walkthrough.
            </span>
            {walkthroughDone.answers ? (
              <Link className="font-semibold text-link hover:underline" href={walkthroughDone.answers} prefetch={false}>
                See your answers
              </Link>
            ) : null}
          </p>
        ) : null}
      </div>
      {facts.length ? (
        <ul className="m-0 flex list-none flex-col gap-2 p-0" data-agent-facts="">
          {facts.map((fact) => (
            <li key={fact.kind} className="flex items-start gap-2.5 text-sm" data-fact={fact.kind}>
              <FactIcon fact={fact} />
              <span className="min-w-0 break-words">
                <span className="font-medium text-foreground">{fact.lead}</span>
                {fact.text ? <span className="text-muted-foreground"> {fact.text}</span> : null}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {sendBack ? (
        <div className="flex flex-col gap-1.5" data-send-back="">
          <span className="flex items-center justify-between gap-2">
            <label htmlFor={`${id}-back`} className="text-sm font-medium text-foreground">
              What should your agent change?
            </label>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              className="text-muted-foreground max-sm:size-11"
              aria-label="Close without sending it back"
              title="Close without sending it back"
              onClick={sendBack.onClose}
            >
              <X aria-hidden="true" />
            </Button>
          </span>
          <Textarea
            ref={sendBack.fieldRef}
            id={`${id}-back`}
            rows={3}
            value={sendBack.text}
            maxLength={SEND_BACK_NOTE_MAX}
            onChange={(event) => sendBack.onText(event.target.value)}
            className="min-h-21 text-sm"
          />
        </div>
      ) : signOff ? (
        <label className="flex items-start gap-3 text-sm" htmlFor={`${id}-signoff`}>
          <Checkbox
            id={`${id}-signoff`}
            checked={signOff.checked}
            onCheckedChange={(checked) => signOff.onChange(checked === true)}
            className="mt-0.5"
          />
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="font-medium text-foreground">Sign off the commits (DCO)</span>
            <span className="text-muted-foreground">
              This project checks every commit for it. You certify the Developer Certificate of Origin for this change.
            </span>
          </span>
        </label>
      ) : null}
      <div ref={buttonsRef} className="flex flex-wrap items-center gap-3" data-approve-buttons="">
        {sendBack ? (
          <Button
            type="button"
            className="font-semibold max-sm:min-h-11 max-sm:flex-1"
            disabled={sending || !sendBack.text.trim()}
            onClick={onSubmitSendBack}
          >
            Send it back
            <SendKey name={keyName} />
          </Button>
        ) : (
          <>
            <Button
              type="button"
              className="font-semibold max-sm:min-h-11 max-sm:flex-1"
              disabled={!ready}
              onClick={onSend}
            >
              {button}
              <SendKey name={keyName} />
            </Button>
            {onOpenSendBack ? (
              <Button
                ref={backButtonRef}
                type="button"
                variant="outline"
                className="max-sm:min-h-11 max-sm:flex-1"
                disabled={sending}
                onClick={onOpenSendBack}
              >
                Send it back to your agent
              </Button>
            ) : null}
          </>
        )}
      </div>
      {sendBack ? null : (
        <p role="status" className={cn('m-0 rounded-lg p-3 text-sm', NOTE_TONES[note.tone])} data-note={note.tone}>
          {note.lead && note.link === 'walkthrough' && walkthroughHref ? (
            <Link className="font-semibold underline" href={walkthroughHref} prefetch={false}>
              {note.lead}
            </Link>
          ) : note.lead ? (
            <b className="font-semibold">{note.lead}</b>
          ) : null}
          {note.lead ? ' ' : null}
          {note.text}
        </p>
      )}
      {after}
    </section>
  );
}

/** Approve in its place when its read was lost: say so, with a reload of the page (a full one, the read again). */
export function ApproveUnavailable({ href }: { href: Route }) {
  return (
    <section
      id="approve"
      className="flex flex-col gap-2 rounded-xl border-2 border-primary bg-card p-5"
      data-approve-unavailable=""
    >
      <h2 className="m-0 text-lg font-semibold">Approve didn't load</h2>
      <p className="m-0 text-sm text-muted-foreground">
        Nothing was sent.{' '}
        <a href={href} className="font-semibold text-link hover:underline">
          Reload the page
        </a>{' '}
        to try again.
      </p>
    </section>
  );
}
