'use client';

import { Clock } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type RefObject, useEffect, useRef, useState } from 'react';

import { GONE, IssueLiveStatus, useFocusOnGone } from './issue-live-status';
import { IssueRowMenu, type RowMenuEntry } from './issue-row-menu';
import { IssueScoreValue, ScoreDot } from './issue-score';
import { Pill } from '@/components/shared/pill';
import { Button } from '@/components/ui/button';
import { useInFlowExit } from '@/components/workspace/getting-in/flow-bookmark';
import { MaskedIssueRow, type MaskedIssueRowProps } from '@/components/workspace/masked-issue/masked-issue-row';
import { IssueRepoRules } from '@/components/workspace/pull-request/issue-repo-rules';
import { StartControl, useHostedStart } from '@/components/workspace/start/start-control';
import { LimitNotice } from '@/components/workspace/ui/limit-notice';
import { RefChips } from '@/components/workspace/ui/ref-chips';
import { cn } from '@/lib/utils';
import { type ContributeSource, contributeSource } from '@/lib/workspace/click-tracking';
import { GOOD_FIRST_LABEL } from '@/lib/workspace/format';
import { clearHeldMark, useHeldMark } from '@/lib/workspace/issue/held-mark';
import { skipIssue } from '@/lib/workspace/issue/issue-actions';
import { issueWordOf } from '@/lib/workspace/issue/issue-class';
import { type IssueLive, isGone } from '@/lib/workspace/issue/issue-live';
import {
  type IssueRowIssue,
  type IssueRowSide,
  labelOf,
  sizeTextOf,
  skipOutcomeOf,
  startControlOf,
} from '@/lib/workspace/issue/issue-row';
import {
  type ConnectedAgents,
  FULL_SKIP_REASONS,
  ROW_START_LABELS,
  type RowStartKind,
  rowPressOutcomeOf,
  rowStartsOf,
  SKIPPED_ROW_LINE,
} from '@/lib/workspace/issue/issue-row-menu';
import { clockOf, issuePageHrefOf } from '@/lib/workspace/issue/masked-issue';
import { skipIssueOut, viewIssue } from '@/lib/workspace/issue/masked-issue.actions';
import { startPath } from '@/lib/workspace/paths';
import type { IssueStartFacts, IssueStartRefusalCopy } from '@/lib/workspace/start/start-refusals';
import type { IssueOutReason } from '@/types/generated/graphql';

const link = 'font-semibold text-link hover:underline';

/**
 * Why the row's hosted Start did not start: one sentence (or the limit's notice) and its one next step. It takes the
 * focus when it comes (`ref`, not in the tab order), so a keyboard or screen-reader user hears it where they were.
 */
function RowRefusal({
  refusal,
  sending,
  onRetry,
  ref,
}: {
  refusal: IssueStartRefusalCopy;
  sending: boolean;
  onRetry: () => void;
  ref: RefObject<HTMLDivElement | null>;
}) {
  const { action } = refusal;
  return (
    <div ref={ref} tabIndex={-1} data-start-refusal={refusal.code} className="text-sm text-foreground outline-none">
      {refusal.limit ? (
        <LimitNotice {...refusal.limit} />
      ) : (
        <p>
          {refusal.text}
          {action ? ' ' : null}
          {action && 'retry' in action ? (
            <Button
              type="button"
              variant="link"
              aria-disabled={sending || undefined}
              onClick={sending ? undefined : onRetry}
              className="h-auto p-0 font-semibold text-link aria-disabled:opacity-60"
            >
              {sending ? 'Trying again…' : action.label}
            </Button>
          ) : action?.external ? (
            <a href={action.href} className={link}>
              {action.label} →
            </a>
          ) : action ? (
            <Link href={action.href} prefetch={false} className={link}>
              {action.label} →
            </Link>
          ) : null}
        </p>
      )}
    </div>
  );
}

/** "Held until 12:14", beside the menu of the issue the person holds. */
export function HeldPill({ until, timeZone }: { until: string; timeZone?: string }) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-0.5 text-xs font-medium whitespace-nowrap text-brand-soft-foreground"
      data-held-mark=""
    >
      <Clock aria-hidden="true" className="size-3.5 shrink-0" />
      Held until {clockOf(until, timeZone)}
    </span>
  );
}

