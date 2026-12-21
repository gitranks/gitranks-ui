import type { ReactNode } from 'react';

import { WalkthroughTakeDown } from '@/components/learn/walkthrough/walkthrough-take-down';
import { loadAttemptLesson } from '@/lib/learn/learn.data';

/*
 * Learn's part of the pull request's page, which Contribute's pull requests have too: the one part of Learn that page's
 * routes import, and hand to it.
 */

/** "Take the walkthrough down", while the fixer's walkthrough of a Learn fix is public or paused; null when not. */
export async function walkthroughTakeDownOf(attemptId: string): Promise<ReactNode> {
  const lesson = await loadAttemptLesson(attemptId);
  const visible = lesson?.visibility === 'PUBLIC' || lesson?.visibility === 'HELD';
  const slug = visible ? lesson?.head?.slug : null;
  return slug ? <WalkthroughTakeDown slug={slug} /> : null;
}
