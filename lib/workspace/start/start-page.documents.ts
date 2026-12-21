import type { StartPageAttempt, StartPageCurrent, StartPageIssue } from './start-page.types';
import type { ContributeLimits, ContributeScheduleCounts, ContributeSettings } from '@/lib/workspace/contribute.types';
import * as startPageGql from '@/lib/workspace/graphql/start-page.generated';
import type DocumentNode from '@/types/typed-document-node';

const doc = <TData, TVariables extends Record<string, unknown> = Record<string, never>>(document: unknown) =>
  document as DocumentNode<TData, TVariables>;

export const StartPageIssueDocument = doc<
  { startPageIssue: StartPageIssue },
  { repo: string; number: number; mode: 'FIX' | 'LEARN' }
>(startPageGql.StartPageIssueDocument);

export const StartPageAttemptDocument = doc<
  { startPageAttempt: StartPageAttempt | null },
  { repo: string; number: number }
>(startPageGql.StartPageAttemptDocument);

export const StartPageCurrentDocument = doc<{ myLearnAttempts: { current: StartPageCurrent | null } | null }>(
  startPageGql.StartPageCurrentDocument,
);

export const StartPageLimitsDocument = doc<{
  contribute: {
    contributor: {
      settings: Pick<ContributeSettings, 'attemptsAtATime' | 'openPrsAtATime'> | null;
      limits: ContributeLimits | null;
      scheduleCounts: Pick<ContributeScheduleCounts, 'prBound'> | null;
    } | null;
  } | null;
}>(startPageGql.StartPageLimitsDocument);
