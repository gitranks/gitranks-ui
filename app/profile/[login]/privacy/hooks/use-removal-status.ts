'use client';

import { useSession } from 'next-auth/react';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';

import type { DataRemovalStatus } from '@/lib/profile/data-removal.types';

/**
 * What the page knows of the owner's removal: `removed` and `kept` only from a proper answer. `signed-out`: the server
 * holds no session any more (401). `failed`: any other answer, or none; `retrying` while that is asked again.
 * `removed-now`: the removal pressed here went through, the sign-out after it did not.
 */
export type RemovalStatus = 'loading' | 'removed' | 'removed-now' | 'kept' | 'signed-out' | 'failed' | 'retrying';

async function readStatus(): Promise<RemovalStatus> {
  try {
    const res = await fetch('/api/me/data-removal');
    if (res.status === 401) return 'signed-out';
    if (!res.ok) return 'failed';
    const removed = ((await res.json()) as Partial<DataRemovalStatus> | null)?.removed;
    return typeof removed === 'boolean' ? (removed ? 'removed' : 'kept') : 'failed';
  } catch {
    return 'failed';
  }
}

/** The signed-in owner's removal status, read each time the page is shown to them. */
export function useRemovalStatus(owner: boolean) {
  const { update } = useSession();
  const [status, setStatus] = useState<RemovalStatus>('loading');
  // The read whose answer counts: one the page has left, or that a later one replaced, is dropped.
  const latest = useRef(0);
  // `update` is a new function each time the session is read: kept aside, so that starts no read here.
  const updateSession = useRef(update);
  useLayoutEffect(() => {
    updateSession.current = update;
  });

  const read = useCallback(async () => {
    const id = ++latest.current;
    let answer = await readStatus();
    // The page's session is older than the server's word: read again, one that ended shows signed out, and a sign-in
    // after that reads here anew. One still there (a sign-in in another tab just now) asks once more, never in a loop.
    if (answer === 'signed-out' && id === latest.current && (await updateSession.current()) && id === latest.current) {
      answer = await readStatus();
    }
    if (id === latest.current) setStatus(answer);
  }, []);

  // Before the paint: a page shown again, or to another person, never shows the answer it had before.
  useLayoutEffect(() => {
    setStatus('loading');
    if (!owner) return;
    void read();
    return () => {
      latest.current++;
    };
  }, [owner, read]);

  /** Sets what a press here found, over any read under way. */
  const settle = (next: 'signed-out' | 'removed-now') => {
    latest.current++;
    setStatus(next);
    if (next === 'signed-out') void updateSession.current();
  };

  /** Asks again after a failed read. */
  const retry = () => {
    setStatus('retrying');
    void read();
  };

  return { status, retry, settle };
}
