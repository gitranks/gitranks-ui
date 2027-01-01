'use client';

import { CircleSlash, Clock, Eye, User } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import { type ReactNode, useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { FairUseAppealForm, type FairUseAppealFormProps } from '@/components/workspace/fair-use/fair-use-appeal';
import {
  EnterKey,
  IssueHints,
  LessonLine,
  MaskedIssueFacts,
  type MaskedIssueLesson,
} from '@/components/workspace/masked-issue/facts';
import { GivenBack, type GivenBackProps, NotForMe } from '@/components/workspace/masked-issue/give-back';
import {
  endOf,
  KEPT_ENDS,
  KeptForLearners,
  type KeptWords,
  keptEndOf,
  PRIMARY,
} from '@/components/workspace/masked-issue/issue-page-ends';
import {
  IssueSetupForm,
  type IssueSetupFormProps,
  IssueStartForm,
  type IssueStartFormProps,
} from '@/components/workspace/masked-issue/issue-start-form';
import { ReadStep } from '@/components/workspace/masked-issue/issue-steps';
import { useEnterKey } from '@/components/workspace/masked-issue/use-enter-key';
import { MaskedListFoot } from '@/components/workspace/masked-issue/why-hidden';
import type {
  IssueNumbersFieldsFragment,
  IssuePageFieldsFragment,
  MaskedIssueFieldsFragment,
} from '@/lib/workspace/graphql/issue-page.generated';
import {
  type IssueKeptForLearners,
  keptLineOf,
  keptNowOf,
  keptOpensLineOf,
} from '@/lib/workspace/issue/issue-page-kept';
import type { IssueStarted } from '@/lib/workspace/issue/issue-page-learn';
import {
  beforePressLineOf,
  heldLineOf,
  heldMinutesLineOf,
  ISSUE_STRIPS,
  type IssueStrip,
  minutesLeftOf,
  viewLineOf,
} from '@/lib/workspace/issue/masked-issue';
import type { StartRefusalAction } from '@/lib/workspace/start/start-refusals';
import type { IssuePageState } from '@/types/generated/graphql';

/** How often the hold's minutes are counted again. */
const TICK_MS = 10_000;

/**
 * The page's clock, from `start`: it moves while an issue is held and its minutes are not over (`held && !over`), while
 * the started line says how long ago the work started (`started`), and while an issue is kept for learners until a time
 * still to come (`keptUntil`), so the press comes back once it passes. Otherwise it keeps no timer.
 */
function useHoldClock(start: Date, until: string | null, started = false, keptUntil: string | null = null): Date {
  const [now, setNow] = useState(start);
  const held = until !== null;
  const over = held && minutesLeftOf(until, now) === 0;
  const keptOn = keptUntil !== null && minutesLeftOf(keptUntil, now) > 0;
  const running = (held && !over) || started || keptOn;
  useEffect(() => {
    if (!running) return;
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), TICK_MS);
    return () => clearInterval(timer);
  }, [running]);
  return now;
}

