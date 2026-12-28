'use client';

import type { Route } from 'next';
import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

import { AgentReport, ApproveSectionHead } from './agent-report';
import { ApproveBar, useScrolledPast } from './approve-bar';
import { ApproveCard } from './approve-card';
import { type DiffFileMark, DiffViewer } from './diff-viewer';
import { Textarea } from '@/components/ui/textarea';
import { ApproveTitle } from '@/components/workspace/pr-parts/approve-title';
import { FlaggedNotice } from '@/components/workspace/pr-parts/flagged-notice';
import { useSendKey, useSendKeyName } from '@/components/workspace/pr-parts/send-key';
import { cn } from '@/lib/utils';
import { reportContributeStep } from '@/lib/workspace/click-report';
import { type AgentResult, agentCheckRowsOf, agentFactsOf } from '@/lib/workspace/pull-request/agent-checks';
import {
  FLAGGED_KIND_LABELS,
  type FlaggedFiles,
  fileAnchorOf,
  flaggedStatusOf,
} from '@/lib/workspace/pull-request/flagged-files';
import type { ContributeTitleRule } from '@/lib/workspace/pull-request/pr-conventions';
import {
  type ApproveCardState,
  approveCardOf,
  titleRuleBreakOf,
} from '@/lib/workspace/pull-request/pull-request-approve';
import type { PullRequestApproval } from '@/lib/workspace/pull-request/pull-request-page.types';
import { PR_BODY_MAX, prBodyPreview } from '@/lib/workspace/session/attempt-format';
import type { LearnFixMade } from '@/types/generated/graphql';

/** What the person sends: the title and the description they wrote, and the sign-off tick. */
export type ApproveSend = { title: string; description: string; signOff: boolean };

export type ApproveScreenProps = {
  made: LearnFixMade;
  issueNumber: number;
  approval: PullRequestApproval;
  /** The agent's own result: its checks and the risk it rated; absent when it was not read. */
  result?: AgentResult | null;
  /** The change as a unified diff, read file by file; left out when the page has none. */
  patch?: string | null;
  /** `walkthrough`: where "Finish the walkthrough first" leads, while it is not passed. */
  links?: { answers?: Route | null; lesson?: Route | null; walkthrough?: Route | null };
  state?: ApproveCardState;
  onSend?: (send: ApproveSend) => void;
  /** "Send it back to your agent", with what to change. */
  onSendBack?: (note: string) => void;
  /** The catalogue's states: the description's pane, the field for sending it back open, with its words. */
  initialPane?: 'write' | 'preview';
  initialSendBack?: string | null;
  /** The change's files to look at before sending, and the ones left out; absent or empty: no notice. */
  flagged?: FlaggedFiles | null;
  /** Autopilot held the change for its flagged files: the card says why. */
  held?: boolean;
  /** Why the change waits for the person, under the card's heading (`reviewReasonLineOf`). */
  reason?: string | null;
  /** The project's rule for a title, when read. */
  titleRule?: ContributeTitleRule | null;
  /** Whether the commits name gitranks as a co-author (`coAuthorLineOf`). */
  coAuthor?: string | null;
  /** Leaves a flagged file out of the pull request, or puts it back. */
  onLeaveOut?: (path: string, leftOut: boolean) => void;
  /** The path whose choice is being saved. */
  leaving?: string | null;
  /** Why the last leave-out did not go through, under its row. */
  leaveOutError?: { path: string; text: string } | null;
};

/** The description as GitHub shows it: Markdown, never HTML, without images. Links open in a new tab. */
const PREVIEW: Components = {
  a: ({ href, children }) => {
    const url = href && /^https?:\/\//.test(href) ? href : null;
    return url ? (
      <a href={url} target="_blank" rel="noopener noreferrer nofollow" className="text-link hover:underline">
        {children}
      </a>
    ) : (
      <span>{children}</span>
    );
  },
  code: ({ children }) => (
    <code className="rounded-sm bg-muted px-1 py-0.5 font-mono text-[0.85em] whitespace-break-spaces">{children}</code>
  ),
  ul: ({ children }) => <ul className="m-0 flex list-disc flex-col gap-1 ps-5">{children}</ul>,
  ol: ({ children }) => <ol className="m-0 flex list-decimal flex-col gap-1 ps-5">{children}</ol>,
  p: ({ children }) => <p className="m-0">{children}</p>,
};

