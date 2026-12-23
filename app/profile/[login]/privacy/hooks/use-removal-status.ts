'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import type { DataRemovalStatus } from '@/lib/profile/data-removal.types';

/**
 * What the page knows of the owner's removal: `removed` and `kept` only from a proper answer. `signed-out`: the server
 * holds no session any more (401). `failed`: any other answer, or none; `retrying` while that is asked again.
 */
type RemovalStatus = 'loading' | 'removed' | 'kept' | 'signed-out' | 'failed' | 'retrying';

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

/** The signed-in owner's removal status, read once they are known; `retry` asks again after a failed read. */
export function useRemovalStatus(owner: boolean) {
  const [status, setStatus] = useState<RemovalStatus>('loading');
  // The read whose answer counts: one the page has left, or that a later one replaced, is dropped.
  const latest = useRef(0);

  const read = useCallback(async () => {
    const id = ++latest.current;
    const answer = await readStatus();
    if (id === latest.current) setStatus(answer);
  }, []);

  useEffect(() => {
    if (!owner) return;
    void read();
    return () => {
      latest.current++;
    };
  }, [owner, read]);

  const retry = () => {
    setStatus('retrying');
    void read();
  };

  return { status, retry };
}