export type IssueRowProps = {
  issue: IssueRowIssue;
  side: IssueRowSide;
  /** The agents connected now (the gate's). */
  agents: ConnectedAgents;
  /** A row without the menu: its Start is the view's primary button. */
  primary?: boolean;
  /** No Start (the open pull request limit reached): the menu keeps Skip. */
  control?: boolean;
  /**
   * At the limit, with an own agent that can go on: its Start alone, on the issue's page, which gives the prompt. The
   * Start page would refuse it. A row with no such page has no Start.
   */
  atLimit?: boolean;
  /**
   * The "⋯" (Contribute rows), the row's one control. False leaves it out, and the row keeps its own Start button (the
   * flow's first issue, a Learn row).
   */
  menu?: boolean;
  /** Where the issue stands now, and what the row tells its list; none: nothing is followed (a visitor's list). */
  live?: IssueLive;
  /** A Learn row's Start a lesson, where the page that places the list sends it. */
  startHref?: Route;
  /** For a refused hosted Start's words: the run's cap, which way the key waits. */
  facts?: IssueStartFacts;
  /** A refused Start the row shows from the start (the catalogue's states). */
  initialRefusal?: IssueStartRefusalCopy | null;
  /**
   * Its hosted Start was refused: the page re-reads what the refusal changes (`LIMIT_REACHED`: the limit's state;
   * `REPO_UNAVAILABLE`: the list).
   */
  onRefused?: (refusal: IssueStartRefusalCopy) => void;
  /** The mark on Start, where the page counts its Starts. */
  startSource?: ContributeSource;
  /** A masked issue's row (`issue.masked`): its state and what its buttons do. */
  maskedRow?: Omit<MaskedIssueRowProps, 'issue'>;
  /** The hold's end in place of the browser's mark, and the zone it is written in (the catalogue's states). */
  heldUntil?: string | null;
  timeZone?: string;
};

/**
 * One issue in a list: its masked form when the list sends `masked` (no project, number or link until "See the full
 * issue"), else the named row with today's fields.
 */
export function IssueRow({ maskedRow, ...props }: IssueRowProps) {
  const { masked } = props.issue;
  if (masked) return <MaskedIssueRow issue={masked} {...maskedRow} />;
  return <NamedIssueRow {...props} />;
}

/**
 * One issue picked for the person: the repo and its Issue chip (GitHub), language, size, and the class and the score
 * where the API gives them; the title; why it was picked; one label; on Contribute rows the first-timers note and the rules a repo sets, closed. A Contribute row's
 * title opens the issue's page (its Start page for an issue with no page), and its one control is the "⋯": the
 * Starts, Fix it and teach me, and Skip with its reasons; the issue the person holds shows "Held until 12:14" beside it.
 * A Start presses "See the full issue" first, then starts. Without the menu (the flow's first
 * issue, a Learn row) the row keeps its plain title and its Start button. A Start that is refused says why under the title; one that the
 * issue is gone for folds the row away.
 */
