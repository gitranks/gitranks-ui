import type { ViewerRead } from '@/lib/daily-updates/daily-updates.types';

/** Whether the visitor's state is known yet: still read, settled signed out, or settled. */
export type VisitorPhase = 'wait' | 'signed-out' | 'ready';

/** The phase on a page anyone can pick: signed in, it waits for the visitor's daily updates. */
export function visitorPhaseOf(
  status: 'loading' | 'authenticated' | 'unauthenticated',
  login: string | null | undefined,
  read: ViewerRead,
): VisitorPhase {
  if (status === 'loading' || (login && read !== 'done')) {
    return 'wait';
  }
  return status === 'unauthenticated' ? 'signed-out' : 'ready';
}
