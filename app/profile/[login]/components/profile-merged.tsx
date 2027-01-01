'use client';

import { useEffect, useState } from 'react';

import { ProfileMergedBlock } from './profile-merged-block';
import { type RankMoveRow, type RankMovesAnswer, rankMoveRowsOf, rankMovesApiPath } from '@/lib/contribute/rank-moves';
import { loginFromPath } from '@/lib/routing/login-from-path';

/** The rows for a profile; null when they could not be read, for any reason (never an error). */
async function readRows(login: string): Promise<RankMoveRow[] | null> {
  try {
    const response = await fetch(rankMovesApiPath(login));
    if (!response.ok) return null;
    const { moves } = (await response.json()) as RankMovesAnswer;
    return moves ? rankMoveRowsOf(moves, new Date()) : null;
  } catch {
    return null;
  }
}

/**
 * The overview's "Merged with GitRanks Contribute", read in the browser after the cached page loads: the page is kept
 * for hours, and a pull request's page hidden since then must leave the list within minutes. It holds no place while it
 * loads and adds nothing without a row.
 *
 * Coming back to a page the router kept reads the list again. The rows stay meanwhile, and stay when that read fails:
 * only an answer replaces them. They are kept with their login, so another profile never shows them.
 */
export function ProfileMerged({ login }: { login: string }) {
  const profile = loginFromPath(login);
  const [read, setRead] = useState<{ login: string; rows: RankMoveRow[] } | null>(null);

  useEffect(() => {
    let live = true;
    readRows(profile).then((rows) => {
      if (live && rows) setRead({ login: profile, rows });
    });
    return () => {
      live = false;
    };
  }, [profile]);

  return <ProfileMergedBlock rows={read?.login === profile ? read.rows : []} />;
}