export type IssuePageScreenProps = {
  page: IssuePageFieldsFragment;
  /** Where the person came from: Learn's words and form, or Contribute's. */
  from: 'learn' | 'contribute';
  /** "← Issues", to the list the issue is on. */
  back: { href: Route; label: string };
  /** The numbers of a night, for the window. */
  numbers: Pick<IssueNumbersFieldsFragment, 'read' | 'kept'> | null;
  /** A visitor: the press needs a sign-in. */
  visitor?: boolean;
  /** The clock of the first render; the hold's minutes count down from it. */
  now: Date;
  /**
   * The zone the hold's end is written in. Without it the end is written in the browser's zone once the page is in
   * the browser, so the server's render and the first one in the browser agree; until then the strip gives the
   * minutes alone.
   */
  timeZone?: string;
  /** The lesson the issue uses or teaches, when there is one. */
  lesson?: MaskedIssueLesson | null;
  /** Build's line for the lesson, drawn last while the issue can be started. */
  buildDoor?: ReactNode;
  /** From Learn, an issue kept for people who are learning: the start form has no choice of how. */
  learnOnly?: boolean;
  /** With the started state, from Learn: how the work started, said in one line. */
  started?: IssueStarted | null;
  /**
   * From Contribute, an issue kept for learners: no "See the full issue" and no start, one line instead (the press
   * would be refused). Shown only from Contribute.
   */
  kept?: IssueKeptForLearners | null;
  /** With `kept`, for a person who uses Learn: the same issue's page from Learn ("Open it in Learn"). */
  learnHref?: Route | null;
  /**
   * With `kept`: it was read again after a press Contribute refused as not available, so it stands in for that plain
   * end. A not available page read before any press is the person's own skip or give-back: it keeps its plain end.
   */
  keptOnRefusal?: boolean;
  colors?: Readonly<Record<string, string>>;
  /** The press is on its way: the button waits in its place. */
  pressing?: boolean;
  /** "See the full issue", and "See the full issue again". */
  onSee?: () => void;
  /**
   * In full: when the person opened the issue on GitHub from this page. Until then reading it is the page's main step
   * and "Start fixing it" waits as the second; after, the start is the main step. Null or left out: not yet.
   */
  readAt?: string | null;
  /** "Read the issue on GitHub". */
  onRead?: () => void;
  /** "Start fixing it": the agents and what its buttons do. */
  start: Omit<IssueStartFormProps, 'from' | 'issueUrl' | 'learnOnly'>;
  /**
   * The person has not gone through the onboarding the fix needs: in the start form's place, one button into it and
   * one line. Null or left out: the start form.
   */
  setup?: IssueSetupFormProps | null;
  /** "Skip this issue". */
  onSkip?: () => void;
  skipping?: boolean;
  /**
   * Skipped on this page just now, from the issue in full (`full`: the page stays in full, whatever state the skip
   * answered) or masked (`hidden`, its two reasons): the reasons and the note in the place of "Not for me".
   */
  skipped?: 'full' | 'hidden' | null;
  /**
   * The hold's minutes ran out while the page is open: the page asks the server what the issue is now and shows its
   * answer. Left out (the catalogue): the page says the 15 minutes are over.
   */
  onHoldOver?: () => void;
  /** After a skip or a give-back: what the reasons and the note do. */
  givenBack?: Omit<GivenBackProps, 'backHref' | 'reasons' | 'note' | 'skipped'>;
  /** Access to real issues is closed: the closing's words and the request to look again, in place of the page. */
  suspended?: FairUseAppealFormProps | null;
  /** A press that did not go through, said under the page's body ("Not opened. Try again."), with its next step. */
  notice?: IssuePageNotice | null;
};

/** A press that did not go through: one sentence, and the page it leads to when there is one. */
export type IssuePageNotice = { text: string; action?: StartRefusalAction | null };

const CARD = 'flex flex-col gap-3 rounded-xl border bg-card p-5';
const LINK = 'self-start text-sm font-semibold text-link hover:underline';

/**
 * The issue as the page shows it before the press: its facts, its rewritten title, its lesson and hints. Of its score,
 * the number alone; its lines are for the issue in full.
 */
function MaskedCard({
  masked,
  score,
  lesson,
  colors,
}: {
  masked: MaskedIssueFieldsFragment;
  score: IssuePageFieldsFragment['issueScore'];
  lesson: MaskedIssueLesson | null;
  colors?: Readonly<Record<string, string>>;
}) {
  return (
    <section className={CARD} data-issue-card="masked">
      {masked.project ? <span className="font-mono text-sm text-muted-foreground">{masked.project}</span> : null}
      <MaskedIssueFacts issue={masked} score={score} colors={colors} />
      <h1 tabIndex={-1} className="m-0 text-2xl font-bold tracking-tight text-balance outline-none">
        {masked.title}
      </h1>
      {lesson ? <LessonLine lesson={lesson} /> : null}
      <IssueHints hints={masked.hints} />
    </section>
  );
}

