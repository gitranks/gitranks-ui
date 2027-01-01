'use client';

import { useRouter } from 'next/navigation';
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { IssueRowMenu, type RowMenuEntry } from './issue-row-menu';
import type { IssueScoreShown } from './issue-score';
import { useInFlowExit } from '@/components/workspace/getting-in/flow-bookmark';
import type { MaskedIssueLesson } from '@/components/workspace/masked-issue/facts';
import { MaskedIssueRow, type MaskedRowState } from '@/components/workspace/masked-issue/masked-issue-row';
import { MaskedListFoot } from '@/components/workspace/masked-issue/why-hidden';
import { cn } from '@/lib/utils';
import type {
  FullIssueFieldsFragment,
  IssueLooksTodayFieldsFragment,
  MaskedIssueFieldsFragment,
} from '@/lib/workspace/graphql/issue-page.generated';
import { clearHeldMark, type HeldMark, useHeldMark } from '@/lib/workspace/issue/held-mark';
import { skipOutcomeOf } from '@/lib/workspace/issue/issue-row';
import { HIDDEN_SKIP_REASONS, SKIPPED_ROW_LINE, seeNoteOf } from '@/lib/workspace/issue/issue-row-menu';
import {
  BAN_TEXT,
  type IssueLookFrom,
  type IssuePageFrom,
  issuePageHrefOf,
  type MaskedListReads,
  NO_MASKED_READS,
  STARTED_NOTE,
  TAKEN_NOTE,
} from '@/lib/workspace/issue/masked-issue';
import {
  lookAtIssue,
  signInToSeeIssue,
  skipIssueOut,
  skipMaskedIssue,
  viewIssue,
} from '@/lib/workspace/issue/masked-issue.actions';
import type { IssueOutReason } from '@/types/generated/graphql';

/** What a list's status line says when a press or a skip did not go through, or the issue left. */
export const MASKED_LIST_NOTICES = {
  look: 'The issue did not open. Try again in a minute.',
  skip: 'The issue was not skipped. Try again in a minute.',
  gone: 'That issue is no longer open, so it left your list.',
  limit: 'You have seen all the full issues you can see today. More at 00:00 UTC.',
} as const;

type MaskedListApi = {
  from: IssueLookFrom;
  pageFrom: IssuePageFrom;
  pageView: string | null;
  visitor: boolean;
  colors?: Readonly<Record<string, string>>;
  looks: IssueLooksTodayFieldsFragment | null;
  /** No full issue left today, or the access is closed: every row's button is dimmed. */
  limited: boolean;
  /** The access is closed: the rows say nothing of the day's limit. */
  closed: boolean;
  onLimit: (looks: IssueLooksTodayFieldsFragment | null) => void;
  onClosed: () => void;
  say: (text: string) => void;
  /** The mask ids on the screen now, for a skip to leave out of the next one. */
  shown: Set<string>;
  /** The issue the person holds open now, by the browser's mark; null when none. */
  held: HeldMark | null;
};

const MaskedListContext = createContext<MaskedListApi | null>(null);

export type MaskedListProps = {
  /** Where the list is: what a press counts under. */
  from: IssueLookFrom;
  /** The page of one issue it leads to, and back. */
  pageFrom: IssuePageFrom;
  /**
   * Learn's Issues page: the query of the view it shows, which the page of one issue keeps for its way back to the
   * same view. Left out, the way back opens Learn's Issues as it is.
   */
  pageView?: string | null;
  /** A visitor's list: no Skip; "See the full issue" is the GitHub sign-in. */
  visitor?: boolean;
  reads?: MaskedListReads;
  colors?: Readonly<Record<string, string>>;
  /** Under the rows: "Why do we hide issue details?", the day's full issues and the list's status line. */
  foot?: boolean;
  children: ReactNode;
  className?: string;
};

