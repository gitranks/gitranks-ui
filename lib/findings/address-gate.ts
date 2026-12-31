import { FindingsAddressDocument, FindingsDraftThereDocument } from './graphql/findings.generated';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';

/**
 * What the API says of a page's address. `unread`: it could not be asked, or was slow. That is never "nothing there":
 * a page that is there must not be told to be gone, and one that is gone must not be shown.
 */
export type FindingsState =
  | { kind: 'public'; selfCanonical: readonly string[] }
  | { kind: 'withdrawn'; at: string | null }
  /** The index of the pages, which is always there. */
  | { kind: 'list' }
  | { kind: 'none' }
  | { kind: 'unread' };

/** How long the proxy waits for the answer: nothing is sent while it waits. */
export const FINDINGS_ASK_TIMEOUT_MS = 2_000;
/** After an ask that failed none is sent for this long, so that no view waits for an API that hangs. */
export const FINDINGS_ASK_FAIL_MS = 5_000;

/** Only a failure is remembered, never what an address is. */
let failedAt = Number.NEGATIVE_INFINITY;

async function ask<T>(read: (signal: AbortSignal) => Promise<T>): Promise<T | 'unread'> {
  if (Math.abs(Date.now() - failedAt) < FINDINGS_ASK_FAIL_MS) return 'unread';
  try {
    return await read(AbortSignal.timeout(FINDINGS_ASK_TIMEOUT_MS));
  } catch (error) {
    failedAt = Date.now();
    // Without the address: a draft's is a secret.
    console.error('Findings: the state of an address was not read:', error instanceof Error ? error.name : 'unknown');
    return 'unread';
  }
}

/**
 * The state of a page's own address. Asked for every request, and kept nowhere. The field is read inside the ask: an
 * answer without it is an ask that failed.
 */
export async function findingsStateOf(path: string): Promise<FindingsState> {
  const answer = await ask(async (signal) => {
    const data = await graphqlDirect(FindingsAddressDocument, { path }, { source: 'ssr', signal });
    const { state, selfCanonical, withdrawnAt } = data.contentPageState;
    return { state, selfCanonical, withdrawnAt };
  });
  if (answer === 'unread') return { kind: 'unread' };
  const { state, selfCanonical, withdrawnAt } = answer;
  switch (state) {
    case 'public':
      return { kind: 'public', selfCanonical: selfCanonical ?? [] };
    case 'withdrawn':
      return { kind: 'withdrawn', at: withdrawnAt ?? null };
    case 'none':
    case 'list':
      return { kind: state };
    default:
      return { kind: 'unread' };
  }
}

/** Whether a draft is there. */
export async function findingsDraftOf(key: string): Promise<'there' | 'none' | 'unread'> {
  return ask(async (signal) => {
    const data = await graphqlDirect(FindingsDraftThereDocument, { key }, { source: 'ssr', signal });
    return data.contentPageDraft ? 'there' : 'none';
  });
}
