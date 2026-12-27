'use client';

import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';

import {
  ApproveScreen,
  type ApproveScreenProps,
  type ApproveSend,
} from '@/components/workspace/pr-parts/approve-screen';
import { useGrantGithub } from '@/components/workspace/setup/use-grant-github';
import { attemptActionErrorMessage, type ContributeActionResult } from '@/lib/workspace/errors';
import { RESUME_PARAM, savePendingApproval, tabStoreOf, takePendingApproval } from '@/lib/workspace/grant/grant-resume';
import { sendBackToAgent } from '@/lib/workspace/pull-request/attempts.actions';
import { sendPullRequestAction, setAttemptFileLeftOutAction } from '@/lib/workspace/pull-request/pull-request.actions';
import { requestKeyOf } from '@/lib/workspace/session/one-comment';
import type { PullRequestRef } from '@/types/generated/graphql';

/**
 * Approve and send, with its calls: the send (after GitHub's permission when it is not there yet: what the person
 * approved waits in the tab while GitHub asks, and is sent once they are back), "Send it back to your agent", and
 * leaving a flagged file out of the pull request. Drawn on the pull request's page: a send or a send-back that went
 * through reads the page again, which then shows where the pull request stands.
 */
export function ApproveView({
  refInput,
  attemptId,
  approvePath,
  resume,
  sendBack,
  ...screen
}: Omit<ApproveScreenProps, 'state' | 'onSend' | 'onSendBack' | 'onLeaveOut' | 'leaving' | 'leaveOutError'> & {
  refInput: PullRequestRef;
  attemptId: string;
  /** The pull request's page, where GitHub's permission screen comes back to. */
  approvePath: Route;
  /** `?resume=`: back from GitHub's permission, with the key of what waits in the tab. */
  resume: string | null;
  /** The person's own agent made the change: it can be sent back to it. */
  sendBack: boolean;
}) {
  const router = useRouter();
  const [state, setState] = useState<'ready' | 'sending' | 'failed'>('ready');
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const grant = useGrantGithub(approvePath);
  const resumed = useRef(false);
  const [leftOut, setLeftOut] = useState(screen.flagged?.leftOut ?? []);
  const [leaving, setLeaving] = useState<string | null>(null);
  const [leaveOutError, setLeaveOutError] = useState<{ path: string; text: string } | null>(null);

  // A file left out or put back: the page shows what the API answers, never a guess.
  // A call that throws (the network, a page older than the app) frees the rows and says so under the row.
  const leaveOut = async (path: string, out: boolean) => {
    if (leaving !== null) return;
    setLeaving(path);
    setLeaveOutError(null);
    try {
      const result = await setAttemptFileLeftOutAction(attemptId, path, out);
      if (result.ok) setLeftOut(result.data);
      else setLeaveOutError({ path, text: attemptActionErrorMessage(result.error, result.message) });
    } catch {
      setLeaveOutError({ path, text: attemptActionErrorMessage('FAILED') });
    } finally {
      setLeaving(null);
    }
  };

  const call = (run: () => Promise<ContributeActionResult<unknown>>) =>
    startTransition(async () => {
      setError(null);
      setState('sending');
      const result = await run();
      if (result.ok) {
        // The page read again says where the pull request stands; a used `?resume=` leaves the address. Should Approve
        // still be drawn (the send came back at once), its buttons are free again.
        if (resume) router.replace(approvePath, { scroll: false });
        else router.refresh();
        setState('ready');
        return;
      }
      setState(result.error === 'FAILED' ? 'failed' : 'ready');
      if (result.error !== 'FAILED') setError(attemptActionErrorMessage(result.error, result.message));
    });

  const send = (approved: ApproveSend) => {
    if (!screen.approval.githubAllowed) {
      const nonce = requestKeyOf();
      const kept = savePendingApproval(tabStoreOf(globalThis.window), {
        attemptId,
        title: approved.title,
        body: approved.description,
        dco: approved.signOff,
        nonce,
      });
      // The way back is Approve again, with the key of what waits in the tab. A tab that keeps nothing sends as it
      // is: the API says when the permission is missing.
      if (kept) return grant.grant(`${approvePath}?${new URLSearchParams({ [RESUME_PARAM]: nonce })}` as Route);
    }
    call(() => sendPullRequestAction(refInput, approved));
  };

  // GitHub's screen comes back here: what waited in the tab is sent once.
  // biome-ignore lint/correctness/useExhaustiveDependencies: once, as the page opens.
  useEffect(() => {
    if (resumed.current || !resume) return;
    resumed.current = true;
    const waiting = takePendingApproval(tabStoreOf(globalThis.window), attemptId, resume);
    if (waiting) {
      call(() =>
        sendPullRequestAction(refInput, { title: waiting.title, description: waiting.body, signOff: waiting.dco }),
      );
    }
  }, []);

  return (
    <>
      {error ? (
        <p role="alert" className="m-0 text-sm text-destructive" data-approve-error="">
          {error}
        </p>
      ) : null}
      <ApproveScreen
        {...screen}
        flagged={screen.flagged ? { ...screen.flagged, leftOut } : null}
        onLeaveOut={(path, out) => void leaveOut(path, out)}
        leaving={leaving}
        leaveOutError={leaveOutError}
        state={pending || grant.pending ? 'sending' : state}
        onSend={send}
        onSendBack={sendBack ? (note) => call(() => sendBackToAgent(attemptId, note)) : undefined}
      />
    </>
  );
}
