import type {
  ContributeLimitsFieldsFragment,
  ContributeScheduleCountsFieldsFragment,
  ContributeSettingsFieldsFragment,
} from '@/lib/workspace/graphql/overview.generated';
import { OWN_AGENT_OPEN_PRS } from '@/lib/workspace/mcp/clients';
import { effectiveSettingOf, openPrsOverrideOf } from '@/lib/workspace/settings/access-limits';

/**
 * The one sentence for the limit on open pull requests (decision 7), wherever a page says it: the Pull requests tab,
 * the front tabs, Learn home and the Learn start page. `count`: what the limit counts (the pull requests open and those
 * on their way to one, both sides); `limit`: the limit that holds now; `open`: the open ones, when known. A page never
 * writes its own. `ownGoesOn`: the person's own agent can start another all the same (`ownGoesOnOf`).
 */
export type LimitCounts = { count: number; limit: number; open?: number | null; ownGoesOn?: boolean };

/**
 * Whether the person's own agent can start another fix at the limit of the settings: they bind the hosted agent. It has
 * its own number, which a limit GitRanks sets for the account replaces.
 */
export const ownGoesOnOf = (count: number, limits: ContributeLimitsFieldsFragment | null | undefined): boolean =>
  openPrsOverrideOf(limits) === null && count < OWN_AGENT_OPEN_PRS;

/** Whom the limit does not hold: said beside it, since a page cannot tell which version a person's plugin is. */
export const OWN_AGENT_LIMIT_LINE = `Your own agent, with a plugin of version 1.0 or later, can go on up to ${OWN_AGENT_OPEN_PRS}.`;
/** The same under an own agent's prompt: whom the limit still holds. */
export const EARLIER_PLUGIN_LIMIT_LINE =
  'With a plugin before version 1.0, a new fix can start when one of your pull requests is merged or closed.';

/** The sentence in two parts: its lead (set in bold) and the rest. */
export function limitWordsOf({ count, open }: LimitCounts): { lead: string; rest: string } {
  if (!count) {
    return {
      lead: 'Your open pull requests are waiting on maintainers.',
      rest: 'A new one can start when one is merged or closed.',
    };
  }
  if (typeof open === 'number' && open < count) {
    return {
      lead: `${count} of your pull requests are open or on their way.`,
      rest: `${open} ${open === 1 ? 'waits' : 'wait'} on maintainers, ${count - open} on you. A new one can start when one is merged, closed or discarded.`,
    };
  }
  return {
    lead: `${count} of your pull requests ${count === 1 ? 'is' : 'are'} waiting on maintainers.`,
    rest: 'A new one can start when one is merged or closed.',
  };
}

/** The sentence as one text; `own`: that the person's own agent can go on, after it. */
export function limitTextOf(counts: LimitCounts, own: boolean): string {
  const { lead, rest } = limitWordsOf(counts);
  return `${lead} ${rest}${own ? ` ${OWN_AGENT_LIMIT_LINE}` : ''}`;
}

/** The Pull requests tab's line under its title: "3 of 8 open at a time", "8 of 8 open or on their way". */
export function limitLineOf({ count, limit, open }: LimitCounts): string {
  return typeof open === 'number' && open < count
    ? `${count} of ${limit} open or on their way`
    : `${count} of ${limit} open at a time`;
}

/**
 * At the open pull request limit: what the limit counts (`prBound`) has reached what holds (the setting, the level's
 * cap, or a limit set for the account). Null while either is not known, or below the limit.
 */
export function limitReachedOf(
  counts: Pick<ContributeScheduleCountsFieldsFragment, 'prBound'> | null | undefined,
  settings: Pick<ContributeSettingsFieldsFragment, 'attemptsAtATime' | 'openPrsAtATime'> | null | undefined,
  limits: ContributeLimitsFieldsFragment | null | undefined,
): LimitCounts | null {
  const limit = settings
    ? effectiveSettingOf(settings, limits, 'openPrsAtATime')
    : typeof limits?.openPrsEffective === 'number'
      ? limits.openPrsEffective
      : null;
  if (typeof counts?.prBound !== 'number' || typeof limit !== 'number') return null;
  return counts.prBound >= limit
    ? { count: counts.prBound, limit, ownGoesOn: ownGoesOnOf(counts.prBound, limits) }
    : null;
}
