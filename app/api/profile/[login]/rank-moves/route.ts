import { NextResponse } from 'next/server';

import type { RankMovesAnswer } from '@/lib/contribute/rank-moves';
import { loadRankMoves } from '@/lib/contribute/rank-moves.data';
import { isGithubLogin } from '@/lib/profile/profile-refresh';

/** The same answer for everyone, kept a minute in the browser. */
const KEPT = { 'Cache-Control': 'public, max-age=60' };
const NO_STORE = { 'Cache-Control': 'no-store' };

/**
 * A person's last merges with GitRanks Contribute that moved their place, for their profile's block: read signed out.
 * `{ moves: [] }` when there is none and for anything that is not a login; `{ moves: null }` when they could not be
 * read, which the browser never keeps.
 */
export async function GET(_request: Request, { params }: RouteContext<'/api/profile/[login]/rank-moves'>) {
  const { login } = await params;
  const moves = isGithubLogin(login) ? await loadRankMoves(login) : [];
  return NextResponse.json({ moves } satisfies RankMovesAnswer, { headers: moves ? KEPT : NO_STORE });
}
