import type { ReactNode } from 'react';

import { GithubButton, MoveCard } from './move-card';
import { ProofPoll, ProofTakeBack } from './proof-actions';
import { Status } from './proof-card';
import type { ContributeAttemptDetail } from '@/lib/workspace/contribute.types';
import { relativeLabel } from '@/lib/workspace/format';
import { proofBranchOf, proofPromptOf, screenshotsOf } from '@/lib/workspace/pull-request/proof';
import {
  canTakeBack,
  checkErrorLineOf,
  heldUntilOf,
  POST_STEPS,
  PROOF_STATUS_TITLES,
  type ProofStatus,
} from '@/lib/workspace/pull-request/proof-shown';
import { githubUrlOf } from '@/lib/workspace/session/attempt-format';

/** The agent holds the proof: since when, until when, what was refused, and the way to free it. */
function Working({
  status: { session },
  first,
  now,
}: {
  status: ProofStatus;
  first: ContributeAttemptDetail;
  now: Date;
}) {
  // The state's own start: the pick-up, unless a check sent it back to the agent. `startedAt` is the first pick-up's.
  const pickedUp = session.state === 'RUNNING' && !session.checkError ? relativeLabel(session.stateAt, now) : null;
  const until = heldUntilOf(session, now);
  return (
    <>
      <ProofPoll />
      {session.state === 'CHECKING' ? (
        <Status text="GitRanks is checking the screenshots." />
      ) : (
        <Status
          text={
            session.checkError
              ? 'Waiting for new screenshots.'
              : pickedUp
                ? `Your agent picked it up ${pickedUp}.`
                : 'Your agent is at work.'
          }
          sub={until ? `${session.checkError ? 'Your agent' : 'It'} holds the proof until ${until}.` : undefined}
        />
      )}
      {session.checkError ? (
        <p className="m-0 text-sm text-warning-soft-foreground [overflow-wrap:anywhere]" data-proof-check-error="">
          {checkErrorLineOf(session.checkError)} Your agent hears of it the next time it calls GitRanks. If it has
          stopped, give it the prompt again
          {first.pullRequest ? `, “${proofPromptOf(first.nameWithOwner, first.pullRequest.number)}”,` : ''} or take the
          proof back.
        </p>
      ) : null}
      {canTakeBack(session) ? (
        // A new hold of the same proof starts with a button of its own, not one still waiting for the last press.
        <ProofTakeBack key={`${session.id}-${session.stateAt}`} id={session.id} />
      ) : null}
    </>
  );
}

/** What was posted, and where. */
function Posted({
  status: { session, reply, bot },
  first,
  now,
}: {
  status: ProofStatus;
  first: ContributeAttemptDetail;
  now: Date;
}) {
  const pr = first.pullRequest;
  if (!pr) return null;
  const at = (iso: string | null | undefined) => {
    const when = relativeLabel(iso, now);
    return when ? ` · ${when}` : '';
  };
  const files = session.result?.files.length ?? 0;
  const items: [string, ReactNode][] = reply
    ? [['reply', `Your reply is a comment on #${pr.number}${at(session.stateAt)}`]]
    : [
        ['body', `The proof is in the pull request's description${at(session.post?.bodyAt)}`],
        ...(files
          ? [
              [
                'files',
                <>
                  {screenshotsOf(files)} {files === 1 ? 'is' : 'are'} on the branch{' '}
                  <span className="font-mono">{proofBranchOf(pr.number)}</span> in your fork
                </>,
              ] as [string, ReactNode],
            ]
          : []),
        ...(session.post?.commentUrl
          ? [['comment', `A comment asked ${bot ?? 'the bot'} to read the pull request again`] as [string, ReactNode]]
          : []),
      ];
  return (
    <ul className="m-0 flex list-disc flex-col gap-1.5 pl-5 text-sm" data-proof-posted="">
      {items.map(([key, item]) => (
        <li key={key} className="break-words">
          {item}
        </li>
      ))}
    </ul>
  );
}

/** Where the proof stands while nothing waits for the person: the same card, in the same place, as its other steps. */
export function ProofStatusCard({
  status,
  first,
  now,
}: {
  status: ProofStatus;
  first: ContributeAttemptDetail;
  now: Date;
}) {
  const { stage, session } = status;
  const url = githubUrlOf(session.post?.commentUrl) ?? githubUrlOf(first.pullRequest?.url);
  const step = session.post?.step;
  return (
    <MoveCard
      id={`proof-${stage}`}
      name={`proof-${stage}`}
      tone="violet"
      kindLine="Proof"
      title={PROOF_STATUS_TITLES[stage]}
      body={
        stage === 'working' ? (
          <Working status={status} first={first} now={now} />
        ) : stage === 'posting' ? (
          <>
            <ProofPoll />
            <Status text={step ? `Now ${POST_STEPS[step]}.` : 'It starts in a moment.'} />
          </>
        ) : (
          <Posted status={status} first={first} now={now} />
        )
      }
      secondary={
        stage === 'posted' && url ? (
          <GithubButton href={url} primary={false}>
            See it on GitHub ↗
          </GithubButton>
        ) : null
      }
    />
  );
}
