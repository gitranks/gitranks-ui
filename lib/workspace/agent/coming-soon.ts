import { COMING_SOON } from '@/lib/workspace/format';
import type { ContributeComingSoonProvider } from '@/types/generated/graphql';

/** The providers a user is on the list for. */
export type Noted = ReadonlySet<ContributeComingSoonProvider>;

const EMAIL_ONCE = "We'll email you once, when it opens";

/** What the user is on the list for, among the cards shown; '' for none. */
export function comingSoonStatusOf(noted: Noted): string {
  const titles = COMING_SOON.filter(({ provider }) => noted.has(provider)).map(({ title }) => title);
  if (titles.length === 0) return '';
  if (titles.length === 1) return `You're on the list for ${titles[0]}. ${EMAIL_ONCE}.`;
  return `You're on the list for ${titles.length} of these. We'll email you once, when each one opens.`;
}

/** `noted` with `provider` on the list (`on`) or off it. */
export function withInterest(noted: Noted, provider: ContributeComingSoonProvider, on: boolean): Noted {
  const next = new Set(noted);
  if (on) next.add(provider);
  else next.delete(provider);
  return next;
}