/** Around a list with masked rows: what each row's press and skip need, the day's full issues, and the foot under the rows. */
export function MaskedList({
  from,
  pageFrom,
  pageView = null,
  visitor = false,
  reads = NO_MASKED_READS,
  colors,
  foot = true,
  children,
  className,
}: MaskedListProps) {
  const looksRead = reads.looks;
  const limitedRead = !visitor && !!looksRead && looksRead.left <= 0;
  const [looks, setLooks] = useState(looksRead);
  const [limited, setLimited] = useState(limitedRead);
  const [closed, setClosed] = useState(false);
  const [status, setStatus] = useState('');
  const shown = useRef(new Set<string>()).current;
  const held = useHeldMark();
  // The day read again (a refresh, a way back to the page): its numbers from here on. A closed access stays closed.
  const readKey = `${visitor}:${JSON.stringify(looksRead)}`;
  const [readBefore, setReadBefore] = useState(readKey);
  if (readKey !== readBefore) {
    setReadBefore(readKey);
    setLooks(looksRead);
    setLimited(closed || limitedRead);
  }

  const api = useMemo<MaskedListApi>(
    () => ({
      from,
      pageFrom,
      pageView,
      visitor,
      colors,
      looks,
      limited,
      closed,
      onLimit: (next) => {
        setLimited(true);
        // The day's limit answered is itself the rule at work: its numbers are said from here on. Without them the
        // rows have no note to say, so the status line says it.
        if (next) setLooks(next);
        else if (!looks) setStatus(MASKED_LIST_NOTICES.limit);
      },
      onClosed: () => {
        setLimited(true);
        setClosed(true);
        setStatus(BAN_TEXT);
      },
      say: setStatus,
      shown,
      // From Contribute, seeing an issue holds nothing and gives nothing back.
      held: visitor || pageFrom === 'contribute' ? null : held,
    }),
    [from, pageFrom, pageView, visitor, colors, looks, limited, closed, shown, held],
  );

  return (
    <MaskedListContext.Provider value={api}>
      <div className={cn('flex flex-col gap-3', className)} data-masked-list={from}>
        {children}
        {foot ? (
          <MaskedListFoot from={from} looks={looks} visitor={visitor} numbers={reads.numbers} status={status} />
        ) : null}
      </div>
    </MaskedListContext.Provider>
  );
}

export type MaskedListRowProps = {
  issue: MaskedIssueFieldsFragment;
  /** The issue's score, on a list whose read gives one. */
  score?: IssueScoreShown | null;
  lesson?: MaskedIssueLesson | null;
  /** A row whose project the person named: the issue in full, shown over the row's facts. */
  full?: FullIssueFieldsFragment | null;
  /**
   * The row leaves the list: after "Show the next one", or when the issue is no longer open. The list drops its item;
   * without it the row removes itself.
   */
  onLeave?: () => void;
  /**
   * A skip answered the next issue: the list puts it in the row's place (Learn's lists, the profile). Without it, or
   * with no next issue, the row says it is skipped.
   */
  onReplace?: (next: MaskedIssueFieldsFragment) => void;
  /**
   * Contribute's row: the title opens the issue's page and the "⋯" is its one control (See the full issue, and Skip
   * with its reasons), a skip acting at once and saying so in the row's place.
   */
  menu?: boolean;
  /** With `menu`: a skip went through. */
  onSkipped?: () => void;
  /** With `menu`: skipped from the start, its line in the row's place (the catalogue's state). */
  initialSkipped?: boolean;
};

/**
 * One masked row in a `MaskedList`: "See the full issue" opens its page, or says why not in the row (someone else holds
 * it, the day's limit); a visitor's press is the GitHub sign-in, back to the issue's page. From Learn the press also
 * holds the issue: while the person holds another one open, the row says that seeing it gives that one back, and the
 * held issue's own row opens its page without a new press. Skip leaves the issue out for good.
 */
