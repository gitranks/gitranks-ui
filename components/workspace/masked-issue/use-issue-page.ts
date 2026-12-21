'use client';

import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { type SetStateAction, useCallback, useRef, useState } from 'react';

import type { IssuePageFieldsFragment } from '@/lib/workspace/graphql/issue-page.generated';
import { clearHeldMark } from '@/lib/workspace/issue/held-mark';
import { readIssuePage } from '@/lib/workspace/issue/masked-issue.actions';

/**
 * A read of the page: the page as shown after it, `null` when the read did not go through, `undefined` when a newer
 * read or write came first and this answer was dropped.
 */
export type IssuePageRead = IssuePageFieldsFragment | null | undefined;

/**
 * The issue's page as the live page holds it: what it shows, every change to it (`write`), and a read of it from the
 * server (`reread`). An answer is shown only when nothing newer came while it was on its way: a read started later, or
 * a write (a press, a skip). While the issue skipped from in full is shown (`keepFull`), a read without the issue in
 * full keeps the one shown.
 */
export function useIssuePage(id: string, initial: IssuePageFieldsFragment) {
  const router = useRouter();
  const routerRef = useRef(router);
  routerRef.current = router;
  const [page, setPage] = useState(initial);
  const pageRef = useRef(page);
  pageRef.current = page;
  const keepFull = useRef(false);
  // Counts reads and writes: a read's answer is shown only while it is the newest of them.
  const latest = useRef(0);

  const write = useCallback((next: SetStateAction<IssuePageFieldsFragment>) => {
    latest.current += 1;
    setPage(next);
  }, []);

  /**
   * The page read again and shown as the server answers it. A started issue opens the work's page only with `follow`
   * (the wait for the agent, the hosted start); otherwise the page shows its started end, so Back still shows the issue's
   * page. A hold the answer still gives as running past its end is over: the 15 minutes' end.
   */
  const reread = useCallback(
    async (follow = false): Promise<IssuePageRead> => {
      latest.current += 1;
      const ticket = latest.current;
      const result = await readIssuePage(id).catch(() => null);
      if (ticket !== latest.current) return undefined;
      if (!result?.ok || !result.data) return null;
      const next = result.data;
      if (next.state === 'STARTED') clearHeldMark(id);
      if (follow && next.state === 'STARTED' && next.startPath) {
        routerRef.current.replace(next.startPath as Route);
        return next;
      }
      const ended = next.state === 'FULL' && !!next.until && Date.parse(next.until) <= Date.now();
      const read: IssuePageFieldsFragment = ended ? { ...next, state: 'EXPIRED' } : next;
      const shown = keepFull.current
        ? { ...read, full: read.full ?? pageRef.current.full, masked: read.masked ?? pageRef.current.masked }
        : read;
      setPage(shown);
      return shown;
    },
    [id],
  );

  /** The page shown now, for a press that reads it after awaiting. */
  const current = useCallback(() => pageRef.current, []);
  /** Skipped from in full: reads keep the issue shown while their answer has none. */
  const keepFullIssue = useCallback((on: boolean) => {
    keepFull.current = on;
  }, []);

  return { page, current, write, reread, keepFullIssue };
}
