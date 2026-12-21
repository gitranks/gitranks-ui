import { appealFairUse } from './fair-use.actions';
import type { ContributeActionResult } from '@/lib/workspace/errors';
import type { FairUseAppealFieldsFragment } from '@/lib/workspace/graphql/fair-use.generated';

/** A send's answer: the request as saved (the one already open, when there is one), or why it was not sent. */
export type FairUseAppealSent = ContributeActionResult<FairUseAppealFieldsFragment>;

/**
 * Sends a request to look again at a closed access: the request as saved (or the one already open), or why it was not
 * sent, with its code, which the form says. Pass it as the form's `onSend` wherever the form shows.
 */
export async function sendFairUseAppeal(text: string): Promise<FairUseAppealSent> {
  return appealFairUse(text).catch((): FairUseAppealSent => ({ ok: false, error: 'FAILED' }));
}
