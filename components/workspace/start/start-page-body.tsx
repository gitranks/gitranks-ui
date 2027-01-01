'use client';

import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { type ReactNode, useCallback, useEffect, useRef, useState, useTransition } from 'react';

import { AgentConnect } from '@/components/workspace/agent/agent-connect';
import { type StartPageCard, StartPageScreen } from '@/components/workspace/start/start-page-screen';
import { reportLearnEvent } from '@/lib/workspace/click-report';
import { type ContributeErrorCode, contributeErrorMessage } from '@/lib/workspace/errors';
import type { StartPageAttemptFieldsFragment } from '@/lib/workspace/graphql/start-page.generated';
import type { McpClient } from '@/lib/workspace/mcp/clients';
import { saveContributeSettings } from '@/lib/workspace/settings/key-settings.actions';
import { changesPollRunning } from '@/lib/workspace/shell/changes-bus';
import { useChanges, useFastChanges } from '@/lib/workspace/shell/use-changes';
import type { PlacesWords } from '@/lib/workspace/start/places-words';
import { startPullRequestPathOf, startStepsOpen } from '@/lib/workspace/start/start-page';
import { readStartPageAttempt, readStartPageIssue } from '@/lib/workspace/start/start-page.actions';
import type { StartPageView } from '@/lib/workspace/start/start-page.types';
import { startShownWait } from '@/lib/workspace/start/start-watch';

export type StartPageBodyProps = {
  /** The issue: `owner/name` and its number. */
  issueRef: { repo: string; issue: number };
  /**
   * What the page read on the server. Null: nothing was read (a visitor); the body then asks nothing either, and the
   * card draws from `card`.
   */
  view: StartPageView | null;
  /** What the issue card shows when `view` is null, or over the read: a repo and a title. */
  card?: StartPageCard;
  /** Drawn before "Connect your agent"; the steps after it are then numbered from 2. */
  firstSection?: ReactNode;
  /** The steps after `firstSection` drawn dimmed and inert, and nothing asked (until the person has signed in). */
  locked?: boolean;
  /** The back link, and every refusal's "back to the issues". */
  backHref: Route;
  backLabel: string;
  /** `flow`: no back link row of its own (the page draws its own step line above). */
  frame: 'tabs' | 'flow';
  /** Called once as the page moves on to the pull request's page (the agent took the issue): a flow forgets its step. */
  onLeave?: () => void;
};

/**
 * The Start page's body: the issue and its three steps. With a read (`view`) and not `locked`, it follows
 * the issue: once the agent connects it asks again whether the issue can be started, and while it waits it holds the
 * workspace's one poll fast and asks for the viewer's attempt on the issue on each change of their attempts (and when
 * the page is shown again). An attempt opens its pull request's page.
 * After 30 minutes of the page shown with nothing, it stops and offers Check again. Without a read, or locked, it
 * draws the same page and asks nothing.
 */
export function StartPageBody(props: StartPageBodyProps) {
  const { view, locked = false } = props;
  if (!view || locked) {
    return (
      <StartPageScreen
        issueRef={props.issueRef}
        issue={view?.issue ?? null}
        card={props.card}
        connection={view?.connection ?? null}
        connect={null}
        firstSection={props.firstSection}
        locked={locked}
        back={{ href: props.backHref, label: props.backLabel }}
        frame={props.frame}
        now={view ? new Date(view.openedAt) : new Date()}
      />
    );
  }
  return <LiveStartPage {...props} view={view} />;
}

