import { learnFixMinePath } from './mine-paths';
import type { FixMine, WalkthroughAnswers } from './walkthrough-read';
import type { PrRef } from '@/lib/workspace/pull-request/pr-feedback';

// In the browser only, from the person's own route: what a fix's walkthrough pages read once the page is up.

/** The signed-in person's side of a fix from their route; both null signed out and on any failure. */
export async function readFixMine(
  pr: PrRef,
  { answersOf }: { answersOf?: string } = {},
): Promise<{ mine: FixMine | null; answers: WalkthroughAnswers | null }> {
  try {
    const res = await fetch(learnFixMinePath(pr, { answersOf }), { cache: 'no-store' });
    if (!res.ok) return { mine: null, answers: null };
    const read = (await res.json()) as { mine?: FixMine | null; answers?: WalkthroughAnswers | null };
    return { mine: read.mine ?? null, answers: read.answers ?? null };
  } catch {
    return { mine: null, answers: null };
  }
}
