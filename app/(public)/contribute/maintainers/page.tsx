import type { Metadata } from 'next';
import { Suspense } from 'react';

import { ContributeBadgePreview } from '@/components/contribute/screens/contribute-badge-preview';
import { LaunchedMorePages } from '@/components/contribute/screens/launched-more-pages';
import { MaintainersFoot, PrStrip } from '@/components/contribute/screens/maintainers/foot';
import { BadgeMarkdown } from '@/components/contribute/screens/maintainers/work-with-us';
import { MaintainerReposLoading, MaintainerReposPanel } from '@/components/contribute/screens/maintainers/your-repos';
import { MaintainersScreen } from '@/components/contribute/screens/maintainers-view';
import { ScrollToHash } from '@/components/workspace/ui/scroll-to-hash';
import { loadMaintainerRepos } from '@/lib/contribute/maintainers.data';
import { loadMaintainerFacts, loadPrStrip } from '@/lib/contribute/pr-feedback.data';
import { githubIdentityClientId } from '@/lib/env';
import { orgAccessOf } from '@/lib/workspace/grant/org-access';
import type {
  ContributeMaintainerFactsFieldsFragment,
  ContributePrCardFieldsFragment,
} from '@/lib/workspace/graphql/maintainer.generated';
import { BADGE_EXAMPLE_REPO } from '@/lib/workspace/maintainers/maintainer-config';
import { MAINTAINERS_PATH } from '@/lib/workspace/paths';
import { publicTimelinePathOf } from '@/lib/workspace/pr-timeline/pr-timeline.data';
import { attemptIdOf } from '@/lib/workspace/pull-request/pr-feedback';

export const metadata: Metadata = {
  title: 'For maintainers',
  description:
    'How a GitRanks pull request is made, with Contribute or Learn, the limits we hold ourselves to, your rules, and how to opt out.',
};

type Query = PageProps<'/contribute/maintainers'>['searchParams'];

/**
 * Open to every visitor: the page renders at once with the numbers Contribute enforces (cached), and what depends on
 * the request streams in: the PR a footer link names (`?from=`, nothing for an id we did not give) on top and in the
 * question at the foot, its repo in the badge's Markdown, and the visitor's repositories once GitHub answers.
 */
export default async function MaintainersPage({ searchParams }: PageProps<'/contribute/maintainers'>) {
  const facts = await loadMaintainerFacts();
  // One read of the footer link's PR, shared by the parts that show it.
  const card = searchParams.then(({ from }) => loadPrStrip(from));
  return (
    <MaintainersScreen
      facts={facts}
      strip={
        <Suspense fallback={null}>
          <StripSlot card={card} />
        </Suspense>
      }
      badge={
        <Suspense fallback={null}>
          <ContributeBadgePreview />
        </Suspense>
      }
      badgeMarkdown={
        <Suspense fallback={<BadgeMarkdown repo={BADGE_EXAMPLE_REPO} />}>
          <BadgeMarkdownSlot card={card} />
        </Suspense>
      }
      foot={
        <Suspense fallback={<MaintainersFoot card={null} />}>
          <FootSlot card={card} />
        </Suspense>
      }
      repos={
        <Suspense fallback={<MaintainerReposLoading />}>
          <MaintainerRepos searchParams={searchParams} facts={facts} />
        </Suspense>
      }
      more={
        <Suspense fallback={null}>
          <LaunchedMorePages />
        </Suspense>
      }
    />
  );
}

async function StripSlot({ card }: { card: Promise<ContributePrCardFieldsFragment | null> }) {
  const read = await card;
  if (!read) return null;
  // The card streams in above `#learn`: once it is in place, land on the part the address names again.
  return (
    <>
      <PrStrip card={read} timelinePath={await publicTimelinePathOf(read.attemptId)} />
      <ScrollToHash />
    </>
  );
}

async function BadgeMarkdownSlot({ card }: { card: Promise<ContributePrCardFieldsFragment | null> }) {
  return <BadgeMarkdown repo={(await card)?.nameWithOwner ?? BADGE_EXAMPLE_REPO} />;
}

async function FootSlot({ card }: { card: Promise<ContributePrCardFieldsFragment | null> }) {
  return <MaintainersFoot card={await card} />;
}

async function MaintainerRepos({
  searchParams,
  facts,
}: {
  searchParams: Query;
  facts: ContributeMaintainerFactsFieldsFragment | null;
}) {
  const from = attemptIdOf((await searchParams).from);
  return (
    <MaintainerReposPanel
      view={await loadMaintainerRepos()}
      facts={facts}
      orgAccessUrl={orgAccessOf(githubIdentityClientId()).url}
      returnTo={from ? `${MAINTAINERS_PATH}?${new URLSearchParams({ from })}` : MAINTAINERS_PATH}
    />
  );
}
