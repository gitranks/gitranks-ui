import { ProofMoveCard } from './proof-card';
import { ProofStatusCard } from './proof-status-card';
import { SessionActionsProvider } from './session-actions';
import type { ContributeAttemptDetail, ContributeView } from '@/lib/workspace/contribute.types';
import { orgAccessOf } from '@/lib/workspace/grant/org-access';
import type { ProofShown } from '@/lib/workspace/pull-request/proof-shown';
import { PROOF_ANCHOR } from '@/lib/workspace/pull-request/pull-request-page';

/**
 * A bot asks for proof that the fix works: the proof's card, under the box, in every step it has (connect the agent,
 * the agent at work, check what it captured, GitRanks posts it, posted). One place for all of them: the card changes
 * in place as the proof moves on.
 */
export function ProofSection({
  shown,
  view,
  first,
  current,
  now,
}: {
  shown: Exclude<ProofShown, { kind: 'held' }>;
  view: ContributeView;
  first: ContributeAttemptDetail;
  current?: ContributeAttemptDetail;
  now: Date;
}) {
  const blocked = shown.model.hardStop?.blocked ?? new Set();
  return (
    <section id={PROOF_ANCHOR} className="scroll-mt-24" data-proof-section="">
      <SessionActionsProvider
        init={{
          session: 'first',
          prId: first.pullRequest?.prId ?? null,
          prNumber: first.pullRequest?.number ?? null,
          attemptId: first.attemptId,
          runState: null,
          approvedAt: first.approvedAt ?? null,
          flow: false,
          checkStatus: first.checkStatus?.status ?? null,
          hasCommits: !!first.patch?.trim(),
          drafts: [],
          threads: [],
          resolveHumans: undefined,
          blocked,
          canStart: false,
        }}
      >
        {shown.kind === 'card' ? (
          <ProofMoveCard
            move={shown.move}
            model={shown.model}
            first={first}
            run={current}
            view={view}
            now={now}
            blocked={blocked}
            orgAccess={orgAccessOf()}
            rider={null}
          />
        ) : (
          <ProofStatusCard status={shown.status} first={first} now={now} />
        )}
      </SessionActionsProvider>
    </section>
  );
}
