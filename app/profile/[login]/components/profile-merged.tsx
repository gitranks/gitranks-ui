'use client';

import { useEffect, useState } from 'react';

import { ProfileMergedBlock } from './profile-merged-block';
import { type RankMoveRow, type RankMovesAnswer, rankMoveRowsOf, rankMovesApiPath } from '@/lib/contribute/rank-moves';
import { loginFromPath } from '@/lib/routing/login-from-path';

/** The rows for a profile; none on any failure (the block is left out, never an error). */
async function readRows(login: string): Promise<RankMoveRow[]> {
  try {
    const response = await fetch(rankMovesApiPath(login));
    if (!response.ok) return [];
    const { moves } = (await response.json()) as RankMovesAnswer;
    return moves ? rankMoveRowsOf(moves) : [];
  } catch {
    return [];
  }
}

/**
 * The overview's "Merged with GitRanks Contribute", read in the browser after the cached page loads: the page is kept
 * for hours, and a pull request's page hidden since then must leave the list within minutes. It holds no place while it
 * loads and adds nothing without a row.
 */
export function ProfileMerged({ login }: { login: string }) {
  const profile = loginFromPath(login);
  const [rows, setRows] = useState<RankMoveRow[]>([]);

  useEffect(() => {
    setRows([]);
    let live = true;
    readRows(profile).then((read) => {
      if (live) setRows(read);
    });
    return () => {
      live = false;
    };
  }, [profile]);

  return <ProfileMergedBlock rows={rows} />;
}
