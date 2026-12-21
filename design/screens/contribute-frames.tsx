import type { ReactNode } from 'react';

import { Header } from '@/components/layout/header/header';
import { HeaderLine } from '@/components/workspace/shell/header-line';
import { WorkspaceTabsNav } from '@/components/workspace/shell/workspace-tabs-nav';
import { activityOf } from '@/lib/workspace/__fixtures__/agent-runs';
import type { ContributeActivityFieldsFragment } from '@/lib/workspace/graphql/activity.generated';

/** Every tab, as a person with the Contribute sign sees them. */
const TABS = ['contribute', 'pull-requests', 'agent', 'settings'] as const;

/** The page as the workspace's layout frames it: the site header (it marks itself by the path), then the tabs. */
export const frame = (
  children: ReactNode,
  activity: ContributeActivityFieldsFragment = activityOf(),
  needsYou: number | null = 2,
) => (
  <>
    <Header />
    <WorkspaceTabsNav tabs={TABS} activity={activity} needsYou={needsYou} />
    {children}
  </>
);

/** A page open to everyone: the site header with no tabs, as a visitor sees it. */
export const publicPage = (page: ReactNode) => (
  <>
    <Header section="contribute" />
    <HeaderLine />
    {page}
  </>
);
