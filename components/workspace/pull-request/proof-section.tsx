import { ProofMoveCard } from './proof-card';
import { SessionActionsProvider } from './session-actions';
import type { ContributeAttemptDetail, ContributeReplyWaiting, ContributeView } from '@/lib/workspace/contribute.types';
import { orgAccessOf } from '@/lib/workspace/grant/org-access';
import type { ContributePrNotesFieldsFragment } from '@/lib/workspace/graphql/maintainer.generated';
import { PROOF_ANCHOR } from '@/lib/workspace/pull-request/pull-request-page';
import { contributionMovesOf } from '@/lib/workspace/session/contribution-moves';

/**
 * A bot asks for proof that the fix works: today's proof card, under the box, with every step it has (connect the
 * agent, check what it captured, post it, answer the bot). Nothing while the pull request has no proof to give, nor while
 * what its presses depend on was not read: whether a run is under way, and whose agent makes the changes.
 */
export function ProofSection({
  view,
  first,
  current,
  replies,
  prNotes,
  now,
}: {
  view: ContributeView;
  first: ContributeAttemptDetail;
  current?: ContributeAttemptDetail;
  replies?: ContributeReplyWaiting[];
  prNotes?: ContributePrNotesFieldsFragment;
  now: Date;
}) {
  if (first.followUps === undefined || first.runner === undefined || first.mode === undefined) return null;
  const model = contributionMovesOf({ view, first, current, shown: first, replies, prNotes, now });
  const move = model.moves.find(({ data }) => data.card === 'proof');
  if (!move) return null;
  const blocked = model.hardStop?.blocked ?? new Set();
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
        <ProofMoveCard
          move={move}
          model={model}
          first={first}
          run={current}
          view={view}
          now={now}
          blocked={blocked}
          orgAccess={orgAccessOf()}
          rider={null}
        />
      </SessionActionsProvider>
    </section>
  );
}
