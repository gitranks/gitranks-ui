import {
  LEARN_MY_FIXES_MINE_PATH,
  LEARN_MY_PROGRESS_MINE_PATH,
  LEARN_MY_WALKTHROUGHS_MINE_PATH,
  learnHistoryMinePath,
} from './mine-paths';
import { isLearnDay, type LearnHistory, type LearnMyProgress } from './my-progress';
import type { MyFixRow, MyWalkthroughRow, NoFixEnd } from './my-progress-fixes';

// In the browser only, from the person's own route: what My progress reads once the page is up.

/** The person's progress and today's date as the API counts days, when the route knows it. */
export type MyProgressRead = { progress: LearnMyProgress; today: string | null };

/** The person's progress from its route: `'signed-out'` when the session is gone; null on any failure. */
export async function readMyProgress(): Promise<MyProgressRead | 'signed-out' | null> {
  try {
    const res = await fetch(LEARN_MY_PROGRESS_MINE_PATH, { cache: 'no-store' });
    if (!res.ok) return null;
    const { progress, today, signedOut } = (await res.json()) as {
      progress?: LearnMyProgress | null;
      today?: string | null;
      signedOut?: boolean;
    };
    if (signedOut === true) return 'signed-out';
    return progress ? { progress, today: isLearnDay(today) ? today : null } : null;
  } catch {
    return null;
  }
}

/** A page of the person's History from its route, the days before `before`; as `readMyProgress` answers. */
export async function readHistory(before: string | null): Promise<LearnHistory | 'signed-out' | null> {
  try {
    const res = await fetch(learnHistoryMinePath(before), { cache: 'no-store' });
    if (!res.ok) return null;
    const { history, signedOut } = (await res.json()) as { history?: LearnHistory | null; signedOut?: boolean };
    if (signedOut === true) return 'signed-out';
    return history ?? null;
  } catch {
    return null;
  }
}

/** "Your fixes" as its route answers it, with what its empty end needs. */
export type MyFixesRead = { fixes: MyFixRow[]; end: NoFixEnd };

const NO_END: NoFixEnd = { openIssues: null, email: null };

/** The person's fixes from their route; as `readMyProgress` answers. */
export async function readMyFixes(): Promise<MyFixesRead | 'signed-out' | null> {
  try {
    const res = await fetch(LEARN_MY_FIXES_MINE_PATH, { cache: 'no-store' });
    if (!res.ok) return null;
    const { fixes, end, signedOut } = (await res.json()) as {
      fixes: MyFixRow[] | null;
      end: NoFixEnd | null;
      signedOut: boolean;
    };
    if (signedOut) return 'signed-out';
    return fixes ? { fixes, end: end ?? NO_END } : null;
  } catch {
    return null;
  }
}

/** "Walkthroughs" as its route answers it, with how many merged fixes have one for its empty end. */
export type MyWalkthroughsRead = { walkthroughs: MyWalkthroughRow[]; fixes: number | null };

/** The walkthroughs the person passed, from their route; as `readMyProgress` answers. */
export async function readMyWalkthroughs(): Promise<MyWalkthroughsRead | 'signed-out' | null> {
  try {
    const res = await fetch(LEARN_MY_WALKTHROUGHS_MINE_PATH, { cache: 'no-store' });
    if (!res.ok) return null;
    const { walkthroughs, fixes, signedOut } = (await res.json()) as {
      walkthroughs: MyWalkthroughRow[] | null;
      fixes: number | null;
      signedOut: boolean;
    };
    if (signedOut) return 'signed-out';
    return walkthroughs ? { walkthroughs, fixes } : null;
  } catch {
    return null;
  }
}
