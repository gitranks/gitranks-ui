import type { LearnQueueFieldsFragment } from './graphql/issues.generated';
import { type IssuesView, issuesMinePathOf } from './issues-view';
import { learnSignFrom } from './learn-sign';
import type { MaskedListReads } from '@/lib/workspace/issue/masked-issue';

// In the browser only, from the person's own route: what Issues reads once the page is up.

/**
 * The person's read of Issues, as their route answers it; on a view of one lesson, `sign` is the Learn sign (null when
 * not known, and on every other view).
 */
export type IssuesMine =
  | { state: 'ok'; list: LearnQueueFieldsFragment; reads: MaskedListReads | null; sign: boolean | null }
  | { state: 'unavailable' }
  | { state: 'managed' }
  | { state: 'failed' }
  | { state: 'signed-out' };

/** The person's five for a view from their route; `failed` on any failure. */
export async function readIssuesMine(view: IssuesView): Promise<IssuesMine> {
  try {
    const res = await fetch(issuesMinePathOf(view), { cache: 'no-store' });
    if (!res.ok) return { state: 'failed' };
    const answer = (await res.json()) as {
      state?: unknown;
      list?: LearnQueueFieldsFragment | null;
      reads?: MaskedListReads | null;
      learnOnboarded?: unknown;
    };
    if (answer.state === 'signed-out' || answer.state === 'unavailable' || answer.state === 'managed')
      return { state: answer.state };
    const { list, reads = null } = answer;
    if (answer.state !== 'ok' || !list) return { state: answer.state === 'ok' ? 'unavailable' : 'failed' };
    return { state: 'ok', list, reads, sign: learnSignFrom(answer.learnOnboarded) };
  } catch {
    return { state: 'failed' };
  }
}
