import type { AgentPageStatsFieldsFragment, ContributeAgentPageQuery } from './graphql/agent-page.generated';
import { plural } from '@/lib/workspace/format';

/** What the page for AI agents shows: the numbers and the day's sample. */
export type AgentPage = NonNullable<ContributeAgentPageQuery['contributeAgentPage']>;

/** "3,124 issues ready in 1,412 repositories, checked at 12:04 UTC": the landing's and the page's numbers line. */
export function agentPageStatsLineOf(stats: AgentPageStatsFieldsFragment): string {
  const at = stats.checkedAt ? new Date(stats.checkedAt) : null;
  const checked = at && !Number.isNaN(at.getTime()) ? `, checked at ${at.toISOString().slice(11, 16)} UTC` : '';
  return `${plural(stats.readyIssues, 'issue')} ready in ${plural(stats.repos, 'repository', 'repositories')}${checked}`;
}
