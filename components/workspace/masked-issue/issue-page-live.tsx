'use client';

import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';

import { AgentConnect } from '@/components/workspace/agent/agent-connect';
import { type IssuePageNotice, IssuePageScreen } from '@/components/workspace/masked-issue/issue-page-screen';
import { useIssuePage } from '@/components/workspace/masked-issue/use-issue-page';
import type { ContributeActionResult } from '@/lib/workspace/errors';
import { sendFairUseAppeal } from '@/lib/workspace/fair-use/send-appeal';
import type {
  IssueLookedFieldsFragment,
  IssueNumbersFieldsFragment,
  IssuePageFieldsFragment,
} from '@/lib/workspace/graphql/issue-page.generated';
import { isLookExtended, markExtendedLook } from '@/lib/workspace/issue/extended-look';
import { clearHeldMark, readHeldMark, writeHeldMark } from '@/lib/workspace/issue/held-mark';
import { type IssueKeptForLearners, keptNowOf } from '@/lib/workspace/issue/issue-page-kept';
import { readIssueKept } from '@/lib/workspace/issue/issue-page-kept.actions';
import { type IssuePageLearn, issueLessonLineOf } from '@/lib/workspace/issue/issue-page-learn';
import { ISSUE_SETUP_LINES, type IssueSetup, issueSetupHrefOf } from '@/lib/workspace/issue/issue-page-signs';
import { SKIP_STARTING_LINE } from '@/lib/workspace/issue/issue-row-menu';
import { type IssuePageFrom, issuePageHrefOf } from '@/lib/workspace/issue/masked-issue';
import {
  extendIssueLook,
  lookAtIssue,
  lookOnReturn,
  saveIssueOutNote,
  setIssueOutReason,
  skipIssueOut,
  startHeldIssue,
  viewIssue,
} from '@/lib/workspace/issue/masked-issue.actions';
import type { IssueStartReads } from '@/lib/workspace/issue/masked-issue.data';
import { forgetIssueRead, issueReadAt, markIssueRead } from '@/lib/workspace/issue/read-mark';
import { MCP_CLIENT_NAMES, type McpClient } from '@/lib/workspace/mcp/clients';
import { useChanges, useFastChanges } from '@/lib/workspace/shell/use-changes';
import { limitWordsOf } from '@/lib/workspace/start/limit-words';
import { issueStartRefusalOf } from '@/lib/workspace/start/start-refusals';
import type { IssueLookOutcome, IssuePageState } from '@/types/generated/graphql';

/** The page a refused press turns to, when the API answers the outcome without a page. */
const OUTCOME_STATES: Partial<Record<IssueLookOutcome, IssuePageState>> = {
  TAKEN: 'TAKEN',
  LIMIT: 'LIMIT',
  NOT_AVAILABLE: 'NOT_AVAILABLE',
  LEFT_POOL: 'LEFT_POOL',
};

/** The words of a press that did not go through: the page stays as it was. */
export const ISSUE_PAGE_NOTICES = {
  look: 'The issue did not open. Try again in a minute.',
  skip: 'The issue was not skipped. Try again in a minute.',
  hosted: 'The hosted agent did not start. Try again in a minute.',
} as const;

/** The longest wait a browser timer takes: a time further off is checked again then. */
const MAX_TIMEOUT_MS = 2_147_483_647;

/** A hosted start's refusal that ends the page, as a look's would. */
const START_REFUSAL_STATES: Partial<Record<string, IssuePageState>> = { TAKEN: 'TAKEN', CLOSED: 'LEFT_POOL' };