/** The words said once when the hold's minutes run out while the page is open. */
export const HOLD_OVER_SAID = 'The hold is over. Someone else may take it before you start.';

/** Presses the page's main link or button, for Enter. */
const pressPrimary = () => document.querySelector<HTMLElement>('[data-primary-action]')?.click();
/** Opens the issue on GitHub, for Enter while reading it is the main step. */
const pressRead = () => document.querySelector<HTMLElement>('[data-read-issue]')?.click();

/** The states that show the issue in full when the page carries it: only the strip at the top changes between them. */
const IN_FULL: ReadonlySet<IssuePageState> = new Set(['FULL', 'SEEN', 'TAKEN', 'LEFT_POOL', 'NOT_AVAILABLE']);

/** The strip over an issue in full, by its state (held has its own, with the clock). */
const STRIP_OF: Partial<Record<IssuePageState, IssueStrip>> = {
  SEEN: 'seen',
  TAKEN: 'taken',
  LEFT_POOL: 'gone',
  NOT_AVAILABLE: 'out',
};
const STRIP_ICONS: Record<IssueStrip, typeof Clock> = {
  seen: Clock,
  free: Eye,
  taken: User,
  gone: CircleSlash,
  out: CircleSlash,
  skipped: CircleSlash,
};
const STRIP =
  'flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-lg border bg-muted/50 px-4 py-2.5 text-sm';

/** The strip over an issue in full that the person does not hold: one line, and what it means. */
function Strip({ strip }: { strip: IssueStrip }) {
  const Icon = STRIP_ICONS[strip];
  const words = ISSUE_STRIPS[strip];
  return (
    <div className={STRIP} data-held="" data-strip={strip}>
      <span className="inline-flex items-center gap-2 font-medium">
        <Icon aria-hidden="true" className="size-4 shrink-0" />
        {words.title}
      </span>
      <span className="text-muted-foreground">{words.text}</span>
    </div>
  );
}

/**
 * The page of one issue, at an address that names no project, in each of its states. Before the press: the masked
 * card, "See the full issue" with Enter and "Skip this issue" beside it, what the press does, then the link to the
 * window and the day's count. Shown in full (held, seen before, taken by someone else, gone, not on the list): the same
 * page, with only the strip at the top changing in place: the hold's end and its minutes, "Not held now", and so on.
 * Then two steps: 1 the issue in full with "Read the issue on GitHub", 2 "Start fixing it" (held or free); the main one
 * is the first until the issue is opened, then the second. From Contribute seeing an issue holds it for nobody: the
 * strip says it is free to start. Under them "Not for me" with "Skip this issue", which turns
 * to the reasons and the note in place. Once the hold's minutes run out, the page shows what the server says the issue
 * is now (the strip says "Not held now" for an issue seen before). The
 * other ends are one sentence and one way on. A closed access shows its words and the request to look again. From
 * Contribute, an issue kept for learners offers no press and no start: one line says so in their place (and in place of
 * the ends that would offer the press again), with "Open it in Learn" for a person who uses Learn.
 */
