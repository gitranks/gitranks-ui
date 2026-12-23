import { type ProofStage, proofStageOf, proofTellsBlock } from './proof';
import type { OnlyYouWords } from './pull-request-only-you';
import type { ContributeProofSessionFieldsFragment } from '@/lib/workspace/graphql/proof.generated';
import { githubUrlOf, timeLabel } from '@/lib/workspace/session/attempt-format';
import {
  type ContributionMoves,
  contributionMovesOf,
  type MovesInput,
} from '@/lib/workspace/session/contribution-moves';
import type { Move } from '@/lib/workspace/session/contribution-moves.types';
import type { ContributeProofPostStep } from '@/types/generated/graphql';

/**
 * What a pull request's page shows of the proof a bot asks for: a card with the person's next step, or where the proof
 * stands while nothing waits for them. The box above it and the section under the box read the same answer, so "Prove
 * it" is only there when a card is. Pure.
 */

/** The stages in which the proof waits for the agent, GitRanks or the bot, not for the person. */
export type ProofStatusStage = Extract<ProofStage, 'working' | 'posting' | 'posted'>;

const STATUS_STAGES: ReadonlySet<ProofStage> = new Set<ProofStatusStage>(['working', 'posting', 'posted']);
const isStatusStage = (stage: ProofStage | null): stage is ProofStatusStage => !!stage && STATUS_STAGES.has(stage);

export type ProofStatus = {
  stage: ProofStatusStage;
  session: ContributeProofSessionFieldsFragment;
  /** The bot that asks, when known. */
  bot: string | null;
  /** What goes on the pull request is the agent's reply, not a proof. */
  reply: boolean;
  /** The bot's block is the one the proof answers; false when it blocked again after that, or that is not known. */
  answers: boolean;
};

export type ProofShown = { model: ContributionMoves } & (
  | { kind: 'card'; move: Move }
  | { kind: 'status'; status: ProofStatus }
);

/**
 * The proof as the page shows it. Null when there is none to show, and while what its presses depend on was not read:
 * whether a run is under way, and whose agent makes the changes.
 */
export function proofShownOf(input: MovesInput & { first: NonNullable<MovesInput['first']> }): ProofShown | null {
  const { first, now } = input;
  if (first.followUps === undefined || first.runner === undefined || first.mode === undefined) return null;
  const model = contributionMovesOf(input);
  const move = model.moves.find(({ data }) => data.card === 'proof');
  if (move) return { kind: 'card', move, model };
  const session = first.proof?.session;
  const stage = proofStageOf(first.proof, true, now);
  if (!session || !isStatusStage(stage) || first.pullRequest?.state !== 'OPEN' || first.openedBy === 'HAND')
    return null;
  const blockedAt = first.needsYou?.signals.find(({ kind }) => kind === 'BOT_BLOCKED')?.at;
  return {
    kind: 'status',
    model,
    status: {
      stage,
      session,
      bot: first.proof?.ask?.bot ?? null,
      reply: session.result?.outcome === 'CANNOT_PROVE',
      answers: (stage !== 'posted' || first.needsYou !== undefined) && proofTellsBlock(stage, session, blockedAt),
    },
  };
}

const NOTHING_NEEDED = 'Nothing is needed from you now.';

/** The bot was asked to read the proof again, in a comment. */
const askedAgain = ({ session }: ProofStatus) => !!session.post?.commentUrl || session.post?.step === 'COMMENT';

/**
 * What the box says in place of "A bot asks for proof" and "Prove it", from what is drawn under it. Null: a card is
 * there, and the box keeps its words. `url`: the pull request on GitHub, the one way on when nothing is drawn.
 */
export function proofBoxWordsOf(shown: ProofShown | null, url: string | null): Partial<OnlyYouWords> | null {
  if (shown?.kind === 'card') return null;
  const github = (label: string) =>
    githubUrlOf(url) ? { action: label, short: label, external: true } : { action: null, short: null };
  if (!shown?.status.answers) return github('See it on GitHub');
  const { status } = shown;
  const nothing = { action: null, short: null, note: NOTHING_NEEDED };
  switch (status.stage) {
    case 'working':
      return {
        ...nothing,
        title: 'Your agent is capturing the proof',
        text: `${status.bot ?? 'A bot'} blocks the merge until it sees the fix working. You check the proof here before it goes on GitHub.`,
      };
    case 'posting':
      return {
        ...nothing,
        title: status.reply ? 'GitRanks is posting your reply' : 'GitRanks is posting the proof',
        text: 'You checked it. It is on its way to the pull request.',
      };
    case 'posted':
      if (status.reply) {
        return {
          ...nothing,
          title: 'Your reply is posted',
          text: 'It is a comment on the pull request. If the bot asks for proof again, this page tells you.',
        };
      }
      return askedAgain(status)
        ? {
            ...nothing,
            title: 'The proof is posted',
            text: `${status.bot ?? 'The bot'} reads it again before the pull request can merge. If it asks for more, this page tells you.`,
          }
        : {
            ...github('Ask it on GitHub'),
            title: 'The proof is posted',
            text: `${status.bot ?? 'The bot'} gives no command to read it again, so ask for that in a comment.`,
          };
  }
}

/** The steps of posting, as "It stopped …" and "Now …" say them. */
export const POST_STEPS: Record<ContributeProofPostStep, string> = {
  FILES: 'pushing the screenshots to your fork',
  BODY: "adding the section to the pull request's description",
  COMMENT: 'commenting on the pull request',
};

/** The title of the card under the box: the box says where the proof stands, the card the details. */
export const PROOF_STATUS_TITLES: Record<ProofStatusStage, string> = {
  working: 'Waiting for the proof from your agent',
  posting: 'Posting it now',
  posted: 'What is on GitHub now',
};

/** "13:54 UTC": until when the agent holds the proof; null once that time has passed. */
export function heldUntilOf({ leaseUntil }: Pick<ContributeProofSessionFieldsFragment, 'leaseUntil'>, now: Date) {
  const until = leaseUntil ? Date.parse(leaseUntil) : Number.NaN;
  return until > now.getTime() ? (timeLabel(leaseUntil).split(', ').at(-1) ?? null) : null;
}

/** The person can free the proof only while the agent holds it: not while GitRanks checks its screenshots. */
export const canTakeBack = ({ state }: Pick<ContributeProofSessionFieldsFragment, 'state'>): boolean =>
  state === 'RUNNING' || state === 'UPLOADING';

/** Why the last screenshots were refused, in words: `slot 2: too_large` is "screenshot 2: too large". */
export const checkErrorOf = (error: string): string =>
  error
    .trim()
    .replace(/^slot (\d+)/, 'screenshot $1')
    .replaceAll('_', ' ');
