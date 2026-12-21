import type { Metadata } from 'next';
import { Suspense } from 'react';

import { walkthroughTakeDownOf } from '@/components/learn/pull-request-gate';
import { PullRequestPageScreen } from '@/components/workspace/pull-request/page-screen';
import { ContributeSessionSkeleton } from '@/components/workspace/ui/page-skeleton';
import { pullRequestMetadataOf } from '@/lib/workspace/pull-request/pull-request-title';

/** The tab names the repository and the issue, from the address. */
export const generateMetadata = ({
  params,
}: PageProps<'/my/pull-requests/[owner]/[repo]/[issue]/runs/[runId]'>): Promise<Metadata> =>
  pullRequestMetadataOf(params);

/** A follow-up run's address, which emails and agents link: the pull request's page, opened at the run's round. */
export default function PullRequestRunPage({
  params,
  searchParams,
}: PageProps<'/my/pull-requests/[owner]/[repo]/[issue]/runs/[runId]'>) {
  return (
    <Suspense fallback={<ContributeSessionSkeleton />}>
      <PullRequestPageScreen params={params} searchParams={searchParams} takeDown={walkthroughTakeDownOf} />
    </Suspense>
  );
}
