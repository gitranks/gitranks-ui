import { NextResponse } from 'next/server';
import type { Session } from 'next-auth';

/*
 * What a section's personal routes (under `/api/me/<section>`) share: the session's own person, never one named in the
 * request; answers no shared cache keeps; and a write's answer with the status of its refusal. Each section names its
 * own refusals and their statuses.
 */

/** A write's result: the API's data, or why it was not taken. */
type PersonalResult<T, E extends string> = { ok: true; data: T } | { ok: false; error: E };

/** The refusals the route itself gives, before the API is asked. */
type RouteRefusal = 'SIGNED_OUT' | 'INVALID';

/** Every answer of a personal route: never kept, by the browser or a shared cache. */
export const PERSONAL_NO_STORE = { 'Cache-Control': 'private, no-store' };

/** The signed-in person's GitHub login; none signed out, and for a session that needs a new sign-in. */
export const personalViewerOf = (req: { auth: Session | null }): string | undefined =>
  req.auth && !req.auth.error ? req.auth.user.githubLogin : undefined;

/** A read's answer: `{ [key]: value }`, never kept. */
export const personalReadResponse = (key: string, value: unknown) =>
  NextResponse.json({ [key]: value }, { headers: PERSONAL_NO_STORE });

/**
 * A write's body, JSON only: a cross-site form cannot send it, so no other page can post a write. Null for any other
 * content type, and for a body that is not a JSON object.
 */
async function writeBodyOf(req: Request): Promise<Record<string, unknown> | null> {
  if (!req.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return null;
  const body: unknown = await req.json().catch(() => null);
  return body && typeof body === 'object' && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
}

/** A write's answer: `{ ok: true, data }`, or `{ ok: false, error }` with the refusal's status. Never kept. */
const writeResponse = <T, E extends string>(result: PersonalResult<T, E>, status: Record<E, number>) =>
  NextResponse.json(result, { status: result.ok ? 200 : status[result.error], headers: PERSONAL_NO_STORE });

/**
 * A write's route: the signed-in person and the JSON body, then `write`. Signed out, `SIGNED_OUT` without asking the
 * API; a body that is not JSON, `INVALID`. `status` is the section's HTTP status for each refusal.
 */
export async function personalWrite<T, E extends string>(
  req: Request & { auth: Session | null },
  write: (githubLogin: string, body: Record<string, unknown>) => Promise<PersonalResult<T, E | RouteRefusal>>,
  status: Record<E | RouteRefusal, number>,
) {
  const viewer = personalViewerOf(req);
  if (!viewer) return writeResponse<T, E | RouteRefusal>({ ok: false, error: 'SIGNED_OUT' }, status);
  const body = await writeBodyOf(req);
  if (!body) return writeResponse<T, E | RouteRefusal>({ ok: false, error: 'INVALID' }, status);
  return writeResponse(await write(viewer, body), status);
}