function NamedIssueRow({
  issue,
  side,
  agents,
  primary = false,
  control = true,
  atLimit = false,
  menu = true,
  live,
  startHref,
  facts,
  initialRefusal = null,
  onRefused,
  startSource,
  heldUntil: givenHeld,
  timeZone,
}: Omit<IssueRowProps, 'maskedRow'>) {
  const router = useRouter();
  const ref = { repo: issue.repo, issue: issue.number };
  const maskId = issue.maskId ?? null;
  // The run opened: the hold's mark goes with it, so the lists no longer say the issue is held.
  const hosted = useHostedStart(issue.issueId, ref, {
    facts,
    initialRefusal,
    onRefused,
    onOpened: () => {
      if (maskId) clearHeldMark(maskId);
    },
  });
  const mark = useHeldMark();
  const heldUntil = givenHeld ?? (maskId && mark?.id === maskId ? mark.until : null);
  const leave = useInFlowExit() ? { 'data-flow-leave': '' } : {};
  const [skipped, setSkipped] = useState(false);
  const [skipError, setSkipError] = useState<string | null>(null);
  const [takenHere, setTakenHere] = useState(false);
  const [goneHere, setGoneHere] = useState(false);
  const [pressing, setPressing] = useState(false);
  const [pressLine, setPressLine] = useState<string | null>(null);
  const row = useRef<HTMLElement>(null);
  const line = useRef<HTMLParagraphElement>(null);
  const said = useRef<HTMLDivElement>(null);
  const done = useRef<HTMLParagraphElement>(null);
  const refusal = hosted.refusal;
  const folded = refusal?.row === 'folds';
  const status = live?.status && live.status !== 'AVAILABLE' ? live.status : takenHere ? 'TAKEN' : 'AVAILABLE';
  const gone = isGone(status) || folded || goneHere;
  // A folded row's status line is its refusal, which says why.
  useFocusOnGone(gone, row, folded || goneHere ? said : line);
  useEffect(() => {
    if (skipped) done.current?.focus();
  }, [skipped]);
  // A skip that did not go through brings the row back: the focus goes back to its "⋯", where the person was.
  useEffect(() => {
    if (skipError) row.current?.querySelector<HTMLElement>('[data-row-menu]')?.focus();
  }, [skipError]);
  // A refusal (or a press's line) that comes while the focus is in the row, or was let go: it moves there.
  const shownRefusal = useRef<unknown>(initialRefusal);
  const told = refusal ?? pressLine;
  useEffect(() => {
    if (!told || told === shownRefusal.current) return;
    shownRefusal.current = told;
    const focus = document.activeElement;
    if (!focus || focus === document.body || row.current?.contains(focus)) said.current?.focus();
  }, [told]);
  // A Start refused because the issue is gone: the list lets the row go, once, without calling it taken.
  const fold = useRef(live?.onFold);
  fold.current = live?.onFold;
  const foldedOnce = useRef(false);
  useEffect(() => {
    if (!(folded || goneHere) || foldedOnce.current) return;
    foldedOnce.current = true;
    fold.current?.();
  }, [folded, goneHere]);

  const where = `${issue.repo} #${issue.number}`;
  if (skipped) {
    return (
      <p
        ref={done}
        role="status"
        tabIndex={-1}
        className="m-0 px-4 py-3.5 text-sm text-muted-foreground outline-none sm:px-5"
        data-skipped=""
      >
        {SKIPPED_ROW_LINE}
      </p>
    );
  }

  const contribute = side === 'contribute';
  const page = maskId ? issuePageHrefOf(maskId, 'contribute') : startPath(ref);

  /** The press before a start: true once the person has seen the issue in full. */
  const pressFirst = async (): Promise<boolean> => {
    if (!maskId || heldUntil) return true;
    setPressing(true);
    setPressLine(null);
    const outcome = rowPressOutcomeOf(await viewIssue(maskId).catch(() => null));
    setPressing(false);
    if (outcome.kind === 'seen') return true;
    if (outcome.kind === 'taken') {
      setTakenHere(true);
      live?.onTaken?.();
      return false;
    }
    setPressLine(outcome.line);
    if (outcome.kind === 'gone') setGoneHere(true);
    return false;
  };

  const startWith = async (kind: RowStartKind) => {
    if (pressing || hosted.sending || hosted.blocked) return;
    if (!(await pressFirst())) return;
    if (kind === 'hosted') hosted.start();
    else router.push(page);
  };

  /** A skip. An issue with no page is skipped by its id, which takes no reason: its menu offers "Just skip it" alone. */
  const skip = (reason: IssueOutReason | null) => {
    setSkipped(true);
    setSkipError(null);
    void (maskId ? skipIssueOut(maskId, reason) : skipIssue(issue.issueId))
      .catch(() => null)
      .then((result) => {
        const outcome = skipOutcomeOf(result, !!maskId);
        if (outcome.kind === 'skipped') {
          if (maskId) clearHeldMark(maskId);
          live?.onSkipped?.();
          return;
        }
        setSkipped(false);
        if (outcome.kind === 'taken') {
          setTakenHere(true);
          live?.onTaken?.();
        } else setSkipError(outcome.message);
      });
  };

  const label = labelOf(issue.labels);
  const rest = issue.labels.filter((each) => each !== label);
  const why = issue.why?.trim();
  const size = sizeTextOf(issue.size);
  // The class alone: a named row does not say the issue's kind.
  const word = issueWordOf(issue.issueClass, null);
  const showControl = control && !(atLimit && !maskId) && !gone && refusal?.row !== 'no-control';
  const busy = pressing || hosted.sending || hosted.blocked;
  const sourceMark = startSource ? contributeSource(startSource) : {};
  const entries: RowMenuEntry[] = showControl
    ? [
        ...(atLimit ? (['own'] as const) : rowStartsOf(agents)).map((kind): RowMenuEntry => {
          const attrs = { 'data-start-control': `menu-${kind}`, ...sourceMark };
          // Nothing to press first: the page (or, with no mask id, the Start page) is a plain link.
          if (kind === 'page' || (kind === 'own' && !maskId)) {
            return { key: kind, label: ROW_START_LABELS[kind], href: page, attrs };
          }
          return {
            key: kind,
            label: ROW_START_LABELS[kind],
            disabled: busy,
            onSelect: () => void startWith(kind),
            attrs,
          };
        }),
        ...(atLimit
          ? []
          : [
              {
                key: 'teach',
                label: 'Fix it and teach me',
                href: startPath(ref, { lesson: true, from: 'contribute' }),
              },
            ]),
      ]
    : [];
  const title = issue.title?.trim() || `Issue #${issue.number}`;
  const working = pressing ? 'Opening the issue…' : hosted.sending ? 'Starting…' : null;

  return (
    <article
      ref={row}
      data-issue={issue.issueId}
      data-side={side}
      data-gone={gone || undefined}
      {...(live ? { 'data-live-focus': '', tabIndex: -1 } : {})}
      className={cn(
        'flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-start sm:px-5',
        live && 'outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset',
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className={cn('flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground', gone && GONE)}>
          <RefChips repo={issue.repo} issue={issue.number} />
          {issue.language ? <span>{issue.language}</span> : null}
          {size ? <span data-size={issue.size}>{size}</span> : null}
          {word || issue.score ? (
            <span className="inline-flex items-center gap-1" data-issue-word="">
              {word}
              {word && issue.score ? <ScoreDot /> : null}
              {issue.score ? <IssueScoreValue score={issue.score} named={!word} /> : null}
            </span>
          ) : null}
        </div>
        {contribute && menu ? (
          <Link
            href={page}
            prefetch={false}
            className={cn('font-semibold text-pretty text-foreground hover:underline', gone && GONE)}
            data-issue-title=""
            {...leave}
          >
            {title}
          </Link>
        ) : (
          <span className={cn('font-semibold text-pretty text-foreground', gone && GONE)}>{title}</span>
        )}
        {why || label ? (
          <div
            className={cn('flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground', gone && GONE)}
          >
            {why ? (
              <span data-why="" className="min-w-0">
                <span className="sr-only">Why it was picked: </span>
                {why}
              </span>
            ) : null}
            {label ? (
              <span className="flex items-center gap-1" data-labels={issue.labels.length}>
                <Pill tone={GOOD_FIRST_LABEL.test(label) ? 'green' : 'neutral'}>{label}</Pill>
                {rest.length ? (
                  <span className="text-xs" title={rest.join(', ')}>
                    <span aria-hidden="true">+{rest.length}</span>
                    <span className="sr-only">, also labelled {rest.join(', ')}</span>
                  </span>
                ) : null}
              </span>
            ) : null}
          </div>
        ) : null}
        {contribute && issue.forNewcomers ? (
          <p data-first-timers="" className={cn('text-sm text-muted-foreground', gone && GONE)}>
            For first-time contributors: the maintainers keep it for people new to the project.
          </p>
        ) : null}
        {contribute ? <IssueRepoRules rules={issue.repoRules} className={cn(gone && GONE)} /> : null}
        {working ? (
          <p role="status" className="m-0 text-sm text-muted-foreground" data-row-working="">
            {working}
          </p>
        ) : null}
        {refusal ? (
          <RowRefusal ref={said} refusal={refusal} sending={hosted.sending} onRetry={hosted.start} />
        ) : pressLine ? (
          <div ref={said} tabIndex={-1} className="text-sm text-foreground outline-none" data-press-line="">
            {pressLine}
          </div>
        ) : null}
        {skipError ? (
          <p role="alert" className="m-0 text-sm text-destructive" data-skip-error="">
            {skipError}
          </p>
        ) : null}
        {(live || takenHere) && !folded && !goneHere ? (
          <IssueLiveStatus ref={line} status={status} attemptId={live?.attemptId ?? null} />
        ) : null}
      </div>
      {contribute && menu ? (
        <div className="flex flex-none items-center gap-2 self-end sm:self-start">
          {heldUntil && !gone ? <HeldPill until={heldUntil} timeZone={timeZone} /> : null}
          <IssueRowMenu
            label={where}
            entries={entries}
            reasons={maskId ? FULL_SKIP_REASONS : []}
            onSkip={skip}
            disabled={gone}
          />
        </div>
      ) : showControl ? (
        <div className="flex flex-none items-center gap-1 max-sm:[&>*:first-child]:flex-1">
          <StartControl
            control={
              atLimit ? { kind: 'link', label: 'Start', href: page } : startControlOf(side, ref, agents, startHref)
            }
            primary={primary}
            sending={hosted.sending}
            disabled={hosted.blocked}
            onHosted={hosted.start}
            label={where}
            source={startSource}
          />
        </div>
      ) : null}
    </article>
  );
}
