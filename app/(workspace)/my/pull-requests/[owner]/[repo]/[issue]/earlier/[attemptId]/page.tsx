import type { Metadata } from 'next';
import { Suspense } from 'react';

import { walkthroughTakeDownOf } from '@/components/learn/pull-request-gate';
import { PullRequestPageScreen } from '@/components/workspace/pull-request/page-screen';
import { ContributeSessionSkeleton } from '@/components/workspace/ui/page-skeleton';
import { pullRequestMetadataOf } from '@/lib/workspace/pull-request/pull-request-title';

/** The tab names the repository and the issue, from the address. */
export const generateMetadata = ({
  params,
}: PageProps<'/my/pull-requests/[owner]/[repo]/[issue]/earlier/[attemptId]'>): Promise<Metadata> =>
  pullRequestMetadataOf(params);

/** An earlier attempt's page: the pull request's page for that attempt. */
export default function EarlierPullRequestPage({
  params,
  searchParams,
}: PageProps<'/my/pull-requests/[owner]/[repo]/[issue]/earlier/[attemptId]'>) {
  return (
    <Suspense fallback={<ContributeSessionSkeleton />}>
      <PullRequestPageScreen params={params} searchParams={searchParams} takeDown={walkthroughTakeDownOf} />
    </Suspense>
  );
}
