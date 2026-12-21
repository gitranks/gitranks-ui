'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { readInterviewsKey } from '../interviews-read';
import { InterviewsBar } from './interviews-bar';
import { hasSessionHint } from '@/lib/auth/session-hint';
import type { InterviewsBarFieldsFragment } from '@/lib/interviews/graphql/interviews.generated';
import {
  type InterviewsBarView,
  interviewsBarPlaceOf,
  interviewsBarViewOf,
  VISITOR_INTERVIEWS_BAR,
} from '@/lib/interviews/interviews-bar';
import { INTERVIEWS_BAR_MINE_PATH } from '@/lib/interviews/paths';

/**
 * Interviews' bar on Interviews' pages. The page is the same for everyone, so the bar starts as a visitor's, and the
 * person's own (My interviews) is read in the browser once the page is up, and again on each move to another page. A
 * browser with no session asks nothing. A read that fails leaves the bar as it was. It reads the path alone, so it
 * renders on the server with the current tab marked.
 */
export function InterviewsBarLive() {
  const pathname = usePathname();
  const [view, setView] = useState<InterviewsBarView>(VISITOR_INTERVIEWS_BAR);
  // biome-ignore lint/correctness/useExhaustiveDependencies: each move to another page reads the bar again.
  useEffect(() => {
    if (!hasSessionHint(document.cookie)) return;
    let live = true;
    void readInterviewsKey(INTERVIEWS_BAR_MINE_PATH, 'bar').then((bar) => {
      if (live && bar && typeof bar === 'object') setView(interviewsBarViewOf(bar as InterviewsBarFieldsFragment));
    });
    return () => {
      live = false;
    };
  }, [pathname]);
  return <InterviewsBar view={view} place={interviewsBarPlaceOf(pathname)} />;
}
