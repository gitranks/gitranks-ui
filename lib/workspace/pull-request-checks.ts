import type { PullRequestChecks } from './pull-request-page.types';
import type { PullRequestCheckClass } from '@/types/generated/graphql';

export const CHECK_CLASS_WORDS: Record<PullRequestCheckClass, string> = {
  AGENT_CAN_FIX: 'Your agent can fix',
  NEEDS_YOU: 'Needs you',
  NOT_YOURS: 'Not yours to fix',
};

export type CheckChip = { key: 'pass' | PullRequestCheckClass; text: string };

/** The checks line: four counts, each left out when it is zero or not known. */
export function checkChipsOf(checks: PullRequestChecks): CheckChip[] {
  const chips: [CheckChip['key'], number | null, string][] = [
    ['pass', checks.pass, 'pass'],
    ['AGENT_CAN_FIX', checks.agentCanFix, 'your agent can fix'],
    ['NEEDS_YOU', checks.needsYou, 'needs you'],
    ['NOT_YOURS', checks.notYours, 'not yours to fix'],
  ];
  return chips.flatMap(([key, n, words]) => (n ? [{ key, text: `${n} ${words}` }] : []));
}
