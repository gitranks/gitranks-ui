import type { Candidate, NeedsYouAction } from './pr-moves.types';
import type { ContributeContribution } from '@/lib/workspace/contribute.types';
import { askedForOf, type ProofStage } from '@/lib/workspace/pull-request/proof';

/**
 * A review bot's ask for proof, as its row says it: the ask itself, the user's agent at work on it, the proof back for
 * the user, a post that failed, or one posted that the bot has yet to read. Null when no proof is asked or under way.
 */
export function proofCandidateOf(
  pr: ContributeContribution,
  stage: ProofStage,
  by: string | null,
  toNext: (label: string) => NeedsYouAction,
): Omit<Candidate, 'at'> | null {
  if (stage === 'ask-cleared') return null;
  const bot = pr.proof?.ask?.bot ?? by ?? 'The review bot';
  switch (stage) {
    case 'working':
    case 'posting':
      return {
        kind: 'proof-working',
        tone: 'violet',
        pill: stage === 'posting' ? 'Posting the proof' : 'Your agent',
        move:
          stage === 'posting'
            ? 'GitRanks is posting the proof you checked.'
            : 'Your own agent is capturing the proof on your machine.',
        action: toNext('See the proof'),
        secondary: null,
      };
    case 'review':
    case 'cannot':
    case 'fix-broken':
    case 'unreadable':
      return {
        kind: 'proof-review',
        tone: 'amber',
        pill: 'Check the proof',
        move:
          stage === 'review'
            ? `Your agent captured the proof ${bot} asks for. Check it, then post it.`
            : stage === 'cannot'
              ? "Your agent couldn't capture the proof. Read why, and the reply it drafted."
              : stage === 'fix-broken'
                ? "Your agent found the fix doesn't work. Read what it saw."
                : "Your agent's proof can't be shown here. Send it back, or discard it.",
        action: toNext(stage === 'review' ? 'Check the proof' : 'Read it'),
        secondary: null,
      };
    case 'failed':
      return {
        kind: 'proof-failed',
        tone: 'red',
        pill: 'Posting failed',
        move: 'Posting the proof failed; its page says why. Try again, or discard it.',
        action: toNext('See what failed'),
        secondary: null,
      };
    case 'posted':
      return {
        kind: 'proof-posted',
        tone: 'violet',
        pill: 'Bot reads it',
        move: `Proof posted. ${bot} reads it again; this leaves once it lets the merge through.`,
        action: toNext('See the proof'),
        secondary: null,
      };
    default:
      return {
        kind: 'proof',
        tone: 'amber',
        pill: 'Proof needed',
        move: `${bot} asks for ${askedForOf(pr.proof?.ask?.title ?? 'proof')}. Your own agent can capture it on your machine.`,
        action: toNext('Get the proof'),
        secondary: null,
      };
  }
}
