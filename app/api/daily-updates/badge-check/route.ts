import type { NextRequest } from 'next/server';

import { noStoreJson } from '@/lib/api/respond';
import { accountEmailOf } from '@/lib/auth/account-email';
import { sessionTokenOf } from '@/lib/auth/session-token';
import { isBadgeCheckResult } from '@/lib/badge/badge-check';
import { packageRefOf } from '@/lib/badge/builder-state';
import type { BadgeCheckKind, BadgeCheckResult } from '@/lib/daily-updates/daily-updates.types';
import { visitReportsOn } from '@/lib/env.public';
import { isGithubLogin } from '@/lib/profile/profile-refresh';
import { isRepoName } from '@/lib/routing/ranking-routes';
import { signedFetch } from '@/lib/signed-fetch';
import { requestTouchOf, tabTouchOf } from '@/lib/tracking/request-touch';

/** A check is a kind and a name; anything larger is not one. */
const MAX_BODY = 500;
/** The API reads the README live and gives up after about 12 s: a little more, then the check is unavailable. */
const TIMEOUT_MS = 20_000;
/** The API takes an address up to this long. */
const MAX_ADDRESS = 64;

const UNAVAILABLE: BadgeCheckResult = { status: 'unavailable' };

/**
 * The entity to check, from the body: a profile's login, a repository's `owner/name` or a package's
 * `<registry>/<name>`.
 */
function entityOf(text: string): { kind: BadgeCheckKind; name: string; touch?: unknown } | null {
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return null;
  }
  const { kind, name, touch } = (body ?? {}) as { kind?: unknown; name?: unknown; touch?: unknown };
  if (typeof name !== 'string') {
    return null;
  }
  if (kind === 'user') {
    return isGithubLogin(name) ? { kind, name, touch } : null;
  }
  if (kind === 'repo') {
    const [owner, repo, ...rest] = name.split('/');
    // The owner by the profile's own rule, which takes the logins from GitHub's early years that start or end with '-'.
    return rest.length === 0 && repo !== undefined && isGithubLogin(owner) && isRepoName(repo)
      ? { kind, name, touch }
      : null;
  }
  if (kind === 'package') {
    return packageRefOf(name) !== null ? { kind, name, touch } : null;
  }
  return null;
}

/**
 * The signed-in visitor, when there is one: their login, and their email when the session holds a valid one. The API
 * shows a package only to those it lets see packages, and decides it by them; a check needs no sign-in otherwise.
 */
async function visitorOf(req: NextRequest): Promise<[githubLogin?: string, accountEmail?: string]> {
  const token = await sessionTokenOf(req);
  if (!token?.githubLogin || token.error) return [];
  const accountEmail = accountEmailOf(token.email);
  return accountEmail ? [token.githubLogin, accountEmail] : [token.githubLogin];
}

/** What first brought the browser, when that is known, with a random id: for a badge the check finds to be new. */
function originOf(req: NextRequest, tabTouch: unknown) {
  if (!visitReportsOn('actions')) return {};
  const { touch, own } = requestTouchOf(req, tabTouchOf(tabTouch, new Date()));
  return touch ? { eventId: crypto.randomUUID(), touch, own } : {};
}

/**
 * "Check my badge": asks the API to read the README of a profile or a repository (for a package, of the repository
 * that publishes it) now and say whether a GitRanks badge of it is there. No sign-in; a signed-in visitor is named. The
 * visitor's address goes along only for the API's per-visitor limit; the site neither logs nor keeps it, and the answer
 * sets nothing in the browser. Any failure answers `unavailable`.
 */
export async function POST(req: NextRequest) {
  // Refused by its stated size before it is read, and by its real size after.
  const text = Number(req.headers.get('content-length')) > MAX_BODY ? '' : await req.text().catch(() => '');
  const entity = text.length <= MAX_BODY ? entityOf(text) : null;
  if (!entity) {
    return noStoreJson({ message: 'Bad request' }, 400);
  }

  const ip = req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '';
  const viewer = await visitorOf(req);
  const { touch, ...asked } = entity;

  try {
    const response = await signedFetch(
      '/ui/badge-check',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...asked, ip: ip.slice(0, MAX_ADDRESS), ...originOf(req, touch) }),
        cache: 'no-store',
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
      'client',
      ...viewer,
    );
    if (!response.ok) {
      return noStoreJson(UNAVAILABLE);
    }
    const answer: unknown = await response.json();
    return noStoreJson(isBadgeCheckResult(answer) ? answer : UNAVAILABLE);
  } catch {
    return noStoreJson(UNAVAILABLE);
  }
}