/** Markdown as GitHub draws it on the pull request, raw HTML dropped; a line break the text asks for is kept. */
function Markdown({ text }: { text: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      skipHtml
      disallowedElements={['img']}
      unwrapDisallowed
      components={PREVIEW}
    >
      {text.replace(/<br\s*\/?>/gi, '\n\n')}
    </ReactMarkdown>
  );
}

/**
 * Approve and send, one screen for Learn and Contribute, drawn on the pull request's page in the place of its box and
 * cards, in the order a reviewer reads: the card with the facts and the one action, what the agent did (for the person
 * alone), the pull request as the project will see it, and the change file by file. Ctrl + Enter (⌘ + Enter on a Mac)
 * sends; Enter alone does nothing. Once the card has scrolled away, a bar at the window's foot keeps its buttons.
 * "Send it back to your agent" opens a field in the card. A lockfile, CI configuration or binary file in the change is
 * listed before the diff, each one can be left out of the pull request, and the card's note says so.
 */
export function ApproveScreen({
  made,
  issueNumber,
  approval,
  result = null,
  patch,
  links = {},
  state = 'ready',
  onSend,
  onSendBack,
  initialPane = 'preview',
  initialSendBack = null,
  flagged = null,
  held = false,
  reason = null,
  titleRule = null,
  coAuthor = null,
  onLeaveOut,
  leaving = null,
  leaveOutError = null,
}: ApproveScreenProps) {
  const id = useId();
  const [title, setTitle] = useState(approval.title);
  const [description, setDescription] = useState(approval.description);
  const [signOff, setSignOff] = useState(approval.signOffOn);
  const [pane, setPane] = useState(initialPane);
  const [sendBack, setSendBack] = useState<string | null>(initialSendBack);
  const keyName = useSendKeyName();
  const backField = useRef<HTMLTextAreaElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const buttons = useRef<HTMLDivElement>(null);
  const openedBack = useRef(false);
  const scrolledPast = useScrolledPast(buttons);

  useEffect(() => {
    // Without a scroll of its own: the bar's "Send it back" scrolls smoothly to the card.
    if (sendBack !== null && openedBack.current) backField.current?.focus({ preventScroll: true });
    if (sendBack === null && openedBack.current) backButton.current?.focus();
  }, [sendBack]);

  const status = flaggedStatusOf(flagged, held);
  const broken = titleRuleBreakOf(title, approval.titlePrefix, titleRule);
  const draft = { title, signOff, titleBlocked: broken?.blocks };
  const card = approveCardOf(approval, draft, state, status ? { text: status, held } : null);
  // While a file is being left out or put back, nothing is sent: the pull request carries what the screen shows.
  const ready = card.ready && leaving === null;
  // While a send is under way, nothing else goes: neither the send again nor sending it back.
  const sending = state === 'sending';
  const send = () => {
    if (!ready) return;
    // A Contribute fix's, counted by click and by its key alike.
    if (made !== 'LEARN') reportContributeStep('contribute_approve');
    onSend?.({ title: title.trim(), description, signOff });
  };
  const back = () => {
    if (!sending && sendBack?.trim()) onSendBack?.(sendBack.trim());
  };
  const openBack = () => {
    openedBack.current = true;
    setSendBack('');
  };

  // The one key that sends: Ctrl + Enter, wherever the focus is; Enter alone does nothing on this screen.
  useSendKey(() => (sendBack !== null ? back() : send()));

  const learn = made === 'LEARN';
  const facts = agentFactsOf(result, approval.change, flagged);
  const checks = agentCheckRowsOf(result);
  const marks = flagged?.files.length
    ? Object.fromEntries(
        flagged.files.map((file): [string, DiffFileMark] => [
          file.path,
          {
            label: FLAGGED_KIND_LABELS[file.kind],
            out: flagged.leftOut.includes(file.path),
            id: fileAnchorOf(file.path),
          },
        ]),
      )
    : undefined;
  // What blocks the send or why it failed, as the card says it; else the facts in a few words.
  const barLine =
    card.note.tone === 'plain'
      ? ['Nothing sent yet.', ...facts.map((fact) => fact.lead.replace(/[.,;:]$/, ''))].slice(0, 3).join(' · ')
      : [card.note.lead, card.note.text].filter(Boolean).join(' ');

  return (
    <div className="flex min-w-0 flex-col gap-8" data-approve="">
      <ApproveCard
        id={id}
        reason={reason}
        walkthroughDone={learn && approval.walkthroughPassed ? { answers: links.answers ?? null } : null}
        facts={facts}
        signOff={approval.signOffNeeded ? { checked: signOff, onChange: setSignOff } : null}
        note={card.note}
        walkthroughHref={links.walkthrough ?? null}
        button={card.button}
        ready={ready}
        sending={sending}
        keyName={keyName}
        onSend={send}
        sendBack={
          sendBack !== null
            ? { text: sendBack, fieldRef: backField, onText: setSendBack, onClose: () => setSendBack(null) }
            : null
        }
        onOpenSendBack={onSendBack ? openBack : undefined}
        onSubmitSendBack={back}
        backButtonRef={backButton}
        buttonsRef={buttons}
        after={
          learn && approval.lessonLater ? (
            <p className="m-0 text-sm text-muted-foreground" data-lesson-later="">
              After it is sent: questions on{' '}
              {links.lesson ? (
                <Link href={links.lesson} prefetch={false} className="font-medium text-foreground hover:underline">
                  {approval.lessonLater.title}
                </Link>
              ) : (
                <span className="font-medium text-foreground">{approval.lessonLater.title}</span>
              )}
              , if you want them.
            </p>
          ) : null
        }
      />

      <AgentReport id={`${id}-did`} summary={approval.change.summary} checks={checks} />

      <section className="flex flex-col gap-4" aria-labelledby={`${id}-pr`}>
        <ApproveSectionHead id={`${id}-pr`} title="Your pull request" audience="public" />
        <ApproveTitle title={title} prefix={approval.titlePrefix} broken={broken} onTitle={setTitle} />
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor={`${id}-body`} className="text-sm font-semibold text-foreground">
              Description
            </label>
            <fieldset aria-label="Write or preview" className="m-0 inline-flex gap-0.5 rounded-lg border bg-card p-0.5">
              {(['preview', 'write'] as const).map((each) => (
                <button
                  key={each}
                  type="button"
                  aria-pressed={pane === each}
                  className={cn(
                    'rounded-md px-3 py-1 text-xs whitespace-nowrap max-sm:min-h-11',
                    pane === each ? 'bg-muted font-semibold text-foreground' : 'font-medium text-muted-foreground',
                  )}
                  onClick={() => setPane(each)}
                >
                  {each === 'write' ? 'Write' : 'Preview'}
                </button>
              ))}
            </fieldset>
          </div>
          <Textarea
            id={`${id}-body`}
            hidden={pane !== 'write'}
            rows={10}
            value={description}
            maxLength={PR_BODY_MAX}
            onChange={(event) => setDescription(event.target.value)}
            className="field-sizing-fixed resize-y font-mono text-xs leading-normal md:text-xs"
          />
          {pane === 'preview' ? (
            <div
              className="flex flex-col gap-3 rounded-md border bg-background p-4 text-sm leading-relaxed break-words text-foreground shadow-xs"
              data-preview=""
            >
              <Markdown text={prBodyPreview(description, issueNumber)} />
            </div>
          ) : null}
        </div>
        <div className="flex flex-col gap-1.5 rounded-lg border border-dashed px-3.5 py-3" data-footer="">
          <span className="text-xs font-semibold text-muted-foreground">Added under your text</span>
          <div className="flex flex-col gap-1 text-sm break-words text-muted-foreground">
            <Markdown text={approval.footer} />
          </div>
        </div>
        {coAuthor ? (
          <p className="m-0 text-sm text-muted-foreground" data-co-author="">
            {coAuthor}
          </p>
        ) : null}
      </section>

      <section className="flex flex-col gap-3" aria-labelledby={`${id}-change`}>
        <ApproveSectionHead id={`${id}-change`} title="The change" audience="public" />
        {flagged?.files.length ? (
          <FlaggedNotice
            flagged={flagged}
            onLeaveOut={onLeaveOut}
            busy={leaving}
            disabled={sending}
            error={leaveOutError}
          />
        ) : null}
        {patch ? <DiffViewer patch={patch} title="File by file" marks={marks} /> : null}
      </section>

      <ApproveBar
        shown={scrolledPast && sendBack === null}
        button={card.button}
        ready={ready}
        sending={sending}
        line={barLine}
        warn={card.note.tone !== 'plain'}
        onSend={send}
        onSendBack={
          onSendBack
            ? () => {
                openBack();
                document.getElementById('approve')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            : undefined
        }
      />
    </div>
  );
}