export type IssuePageLiveProps = {
  /** The issue's mask id. */
  id: string;
  /** The page as the server read it. */
  page: IssuePageFieldsFragment;
  from: IssuePageFrom;
  back: { href: Route; label: string };
  /** From Learn: the query of the Issues view the person came from, kept in the address for the way back. */
  view?: string | null;
  numbers: IssueNumbersFieldsFragment | null;
  /** When the server rendered the page: the hold's clock starts there. */
  openedAt: string;
  /** The hosted agent is set up (a Claude key stored). */
  hosted: boolean;
  /** The start form's reads: the own agent, its connect steps, the pull requests that wait. */
  start: IssueStartReads;
  /** From Contribute: the person also uses Learn (a saved setup of Learn, or a Learn attempt of theirs). */
  alsoLearn: boolean;
  /**
   * From Contribute, the line that adds the walkthrough to the fix: by the Learn sign (`issueStartSignsOf`). Left out,
   * `alsoLearn`.
   */
  walkthrough?: boolean;
  /** From Learn, "Just fix it" is offered: the person has the Contribute sign. Left out, it is. */
  justFix?: boolean;
  /**
   * The onboarding the fix needs first (`issueSetupOf`): "Start fixing it" holds the issue longer and leads into it,
   * with the way back here. Null or left out: the start form.
   */
  setup?: IssueSetup | null;
  /** Back from the sign-in with a press made before it (`?look=1`): the press is made now, once. */
  returning: boolean;
  /**
   * From Learn: Learn's parts, read on their own (the lesson and why, kept for learners, how the work started). Null or
   * left out, the page draws none of them.
   */
  learn?: IssuePageLearn | null;
  /** Build's line for the lesson, which the route fills: the workspace imports nothing of Build. */
  buildDoor?: ReactNode;
  /**
   * From Contribute: the issue is kept for learners from the person, read on its own. The page then offers no press and
   * no start, and says so (with the way to it in Learn for a person who uses Learn). Null or left out: today's page.
   */
  kept?: IssueKeptForLearners | null;
};

/**
 * The page of one issue, live: "See the full issue" holds it and shows it in full in place, "Skip this issue" turns
 * "Not for me" to the reasons and the note in place, each saved as it is pressed. A start on an issue seen before and
 * not held now (copying the prompt, "I added it", the hosted agent) presses first: the strip turns to the hold in
 * place, then the start goes on. Copying the prompt, or "I added it" in the connect
 * steps, holds the issue 30 minutes, once; the page then waits for the agent to start and moves on to the work's page,
 * as it does from the start when the page opens in full with the person's agent connected. A press that does not go
 * through leaves the page as it was and says so; a hosted start that is refused says why.
 *
 * That hold is Learn's. From Contribute "See the full issue" is a plain view: the issue is held for nobody until a
 * start takes it, so there is no clock, no hold to make longer and nothing to press before the prompt is copied.
 */
export function IssuePageLive(props: IssuePageLiveProps) {
  // The way back from the onboarding is a client navigation, which keeps the page's state from before it (the setup
  // button, the hold's old end): once the sign is there, the page starts over from what the server read.
  return <IssuePageLiveOnce key={props.setup ?? 'ready'} {...props} />;
}