function LiveStartPage({
  issueRef,
  view: initial,
  card,
  firstSection,
  backHref,
  backLabel,
  frame,
  onLeave,
}: StartPageBodyProps & { view: StartPageView }) {
  const router = useRouter();
  const { repo, issue: number } = issueRef;
  const [issue, setIssue] = useState(initial.issue);
  const [connection, setConnection] = useState(initial.connection);
  const [timedOut, setTimedOut] = useState(false);
  // A new wait, with its 30 minutes, after each ask of the issue.
  const [round, setRound] = useState(0);
  const [checking, startChecking] = useTransition();
  const [saving, startSaving] = useTransition();
  const [allowed, setAllowed] = useState<{ words: PlacesWords; saved: number | null; failed: string | null } | null>(
    null,
  );
  const gone = useRef(false);
  // The issue as last read, for the repo's spelling in the pull request's address.
  const issueRead = useRef(issue);
  issueRead.current = issue;
  // The router as of the last render: the wait keeps running across renders, whatever object it is.
  const routerRef = useRef(router);
  routerRef.current = router;
  const leave = useRef(onLeave);
  leave.current = onLeave;

  useEffect(() => {
    reportLearnEvent({ kind: 'learn_view', event: 'contribute_start_view', source: 'contribute_start' });
  }, []);

  /** The viewer's attempt on the issue: the page goes on to its pull request's page. */
  const onAttempt = useCallback(
    (attempt: StartPageAttemptFieldsFragment | null) => {
      if (!attempt || gone.current) return;
      gone.current = true;
      reportLearnEvent({ kind: 'learn_view', event: 'contribute_start_claimed', source: 'contribute_start' });
      leave.current?.();
      // In place of this page: Back returns to the list, not to a page that would move on again.
      routerRef.current.replace(startPullRequestPathOf({ repo, issue: number }, issueRead.current));
    },
    [repo, number],
  );

  const askIssue = useCallback(
    () =>
      startChecking(async () => {
        // Offline, or a deploy under way: the page stays as it was, and the wait starts again.
        const result = await readStartPageIssue(repo, number).catch(() => null);
        if (result?.ok) {
          setIssue(result.data);
          issueRead.current = result.data;
          onAttempt(result.data.start.refusal === 'YOURS' ? (result.data.start.attempt ?? null) : null);
        }
        setTimedOut(false);
        setRound((count) => count + 1);
      }),
    [repo, number, onAttempt],
  );

  const askAttempt = useCallback(async () => {
    const result = await readStartPageAttempt(repo, number).catch(() => null);
    if (result?.ok) onAttempt(result.data);
  }, [repo, number, onAttempt]);

  // Each new read of the issue: a failed save's words go, and a save the read undoes (the limit set lower since, in
  // another tab) is forgotten.
  useEffect(() => {
    setAllowed((now) => {
      if (!now) return now;
      const limit = issue.start.places?.limit;
      if (typeof limit === 'number' && now.saved !== null && limit < now.saved) return null;
      return now.failed ? { ...now, failed: null } : now;
    });
  }, [issue]);

  // One more place, saved at once (attempts at a time); the issue is then asked again.
  const onAllow = useCallback(
    (words: PlacesWords) => {
      const next = words.allow;
      if (next === null) return;
      startSaving(async () => {
        const result = await saveContributeSettings({ attemptsAtATime: next }).catch(() => null);
        if (!result?.ok) {
          setAllowed({ words, saved: null, failed: placesSaveErrorOf(result) });
          return;
        }
        setAllowed({ words, saved: result.data.attemptsAtATime, failed: null });
        askIssue();
      });
    },
    [askIssue],
  );

  const onConnected = useCallback(
    (client: McpClient) => {
      setConnection({ client, lastCallAt: new Date().toISOString() });
      askIssue();
    },
    [askIssue],
  );

  const waits = startStepsOpen(issue) && !!connection && !timedOut;
  useFastChanges(waits);
  useChanges(['ATTEMPTS'], () => void askAttempt(), waits);
  // The refusal the viewer's own attempts clear (a run ends, a pull request closes): asked again on each change of their
  // attempts, and the steps come back once it no longer holds.
  useChanges(['ATTEMPTS'], askIssue, issue.start.refusal === 'LIMIT_REACHED');
  // biome-ignore lint/correctness/useExhaustiveDependencies: `round` starts a new wait after each ask of the issue.
  useEffect(() => {
    if (!waits) return;
    const wait = startShownWait(
      {
        onTimeout: () => setTimedOut(true),
        onShown: () => void askAttempt(),
        // No poll in this tab (a page reached from one without the tabs): the wait asks by itself.
        onTick: () => {
          if (!changesPollRunning()) void askAttempt();
        },
      },
      { document },
    );
    return wait.stop;
  }, [waits, round, askAttempt]);

  const { agent } = initial;
  return (
    <StartPageScreen
      issueRef={issueRef}
      issue={issue}
      card={card}
      connection={connection}
      connect={
        // The embedded connect steps: no title or back link of their own, and the page goes on in place.
        <AgentConnect
          embedded
          onboarded={agent.onboarded}
          tokens={agent.tokens}
          signIn={agent.signIn}
          openedAt={initial.openedAt}
          onConnected={onConnected}
          connectSource="contribute_start"
        />
      }
      timedOut={timedOut}
      checking={checking}
      onCheckAgain={askIssue}
      firstSection={firstSection}
      back={{ href: backHref, label: backLabel }}
      frame={frame}
      now={new Date(initial.openedAt)}
      allow={{
        saving,
        saved: allowed?.saved ?? null,
        failed: allowed?.failed ?? null,
        kept: allowed?.words ?? null,
        onAllow,
      }}
    />
  );
}

/** The words for a save of one more place that did not go through; the notice adds where else to change it. */
function placesSaveErrorOf(result: { ok: false; error: ContributeErrorCode; message?: string } | null): string {
  return contributeErrorMessage(result?.error ?? 'FAILED', result?.message);
}
