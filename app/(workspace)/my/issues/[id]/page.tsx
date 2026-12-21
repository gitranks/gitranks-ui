import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { IssueBuildDoor } from '@/components/build/doors-gate';
import { IssuePageLive } from '@/components/workspace/masked-issue/issue-page-live';
import { ContributePageSkeleton } from '@/components/workspace/ui/page-skeleton';
import { loadLearnSetupOfMine, loadUsesLearnSide } from '@/lib/learn/learn.data';
import { loadWorkspaceGate } from '@/lib/workspace/gate.data';
import { loadIssuePageKept } from '@/lib/workspace/issue/issue-page-kept.data';
import { issueLessonLineOf } from '@/lib/workspace/issue/issue-page-learn';
import { loadIssuePageLearn } from '@/lib/workspace/issue/issue-page-learn.data';
import { issuePageProductOf, issueSetupOf, issueStartSignsOf } from '@/lib/workspace/issue/issue-page-signs';
import { ISSUE_LOOK_PARAM, issuePageBackOf, maskIdOf, usesLearnOf } from '@/lib/workspace/issue/masked-issue';
import { loadIssueNumbers, loadIssuePage, loadIssueStartReads } from '@/lib/workspace/issue/masked-issue.data';
import { learnIssuesViewOf, searchParamsOf } from '@/lib/workspace/path-matchers';

export const metadata: Metadata = { title: 'An issue', robots: { index: false, follow: false } };

type Params = PageProps<'/my/issues/[id]'>;

/**
 * The page of one issue, by its mask id: the address names no project. The viewer's own, read per request, not indexed
 * and in no sitemap. A visitor is asked to sign in by the layout and comes back here; a press made before the sign-in
 * (`?look=1`) is made on return.
 */
export default function MaskedIssuePage({ params, searchParams }: Params) {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 pt-7 pb-16">
      <Suspense fallback={<ContributePageSkeleton />}>
        <IssueView params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

/**
 * The page's reads. An id that names no issue and a viewer the workspace is not open to are both not found. The start
 * form's reads come with the page, since a press shows the form in place. The page is Learn's or Contribute's by its
 * `from`, or by the signs when the address names neither (`issuePageProductOf`); a fix without the sign its product
 * needs starts with that product's onboarding (`issueSetupOf`).
 */
async function IssueView({ params, searchParams }: Pick<Params, 'params' | 'searchParams'>) {
  const [{ id: raw }, search] = await Promise.all([params, searchParams]);
  const id = maskIdOf(raw);
  if (!id) notFound();
  const gate = await loadWorkspaceGate();
  if (gate.kind !== 'open') notFound();
  const from = issuePageProductOf(search.from, gate.signs);
  const query = searchParamsOf(search);

  // From Contribute, whether the person uses Learn: their setup of Learn saved (`usesLearnOf`), or the API counting them
  // on Learn's side (a Learn attempt of theirs). The start form's walkthrough line reads the Learn sign, and these only
  // while it is not known; with no side in the address, the same reads send the way back to Learn's Issues for them.
  // A read that fails says no: Contribute's words and list.
  const learnUse =
    from === 'contribute'
      ? Promise.all([loadLearnSetupOfMine().then(usesLearnOf, () => false), loadUsesLearnSide()]).then(
          ([saved, side]) => saved || side,
        )
      : false;
  // From Learn, Learn's parts (the lesson and why, kept for learners, how the work started), in a read of their own:
  // without them the page draws what it draws today.
  const learnParts = from === 'learn' ? loadIssuePageLearn(id).catch(() => null) : null;
  // From Contribute (or a side the address does not name), whether the issue is kept for learners, in a read of its
  // own: Contribute does not let the person take it, so the page says so in place of the press. Without it (an API
  // that does not answer it yet, a failed or slow read) the page draws what it draws today.
  const keptRead = from === 'contribute' ? loadIssuePageKept(id).catch(() => null) : null;
  const [load, numbers, start, usesLearn, learn, kept] = await Promise.all([
    loadIssuePage(id),
    loadIssueNumbers(),
    loadIssueStartReads(),
    learnUse,
    learnParts,
    keptRead,
  ]);
  if (load.kind === 'not-found') notFound();
  const lesson = issueLessonLineOf(learn);
  const { justFix, walkthrough } = issueStartSignsOf(gate.signs, usesLearn);
  return (
    <IssuePageLive
      id={id}
      page={load.page}
      from={from}
      back={issuePageBackOf(search.from, query, from === 'learn' || usesLearn)}
      view={from === 'learn' ? learnIssuesViewOf(query).toString() : null}
      numbers={numbers}
      openedAt={new Date().toISOString()}
      hosted={gate.agents.hosted}
      start={start}
      alsoLearn={usesLearn}
      walkthrough={walkthrough}
      justFix={justFix}
      setup={issueSetupOf(from, gate.signs)}
      returning={search[ISSUE_LOOK_PARAM] === '1'}
      learn={learn}
      buildDoor={lesson ? <IssueBuildDoor lesson={lesson} /> : null}
      kept={kept}
    />
  );
}
