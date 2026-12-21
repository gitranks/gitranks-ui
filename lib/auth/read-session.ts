import type { Session } from 'next-auth';
import { __NEXTAUTH } from 'next-auth/react';

/** What one read of the session gives: a proper answer (a person, or none), or no answer at all. */
type SessionRead = { ok: true; session: Session | null } | { ok: false };

/**
 * Reads the session from Auth.js. Only a 2xx answer counts: a person when it names one, else nobody. A 429 (the site
 * rate-limits bursts), any other failed status, a body that is not JSON or a network error is no answer.
 */
export async function readSession(): Promise<SessionRead> {
  try {
    const res = await fetch(`${__NEXTAUTH.basePath}/session`, {
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) return { ok: false };
    const body = (await res.json()) as Session | null;
    return { ok: true, session: body?.user ? body : null };
  } catch {
    return { ok: false };
  }
}
