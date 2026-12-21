'use server';

import { run } from '@/lib/workspace/action-run';
import type { ContributeProofSession } from '@/lib/workspace/contribute.types';
import type { ContributeActionResult } from '@/lib/workspace/errors';
import {
  ApproveContributeProofDocument,
  DiscardContributeProofDocument,
  PostContributeProofReplyDocument,
  RetryContributeProofDocument,
  SendBackContributeProofDocument,
  TakeBackContributeProofDocument,
} from '@/lib/workspace/graphql/proof.generated';
import { PROOF_NOTE_MAX, PROOF_REPLY_MAX } from '@/lib/workspace/proof';

/** A proof as an action answers it: its id and state. */
type ProofMoved = Pick<ContributeProofSession, 'id' | 'state'>;
const proofMoved = (session: ProofMoved): ProofMoved => ({ id: session.id, state: session.state });

/**
 * Posts the proof the user's own agent captured, once the user has checked it: its screenshots go to a branch in their
 * fork, the section to the pull request's description, and the bot is asked to read it again. `checked`: the user ticked
 * that nothing private is left; without it nothing is posted.
 */
export async function approveContributeProof(
  id: string,
  checked: boolean,
): Promise<ContributeActionResult<ProofMoved>> {
  if (checked !== true) return { ok: false, error: 'INVALID', message: 'Tick that nothing private is left first.' };
  return run(ApproveContributeProofDocument, { id: String(id), checked: true }, (data) =>
    proofMoved(data.approveContributeProof),
  );
}

/** Sends the proof back to the user's agent with what to change: the same prompt picks it up again. */
export async function sendBackContributeProof(id: string, note: string): Promise<ContributeActionResult<ProofMoved>> {
  const trimmed = String(note ?? '').trim();
  if (!trimmed) return { ok: false, error: 'INVALID', message: 'Say what your agent should change.' };
  if (trimmed.length > PROOF_NOTE_MAX) {
    return {
      ok: false,
      error: 'INVALID',
      message: `Keep the note to ${PROOF_NOTE_MAX.toLocaleString('en-US')} characters at most.`,
    };
  }
  return run(SendBackContributeProofDocument, { id: String(id), note: trimmed }, (data) =>
    proofMoved(data.sendBackContributeProof),
  );
}

/** Drops the proof: nothing of it is posted. The bot's ask stays, so a new proof may start. */
export async function discardContributeProof(id: string): Promise<ContributeActionResult<ProofMoved>> {
  return run(DiscardContributeProofDocument, { id: String(id) }, (data) => proofMoved(data.discardContributeProof));
}

/** Takes the proof back from an agent that holds it (stuck, or closed): the prompt can be run again. */
export async function takeBackContributeProof(id: string): Promise<ContributeActionResult<ProofMoved>> {
  return run(TakeBackContributeProofDocument, { id: String(id) }, (data) => proofMoved(data.takeBackContributeProof));
}

/** Posts the reply the agent drafted when it could not capture the proof, as the user edited it, on the pull request. */
export async function postContributeProofReply(id: string, text: string): Promise<ContributeActionResult<ProofMoved>> {
  const trimmed = String(text ?? '').trim();
  if (!trimmed) return { ok: false, error: 'INVALID', message: 'Write the reply first.' };
  if (trimmed.length > PROOF_REPLY_MAX) {
    return {
      ok: false,
      error: 'INVALID',
      message: `Keep the reply to ${PROOF_REPLY_MAX.toLocaleString('en-US')} characters at most.`,
    };
  }
  return run(PostContributeProofReplyDocument, { id: String(id), text: trimmed }, (data) =>
    proofMoved(data.postContributeProofReply),
  );
}

/** Tries a failed post again, from the step that failed: what was already posted is not posted twice. */
export async function retryContributeProof(id: string): Promise<ContributeActionResult<ProofMoved>> {
  return run(RetryContributeProofDocument, { id: String(id) }, (data) => proofMoved(data.retryContributeProof));
}