export function MaskedListRow({
  issue,
  score = null,
  lesson = null,
  full = null,
  onLeave,
  onReplace,
  menu = false,
  onSkipped,
  initialSkipped = false,
}: MaskedListRowProps) {
  const list = useContext(MaskedListContext);
  const router = useRouter();
  const inFlow = useInFlowExit();
  const [state, setState] = useState<Exclude<MaskedRowState, 'limit' | 'full'>>('masked');
  const [gone, setGone] = useState(false);
  // The menu's skip: said in the row's place at once, the row back with a line when it did not go through.
  const [skippedHere, setSkippedHere] = useState(initialSkipped);
  const [notice, setNotice] = useState<string | null>(null);
  const skippedLine = useRef<HTMLParagraphElement>(null);
  const refocus = useRef(false);
  useEffect(() => {
    if (skippedHere) skippedLine.current?.focus();
    else if (refocus.current) {
      refocus.current = false;
      document.querySelector<HTMLElement>(`[data-masked-row="${issue.id}"] [data-row-menu]`)?.focus();
    }
  }, [skippedHere, issue.id]);
  // A skip that did not go through brings the row back as it was: a new round of the same row.
  const [round, setRound] = useState(0);
  if (!list) throw new Error('MaskedListRow is used inside a MaskedList');
  const { from, pageFrom, pageView, visitor, shown, say, onLimit, onClosed, held } = list;
  const holdsThis = held?.id === issue.id;

  // A press that opened the issue's page leaves the row waiting. Pages are kept for Back (`cacheComponents`), state and
  // all: when the row is shown again its wait is over, before the browser paints it.
  useLayoutEffect(() => {
    setState((was) => (was === 'opening' ? 'masked' : was));
  }, []);

  useEffect(() => {
    shown.add(issue.id);
    return () => {
      shown.delete(issue.id);
    };
  }, [shown, issue.id]);

  const leave = useCallback(() => {
    if (onLeave) onLeave();
    else setGone(true);
  }, [onLeave]);

  const see = useCallback(async () => {
    if (visitor) {
      const form = new FormData();
      form.set('id', issue.id);
      form.set('from', pageFrom);
      if (pageView) form.set('view', pageView);
      await signInToSeeIssue(form);
      return;
    }
    // Held already: its page, with no new press.
    if (holdsThis) {
      router.push(issuePageHrefOf(issue.id, pageFrom, false, pageView));
      return;
    }
    setState('opening');
    const press = pageFrom === 'contribute' ? viewIssue(issue.id) : lookAtIssue(issue.id, from);
    const result = await press.catch(() => null);
    if (!result?.ok) {
      setState('masked');
      say(MASKED_LIST_NOTICES.look);
      return;
    }
    const { outcome, page } = result.data;
    if (outcome === 'OK') {
      router.push(issuePageHrefOf(issue.id, pageFrom, false, pageView));
      return;
    }
    setState('masked');
    if (outcome === 'TAKEN') setState('taken');
    else if (outcome === 'LIMIT') onLimit(page?.looks ?? null);
    else if (outcome === 'SUSPENDED') onClosed();
    else {
      say(MASKED_LIST_NOTICES.gone);
      leave();
    }
  }, [visitor, holdsThis, issue.id, pageFrom, pageView, from, router, say, onLimit, onClosed, leave]);

  const skip = useCallback(
    async (reason: IssueOutReason) => {
      const others = [...shown].filter((id) => id !== issue.id);
      const result = await skipMaskedIssue(issue.id, from, reason, others).catch(() => null);
      if (!result?.ok) {
        say(MASKED_LIST_NOTICES.skip);
        setRound((was) => was + 1);
        return;
      }
      if (onReplace && result.data) onReplace(result.data);
    },
    [shown, issue.id, from, say, onReplace],
  );

  const skipOut = useCallback(
    (reason: IssueOutReason | null) => {
      setSkippedHere(true);
      setNotice(null);
      void skipIssueOut(issue.id, reason)
        .catch(() => null)
        .then((result) => {
          const outcome = skipOutcomeOf(result, true);
          if (outcome.kind === 'skipped') {
            // The skip ends a hold on it: the lists no longer say it is held.
            clearHeldMark(issue.id);
            onSkipped?.();
            return;
          }
          // The row is back: the focus goes back to its "⋯", where the person was.
          refocus.current = true;
          setSkippedHere(false);
          if (outcome.kind === 'failed') setNotice(outcome.message);
        });
    },
    [issue.id, onSkipped],
  );

  if (gone) return null;
  if (skippedHere) {
    return (
      <p
        ref={skippedLine}
        tabIndex={-1}
        className="m-0 px-4 py-3.5 text-sm text-muted-foreground outline-none sm:px-5"
        data-skipped=""
      >
        {SKIPPED_ROW_LINE}
      </p>
    );
  }
  const rowState: MaskedRowState =
    state !== 'masked' ? state : list.limited ? 'limit' : held && !holdsThis ? 'holding' : 'masked';
  const flowMark = inFlow ? { 'data-flow-leave': '' } : undefined;
  const entries: RowMenuEntry[] =
    rowState === 'taken'
      ? [{ key: 'next', label: 'Show the next one', onSelect: leave }]
      : [
          {
            key: 'see',
            label: rowState === 'opening' ? 'Opening…' : 'See the full issue',
            note: holdsThis || list.closed ? null : seeNoteOf(list.looks),
            disabled: rowState === 'opening' || rowState === 'limit',
            onSelect: () => void see(),
            attrs: flowMark,
          },
        ];
  const controls =
    menu && !visitor ? (
      <IssueRowMenu label={`“${issue.title}”`} entries={entries} reasons={HIDDEN_SKIP_REASONS} onSkip={skipOut} />
    ) : undefined;
  return (
    <MaskedIssueRow
      // A skip that did not go through is a new round of the row: its own Skip question, its own focus.
      key={round}
      issue={issue}
      score={score}
      state={rowState}
      full={full}
      named={!!full}
      lesson={lesson}
      looks={list.closed ? null : list.looks}
      visitor={visitor}
      colors={list.colors}
      onSee={see}
      onSkip={visitor ? undefined : skip}
      onNext={leave}
      onStatus={say}
      takenNote={pageFrom === 'learn' ? TAKEN_NOTE : STARTED_NOTE}
      controls={controls}
      href={controls ? issuePageHrefOf(issue.id, pageFrom, false, pageView) : undefined}
      notice={notice}
    />
  );
}
