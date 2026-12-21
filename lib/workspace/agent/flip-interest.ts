import { type Noted, withInterest } from './coming-soon';
import { contributeErrorMessage } from '@/lib/workspace/errors';
import { noteProviderInterest, withdrawProviderInterest } from '@/lib/workspace/settings/key-settings.actions';
import type { ContributeComingSoonProvider } from '@/types/generated/graphql';

/**
 * Puts `provider` on the list (`on`) or takes it off: the card changes at once, and back again with `fail`'s
 * message when the call fails or never answers (offline, or a deploy under way). True when the call went through.
 */
export async function flipInterest(
  provider: ContributeComingSoonProvider,
  on: boolean,
  update: (change: (noted: Noted) => Noted) => void,
  fail: (message: string) => void,
): Promise<boolean> {
  update((noted) => withInterest(noted, provider, on));
  let message: string;
  try {
    const result = await (on ? noteProviderInterest(provider) : withdrawProviderInterest(provider));
    if (result.ok) return true;
    message = contributeErrorMessage(result.error, result.message);
  } catch {
    message = contributeErrorMessage('FAILED');
  }
  update((noted) => withInterest(noted, provider, !on));
  fail(message);
  return false;
}
