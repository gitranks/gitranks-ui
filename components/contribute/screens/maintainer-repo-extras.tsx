import { MaintainerRepoSettings } from './maintainer-repo-settings';
import type { ContributeConfigKeyFieldsFragment } from '@/lib/workspace/graphql/maintainer.generated';
import type { MaintainerRepo } from '@/lib/workspace/maintainers/maintainers-format';

/**
 * Whether "Your repos" offers a repository's rules, so the page may point there ("Set the same rules after signing
 * in"). True since `MaintainerRepoExtras` draws them.
 */
export const MAINTAINER_SETTINGS_SHOWN = true;

/**
 * A repository's further settings on "Your repos", under its blocked contributors and stopped PRs: what we read from
 * it, and the keys the page sets. Nothing from an API without them.
 */
export function MaintainerRepoExtras({
  repo,
  keys,
}: {
  repo: MaintainerRepo;
  keys: ContributeConfigKeyFieldsFragment[];
}) {
  if (!repo.config) return null;
  return <MaintainerRepoSettings repo={repo} keys={keys} />;
}
