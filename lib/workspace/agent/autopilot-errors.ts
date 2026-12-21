import { type ContributeErrorCode, contributeErrorMessage } from '@/lib/workspace/errors';
import { AUTOPILOT_UNLOCK_AT } from '@/lib/workspace/format';

/** Autopilot is off for the launch (autopilot limits spec §2): said wherever it cannot be turned on yet. */
export const AUTOPILOT_LAUNCH_LINE =
  'Autopilot opens about a month after launch. Until then every pull request waits for your review, and your record keeps counting.';

/** No address for its emails: it cannot be chosen until the user shares one. */
export const AUTOPILOT_NO_EMAIL =
  'Autopilot emails you before each submission, and we have no email for you. Sign in again and share your GitHub email to turn it on.';

/** Why choosing autopilot did not go through, in plain words. */
export function autopilotErrorMessage(error: ContributeErrorCode, message?: string): string {
  if (error === 'INVALID' && /unlocks after/i.test(message ?? '')) {
    return `Autopilot is locked: it unlocks after ${AUTOPILOT_UNLOCK_AT} pull requests merged through GitRanks.`;
  }
  if (error === 'INVALID' && /coming|not open|unavailable/i.test(message ?? '')) {
    return AUTOPILOT_LAUNCH_LINE;
  }
  if (error === 'INVALID' && /emails you/i.test(message ?? '')) {
    return AUTOPILOT_NO_EMAIL;
  }
  return contributeErrorMessage(error, message);
}