function IssuePageLiveOnce(props: IssuePageLiveProps) {
  const { id, from, view = null } = props;
  const router = useRouter();
  const { page, current: shownPage, write: setPage, reread, keepFullIssue } = useIssuePage(id, props.page);
  /** From Contribute: a plain view, held for nobody. */
  const plain = from === 'contribute';
  /** Seen in full by a press on this page: a start needs no other. */
  const seenHere = useRef(false);
  const [pressing, setPressing] = useState(false);
  const [skipping, setSkipping] = useState(false);
  // Skipped on this page, from the issue in full or masked: the reasons and the note show in place of "Not for me".
  const [skipped, setSkipped] = useState<'full' | 'hidden' | null>(null);
  const [suspended, setSuspended] = useState(false);
  const [notice, setNotice] = useState<IssuePageNotice | null>(null);
  const [hostedSending, setHostedSending] = useState(false);
  const [connection, setConnection] = useState(props.start.connection);
  const [kept, setKept] = useState(props.kept ?? null);
  // The kept answer was read again after a press Contribute refused as not available: only then does it stand in for
  // that plain end (one read before any press is the person's own skip or give-back).
  const [keptOnRefusal, setKeptOnRefusal] = useState(false);
  const keptRef = useRef(kept);
  keptRef.current = kept;
  // The onboarding the fix needs first: from the page's read, or a hosted start the server refused for it.
  const [setup, setSetup] = useState<IssueSetup | null>(props.setup ?? null);
  const [setupPressing, setSetupPressing] = useState(false);
  // Shown again after a client navigation away and back (the browser's Back from an onboarding left unfinished, or the
  // way back while the sign cannot be read): the setup as the server last read it, and its button pressable again.
  const setupRead = useRef(props.setup ?? null);
  setupRead.current = props.setup ?? null;
  const shownBefore = useRef(false);
  useEffect(() => {
    if (shownBefore.current) {
      setSetup(setupRead.current);
      setSetupPressing(false);
    }
    shownBefore.current = true;
  }, []);
  // The look was held longer on the way into the onboarding: the form says when the hold ends, and a copy asks for no
  // second extension. Read in the browser, once the page is there.
  const [extended, setExtended] = useState(false);
  useEffect(() => setExtended(isLookExtended(id, Date.now())), [id]);
  // When the issue was opened on GitHub from this page: then the start is the page's main step. Read in the browser.
  const [readAt, setReadAt] = useState<string | null>(null);
  useEffect(() => setReadAt(issueReadAt(id, Date.now())), [id]);
  // A page opened in full with the person's agent connected (a reload) waits for the agent at once, unless the fix
  // needs an onboarding first.
  const [waiting, setWaiting] = useState(props.page.state === 'FULL' && !!props.start.connection && !props.setup);
  const routerRef = useRef(router);
  routerRef.current = router;

  // The browser's mark of the issue held open, for the lists: written when a look starts or is held longer (and for
  // another issue the page says is held), cleared once this one is given back, started, ended or seen past.
  useEffect(() => {
    if (page.state === 'FULL' && page.until) writeHeldMark({ id, until: page.until });
    else if (page.holding) writeHeldMark(page.holding);
    if (page.state !== 'FULL' && page.state !== 'MASKED') clearHeldMark(id);
  }, [id, page.state, page.until, page.holding]);

  /**
   * The page after a press: in full, one of the ends, or the closed access. A press Contribute refuses as not available
   * asks again, on its own, whether the issue is kept for learners (a read made before it was, or none), so the end
   * says so in place of its plain words.
   */
  const onLooked = useCallback(
    async (result: ContributeActionResult<IssueLookedFieldsFragment>) => {
      if (!result.ok) {
        setNotice({ text: ISSUE_PAGE_NOTICES.look });
        return;
      }
      const { outcome, page: answered } = result.data;
      if (outcome === 'SUSPENDED') {
        setSuspended(true);
        return;
      }
      if (outcome === 'NOT_AVAILABLE' && from === 'contribute') {
        // A read that worked sets the answer, "not kept" included; one that failed keeps what the page showed.
        const again = await readIssueKept(id).catch(() => null);
        const next = again ? again.kept : keptRef.current;
        if (again) setKept(again.kept);
        setKeptOnRefusal(next !== null);
      }
      if (answered) setPage(answered);
      else {
        const state = OUTCOME_STATES[outcome];
        if (state) setPage((current) => ({ ...current, state }));
      }
    },
    [id, from, setPage],
  );

  /** "See the full issue": a plain view from Contribute, a look that holds the issue from Learn. */
  const pressSee = useCallback(async () => {
    const result = await (plain ? viewIssue(id) : lookAtIssue(id, from)).catch(() => null);
    if (plain && result?.ok && result.data.outcome === 'OK') seenHere.current = true;
    await onLooked(result ?? { ok: false, error: 'FAILED' });
    return result;
  }, [id, from, plain, onLooked]);

  const see = useCallback(async () => {
    setPressing(true);
    setNotice(null);
    // A new look starts unread, though an earlier one of this issue was read.
    forgetIssueRead(id);
    setReadAt(null);
    await pressSee();
    setPressing(false);
  }, [id, pressSee]);

  /** The hold's minutes ran out on the open page: it shows what the issue is now, or the 15 minutes' end. */
  const holdOver = useCallback(async () => {
    setWaiting(false);
    if ((await reread()) === null) setPage((current) => ({ ...current, state: 'EXPIRED' }));
  }, [reread, setPage]);

  // Shown again by Back (a page kept for it, state and all): what it showed may be old, so it is read again. The first
  // showing is the server's own.
  const readBefore = useRef(false);
  useEffect(() => {
    if (!readBefore.current) {
      readBefore.current = true;
      return;
    }
    void reread();
  }, [reread]);

  /**
   * Before a start: true once the person holds the issue. Held, with time left and no other issue held since in this
   * browser: nothing to do. Held as the page last knew, but past its end or with another issue held since: the page is
   * read again and goes on only as the server says (held, or seen before). Seen before: the press, which holds it
   * again at no cost (from Contribute: a view, which holds nothing, unless this page made one already). A refused press
   * turns the page as any press does.
   */
  const ensureHeld = useCallback(async (): Promise<boolean> => {
    const current = shownPage();
    if (current.state === 'FULL') {
      const timeLeft = !current.until || Date.parse(current.until) > Date.now();
      const mark = readHeldMark(Date.now());
      if (timeLeft && !(mark && mark.id !== id)) return true;
      // An answer dropped for a newer read (the hold-over's, started just after) is read once more.
      let next = await reread();
      if (next === undefined) next = await reread();
      if (!next) {
        setNotice({ text: ISSUE_PAGE_NOTICES.look });
        return false;
      }
      if (next.state === 'FULL') return true;
      // Anything but seen before (the 15 minutes' end, given back for another): the page shows it, nothing starts.
      if (next.state !== 'SEEN') return false;
    } else if (current.state !== 'SEEN' || seenHere.current) return true;
    setNotice(null);
    const result = await pressSee();
    return result?.ok === true && result.data.outcome === 'OK';
  }, [id, pressSee, reread, shownPage]);

  // Back from the sign-in: the press made before it, once, and the address without it (a reload makes no second one).
  // The sign-in's mark is used up either way; the press is made only while the details are still hidden.
  const returned = useRef(false);
  useEffect(() => {
    if (!props.returning || returned.current) return;
    returned.current = true;
    routerRef.current.replace(issuePageHrefOf(id, from, false, view));
    // An issue kept for learners from Contribute: the sign-in's mark is used up, and no press is made (it would be
    // refused).
    const keptNow = from === 'contribute' && keptNowOf(keptRef.current, new Date()) !== null;
    const masked = props.page.state === 'MASKED' && !keptNow;
    if (masked) setPressing(true);
    void lookOnReturn(id, from, masked)
      .catch(() => null)
      .then(async (result) => {
        if (result) await onLooked(result);
        if (masked) setPressing(false);
      });
  }, [props.returning, props.page.state, id, from, view, onLooked]);

  // Waiting for the agent: the workspace's poll runs fast, and each change of the person's attempts asks again.
  // Kept for learners shows only from Contribute, where it cannot be taken (the way to it in Learn only to a person who
  // uses Learn). Nothing can start there: no wait while it is kept.
  const keptHere = from === 'contribute' ? kept : null;
  // A started issue shown here (read again on the way back from its run) waits for nothing: no bounce forward.
  const waitingNow = waiting && page.state !== 'STARTED' && keptHere === null && setup === null;
  useFastChanges(waitingNow);
  // From Contribute, a page opened again in full holds nothing and so waits for nothing fast; it still moves on when the
  // person's connected agent starts the issue.
  const listening = plain && page.state === 'SEEN' && !!connection && keptHere === null && setup === null;
  useChanges(['ATTEMPTS'], () => void reread(true), waitingNow || listening);

  // An issue kept until a time: once it passes, it is no longer kept, and the press (or the wait) comes back.
  useEffect(() => {
    const until = keptHere?.until;
    if (!until) return;
    const left = Date.parse(until) - Date.now();
    // Checked again at the time (a new answer object, so a time still to come is waited for once more).
    const timer = setTimeout(
      () =>
        setKept((current) => {
          const still = keptNowOf(current, new Date());
          return still ? { ...still } : null;
        }),
      Math.min(Math.max(left, 0), MAX_TIMEOUT_MS),
    );
    return () => clearTimeout(timer);
  }, [keptHere]);

  /**
   * The issue held 30 minutes, once (not again once held longer); then the page waits for the agent. Not held now: the
   * press first. From Contribute nothing is held, so the page only waits: the agent's own start takes the issue.
   */
  const holdLonger = useCallback(async () => {
    if (plain) {
      setWaiting(true);
      return;
    }
    if (!(await ensureHeld())) return;
    setWaiting(true);
    if (extended) return;
    const result = await extendIssueLook(id).catch(() => null);
    if (result?.ok) setPage(result.data);
  }, [id, plain, extended, ensureHeld, setPage]);

  /**
   * "Start fixing it" without the sign: the look's one extension, so the issue is usually still held on the way back,
   * then the onboarding. The extension's answer is awaited, so leaving the page does not cut it short. From Contribute
   * there is no hold to make longer: the onboarding at once.
   */
  const pressSetup = useCallback(async () => {
    if (!setup) return;
    setSetupPressing(true);
    if (plain) {
      routerRef.current.push(issueSetupHrefOf(setup, id, view));
      return;
    }
    if (!(await ensureHeld())) {
      setSetupPressing(false);
      return;
    }
    const result = await extendIssueLook(id).catch(() => null);
    if (result?.ok && result.data.until) markExtendedLook({ id, until: result.data.until });
    routerRef.current.push(issueSetupHrefOf(setup, id, view));
  }, [id, plain, setup, view, ensureHeld]);

  /** The agent has called: the start form names it, and the page waits for it to start. */
  const onConnected = useCallback((client: McpClient) => {
    setConnection({ client, lastCallAt: new Date().toISOString() });
    setWaiting(true);
  }, []);

  const startHosted = useCallback(async () => {
    setHostedSending(true);
    setNotice(null);
    if (!(await ensureHeld())) {
      setHostedSending(false);
      return;
    }
    const result = await startHeldIssue(id).catch(() => null);
    setHostedSending(false);
    if (!result?.ok) {
      setNotice({ text: ISSUE_PAGE_NOTICES.hosted });
      return;
    }
    const refused = issueStartRefusalOf(result.data);
    // The onboarding is not finished: the button into it and its line, in the form's place.
    if (refused?.code === 'SETUP_UNFINISHED') {
      setSetup(from);
      return;
    }
    if (refused) {
      const ended = START_REFUSAL_STATES[refused.code];
      if (ended) {
        setPage((current) => ({ ...current, state: ended }));
        return;
      }
      const action = refused.action && 'href' in refused.action ? refused.action : null;
      const limit = refused.limit ? limitWordsOf(refused.limit) : null;
      setNotice({ text: refused.text ?? (limit ? `${limit.lead} ${limit.rest}` : ISSUE_PAGE_NOTICES.hosted), action });
      return;
    }
    if (!result.data.started && !result.data.attempt) {
      setNotice({ text: ISSUE_PAGE_NOTICES.hosted });
      return;
    }
    setWaiting(true);
    await reread(true);
  }, [id, from, reread, ensureHeld, setPage]);

  /**
   * "Skip this issue". The page keeps what it showed: an answer without the issue in full (a give-back's, while the
   * server keeps today's states) keeps the issue shown before, and the reasons are those of an issue seen in full.
   */
  const skip = useCallback(async () => {
    setSkipping(true);
    setNotice(null);
    const before = shownPage();
    const kind = before.state !== 'MASKED' && before.full ? 'full' : 'hidden';
    const result = await skipIssueOut(id, null).catch(() => null);
    setSkipping(false);
    if (result?.ok) {
      setWaiting(false);
      const answered = result.data;
      setPage({
        ...answered,
        full: answered.full ?? (kind === 'full' ? before.full : null),
        masked: answered.masked ?? before.masked,
      });
      keepFullIssue(kind === 'full');
      setSkipped(kind);
    } else setNotice({ text: result?.error === 'ISSUE_TAKEN' ? SKIP_STARTING_LINE : ISSUE_PAGE_NOTICES.skip });
  }, [id, setPage, shownPage, keepFullIssue]);

  // The mark lasts as long as the hold: held longer (the onboarding, a copy), it is written again with the new end.
  useEffect(() => {
    if (readAt && page.state === 'FULL' && page.until) markIssueRead({ id, at: readAt, until: page.until });
  }, [id, readAt, page.state, page.until]);

  /** "Read the issue on GitHub": the link opens it; the page marks it read, once, for this hold. */
  const read = useCallback(() => {
    if (readAt) return;
    const at = new Date().toISOString();
    markIssueRead({ id, at, until: page.state === 'FULL' ? (page.until ?? null) : null });
    setReadAt(at);
  }, [id, readAt, page.state, page.until]);

  const ownName = connection?.client ? MCP_CLIENT_NAMES[connection.client] : null;
  // Learn's parts show only from Learn: Contribute's page stays as it is.
  const learn = from === 'learn' ? (props.learn ?? null) : null;
  return (
    <IssuePageScreen
      page={page}
      from={from}
      lesson={issueLessonLineOf(learn)}
      buildDoor={props.buildDoor}
      learnOnly={learn?.learnOnly ?? false}
      started={learn?.started ?? null}
      kept={keptHere}
      keptOnRefusal={keptOnRefusal}
      learnHref={keptHere && props.alsoLearn ? issuePageHrefOf(id, 'learn') : null}
      back={props.back}
      numbers={props.numbers}
      now={new Date(props.openedAt)}
      pressing={pressing}
      onSee={see}
      readAt={readAt}
      onRead={read}
      notice={notice}
      setup={
        setup ? { line: ISSUE_SETUP_LINES[setup], onPress: () => void pressSetup(), pressing: setupPressing } : null
      }
      start={{
        agents: { own: !!connection, hosted: props.hosted },
        ownName,
        alsoLearn: props.walkthrough ?? props.alsoLearn,
        justFix: props.justFix ?? true,
        heldUntil: extended && page.state === 'FULL' ? (page.until ?? null) : null,
        waitingPrs: props.start.waitingPrs,
        connect: (
          <AgentConnect
            embedded
            onboarded={props.start.agent.onboarded}
            tokens={props.start.agent.tokens}
            signIn={props.start.agent.signIn}
            openedAt={props.openedAt}
            onConnected={onConnected}
            onAdded={() => void holdLonger()}
            connectSource={from === 'learn' ? 'learn_start' : 'contribute_start'}
          />
        ),
        onCopy: () => void holdLonger(),
        onHostedStart: () => void startHosted(),
        hostedSending,
      }}
      onSkip={() => void skip()}
      onHoldOver={() => void holdOver()}
      skipping={skipping}
      skipped={skipped}
      givenBack={{
        onReason: async (reason, on) => (await setIssueOutReason(id, reason, on).catch(() => null))?.ok === true,
        onNote: async (note) => (await saveIssueOutNote(id, note).catch(() => null))?.ok === true,
      }}
      suspended={suspended ? { appeal: null, onSend: sendFairUseAppeal } : null}
    />
  );
}