export function IssuePageScreen(props: IssuePageScreenProps) {
  const { page, from, back, numbers, visitor = false, timeZone, lesson = null, colors, pressing = false } = props;
  const until = page.state === 'FULL' ? (page.until ?? null) : null;
  // From Contribute, an issue kept for learners until a time to come: the clock moves so the press comes back then.
  const keptUntil = from === 'contribute' ? (props.kept?.until ?? null) : null;
  const now = useHoldClock(props.now, until, page.state === 'STARTED' && Boolean(props.started), keptUntil);
  const over = until !== null && minutesLeftOf(until, now) === 0;
  // A hold that ran out while the page is open: the page shows what the server says the issue is now (no state is
  // made up here); with no one to ask, the 15 minutes are over.
  const state: IssuePageState = over && !props.onHoldOver ? 'EXPIRED' : page.state;
  const skipped = props.skipped ?? null;
  const masked = page.masked;
  const full = IN_FULL.has(state) || skipped === 'full' ? (page.full ?? null) : null;
  const holdOver = useRef(props.onHoldOver);
  holdOver.current = props.onHoldOver;
  useEffect(() => {
    if (over) holdOver.current?.();
  }, [over]);

  // The browser's zone is known only in the browser: the end's time is written after the page is there.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // From Contribute, an issue kept for learners: the line in place of the press. When it opens to Contribute is written
  // in the browser's zone, so only once the page is there (or in the zone given).
  const kept = from === 'contribute' ? keptNowOf(props.kept ?? null, now) : null;
  const keptWords: KeptWords | null = kept
    ? {
        line: keptLineOf(kept),
        opens: kept.until && (timeZone || mounted) ? keptOpensLineOf(kept.until, now, timeZone) : null,
      }
    : null;
  const learnHref = props.learnHref ?? null;

  // Free to start (held, or seen and not held): the start form. In full, Enter opens the issue until it is read; after
  // that it is the start form's own.
  const startable = full !== null && !skipped && (state === 'FULL' || state === 'SEEN');
  const unread = startable && !props.readAt;
  const enter =
    props.suspended || pressing || (startable && !unread)
      ? null
      : unread
        ? pressRead
        : state === 'MASKED' && !keptWords && !skipped
          ? (props.onSee ?? null)
          : pressPrimary;
  useEnterKey(enter);

  // Each new state takes the focus to its heading, so a keyboard or a screen reader starts at the top of what changed.
  // The strip changing over an issue in full moves nothing; a skip moves it to the reasons. The first render keeps the
  // focus where the browser puts it.
  const root = useRef<HTMLDivElement>(null);
  const shownState = props.suspended ? 'SUSPENDED' : skipped ? 'SKIPPED' : full ? 'IN_FULL' : state;
  const focused = useRef(shownState);
  useEffect(() => {
    if (focused.current === shownState) return;
    focused.current = shownState;
    root.current?.querySelector<HTMLElement>('[data-focus-first], h1, [data-ban] [tabindex="-1"]')?.focus();
  }, [shownState]);

  // The minutes running out is said once, politely; the countdown itself says nothing.
  const [said, setSaid] = useState('');
  useEffect(() => {
    if (over) setSaid(HOLD_OVER_SAID);
  }, [over]);

  const outReasons = (kind: 'full' | 'hidden') => (
    <GivenBack backHref={back.href} reasons={page.reasons} note={page.note} skipped={kind} {...props.givenBack} />
  );

  let body: ReactNode;
  if (props.suspended) {
    body = <FairUseAppealForm {...props.suspended} />;
  } else if ((state === 'MASKED' || (skipped && !full)) && masked) {
    body = (
      <>
        <MaskedCard masked={masked} score={page.issueScore} lesson={lesson} colors={colors} />
        {skipped ? (
          outReasons(skipped)
        ) : keptWords ? (
          <KeptForLearners words={keptWords} learnHref={learnHref} />
        ) : (
          <div className="flex flex-col items-start gap-2.5">
            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                className={`${PRIMARY} aria-disabled:opacity-60`}
                onClick={pressing ? undefined : props.onSee}
                aria-disabled={pressing || undefined}
                data-see-full=""
              >
                {pressing ? 'Opening…' : 'See the full issue'}
                {pressing ? null : <EnterKey />}
              </Button>
              {visitor ? null : (
                <Button
                  type="button"
                  variant="outline"
                  className="h-10 px-4 aria-disabled:opacity-60 max-sm:min-h-11"
                  onClick={props.skipping || pressing ? undefined : props.onSkip}
                  aria-disabled={props.skipping || pressing || undefined}
                  data-skip=""
                >
                  {props.skipping ? 'Skipping…' : 'Skip this issue'}
                </Button>
              )}
            </div>
            <span className="text-sm text-muted-foreground" data-press-line="">
              {from === 'contribute'
                ? viewLineOf(page.looks ?? null)
                : beforePressLineOf(page.holding ?? null, page.looks ?? null)}
            </span>
          </div>
        )}
        <MaskedListFoot
          from={from}
          looks={page.looks ?? null}
          visitor={visitor}
          numbers={numbers}
          className="border-t pt-4"
        />
      </>
    );
  } else if (full) {
    const seen = state === 'SEEN' && from === 'contribute';
    const strip: IssueStrip | null = skipped ? 'skipped' : seen ? 'free' : (STRIP_OF[state] ?? null);
    body = (
      <>
        {strip ? (
          <Strip strip={strip} />
        ) : (
          <div className={STRIP} data-held="">
            <span className="inline-flex items-center gap-2 font-medium" role="timer" aria-live="off">
              <Clock aria-hidden="true" className="size-3.5" />
              {!page.until
                ? 'Held for you'
                : timeZone || mounted
                  ? heldLineOf(page.until, now, timeZone)
                  : heldMinutesLineOf(page.until, now)}
            </span>
            <span className="text-muted-foreground">Nobody else sees this issue while you hold it.</span>
          </div>
        )}
        <ReadStep
          masked={masked ?? null}
          full={full}
          score={page.issueScore}
          lesson={lesson}
          colors={colors}
          readAt={startable ? (props.readAt ?? null) : null}
          timeZone={timeZone}
          onRead={props.onRead}
          quiet={!startable}
          readLine={state === 'LEFT_POOL' ? 'Opens in a new tab.' : undefined}
        />
        {!startable ? null : keptWords ? (
          <KeptForLearners words={keptWords} learnHref={learnHref} />
        ) : props.setup ? (
          <IssueSetupForm {...props.setup} later={unread} />
        ) : (
          <IssueStartForm
            from={from}
            issueUrl={full.url}
            learnOnly={props.learnOnly}
            timeZone={timeZone}
            later={unread}
            {...props.start}
          />
        )}
        {skipped ? (
          outReasons(skipped)
        ) : state === 'FULL' || state === 'SEEN' || state === 'TAKEN' ? (
          <NotForMe onSkip={props.onSkip} sending={props.skipping} held={state === 'FULL'} />
        ) : null}
        {/* Build's door, the last thing on the page: only for a signed-in person, once their browser read it. */}
        {startable ? props.buildDoor : null}
      </>
    );
  } else if (state === 'GIVEN_BACK') {
    body = <GivenBack backHref={back.href} reasons={page.reasons} note={page.note} {...props.givenBack} />;
  } else if (state === 'MASKED' || state === 'FULL' || state === 'SEEN') {
    // A page with nothing to show of its issue: it is no longer open to the viewer.
    body =
      keptWords && props.keptOnRefusal ? keptEndOf('NOT_AVAILABLE', keptWords, props) : endOf('NOT_AVAILABLE', props);
  } else if (keptWords && KEPT_ENDS.has(state) && (state !== 'NOT_AVAILABLE' || props.keptOnRefusal)) {
    body = keptEndOf(state, keptWords, props);
  } else {
    body = endOf(state, { ...props, now });
  }

  return (
    <div ref={root} className="flex flex-col gap-5" data-issue-page={state}>
      <Link href={back.href} prefetch={false} className={LINK}>
        ← {back.label}
      </Link>
      {body}
      {props.notice ? (
        <p role="alert" className="m-0 text-sm text-destructive" data-page-notice="">
          {props.notice.text}
          {props.notice.action ? (
            <>
              {' '}
              {props.notice.action.external ? (
                <a href={props.notice.action.href} className={LINK}>
                  {props.notice.action.label}
                </a>
              ) : (
                <Link href={props.notice.action.href} prefetch={false} className={LINK}>
                  {props.notice.action.label}
                </Link>
              )}
            </>
          ) : null}
        </p>
      ) : null}
      <p className="sr-only" aria-live="polite" data-page-said="">
        {said}
      </p>
    </div>
  );
}
