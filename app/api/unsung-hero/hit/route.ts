import { type NextRequest, NextResponse } from 'next/server';

import { rejectWrongOrigin } from '@/lib/api/reject-wrong-origin';
import { NO_STORE, noStoreJson } from '@/lib/api/respond';
import { followCallerOf } from '@/lib/follow/follow-route';
import { heroHitOf } from '@/lib/unsung-hero/unsung-hero';
import { sendHeroHit } from '@/lib/unsung-hero/unsung-hero-hit';

/** A hit is two short fields; anything larger is not one. */
const BODY_MAX = 1_000;

const refuse = (status: number, message: string) => noStoreJson({ message }, status);

async function bodyOf(req: NextRequest): Promise<unknown> {
  if (Number(req.headers.get('content-length')) > BODY_MAX) return undefined;
  const text = await req.text().catch(() => '');
  if (!text || text.length > BODY_MAX) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/**
 * A view of this week's Unsung hero's repository page, or a press of its "Star on GitHub": `{ kind, repo }`. Passed on
 * with the signed-in viewer, if any, and the visitor's network address, read here on the server and never kept; the
 * count is once per visitor a day, and only for the hero's own repository. 204 once passed on, whatever became of it.
 */
export async function POST(req: NextRequest) {
  if (rejectWrongOrigin(req)) return refuse(403, 'Forbidden');

  const hit = heroHitOf(await bodyOf(req));
  if (!hit) return refuse(400, 'Expected { kind: "visit" | "github", repo: "owner/name" }');

  await sendHeroHit(await followCallerOf(req), hit);
  return new NextResponse(null, { status: 204, headers: NO_STORE });
}
