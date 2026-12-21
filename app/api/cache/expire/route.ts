import jwt from 'jsonwebtoken';
import { revalidateTag } from 'next/cache';
import { type NextRequest, NextResponse } from 'next/server';

import { isBuildTag } from '@/lib/build/paths';
import { isApiToken } from '@/lib/cache/api-token';
import { insightsTag, isOrgTag } from '@/lib/cache/tags';
import { isInterviewsTag } from '@/lib/interviews/paths';
import { isLearnTag, learnFixTagOf } from '@/lib/learn/tags';
import { packageCacheTag } from '@/lib/packages/package-paths';
import { ALL_REGISTRY_IDS, isRegistryRow, type RegistryId, registryOf } from '@/lib/packages/registries';
import { isSkillsTag } from '@/lib/skills/paths';
import { UNSUNG_HERO_CACHE_TAG } from '@/lib/unsung-hero/unsung-hero';

/** The one caller allowed to expire cached data: the API, as a token signed with the shared secret names it. */
const ALLOWED_SOURCE = 'gitranks';

/** A repository's or a profile's cache tag, as `getRepoCacheTag` and `profileCacheTag` write them. */
const TAG = /^(repo|profile):[a-z0-9._/-]{1,140}$/;

/** The characters of a package's name in its cache tag, lower case (older npm names hold `~'!()*`). */
const NAME_CHARACTERS = "a-z0-9@/._~'!()*";

/** One registry's tags: its name in URLs, then a name of up to its longest, in the characters above and its `join`. */
function registryTagOf(id: RegistryId) {
  const { path, nameMaxLength } = registryOf(id);
  const join = path.join === ':' ? ':' : '';
  return `${id}\\/[${NAME_CHARACTERS}${join}-]{1,${nameMaxLength}}`;
}

/**
 * A package's cache tag, as `packageCacheTag` writes it: `package:<registry>/<name>`, lower case, for every row of the
 * registry table, the site showing it yet or not, so the API can expire a registry's pages before they are listed
 * (npm: a name of up to 214 characters, `@scope/name` included).
 */
const PACKAGE_TAG = new RegExp(`^package:(?:${ALL_REGISTRY_IDS.map(registryTagOf).join('|')})$`);

/** Tags of one shared read each, named in full. */
const PLAIN_TAGS: ReadonlySet<unknown> = new Set([UNSUNG_HERO_CACHE_TAG, insightsTag]);

const isTag = (tag: unknown) =>
  typeof tag === 'string' &&
  (TAG.test(tag) ||
    PACKAGE_TAG.test(tag) ||
    isOrgTag(tag) ||
    isLearnTag(tag) ||
    isBuildTag(tag) ||
    isInterviewsTag(tag) ||
    isSkillsTag(tag) ||
    PLAIN_TAGS.has(tag));

const MAX_TAGS = 100;

/** How old a token signed with the shared secret may be, whatever end date it names; a token with no end date is refused. */
const TOKEN_MAX_AGE = '10m';

const NO_STORE = { 'Cache-Control': 'private, no-store' };

const refuse = (status: number, message: string) => NextResponse.json({ message }, { status, headers: NO_STORE });

const bearerOf = (request: NextRequest) => /^Bearer (\S+)$/.exec(request.headers.get('authorization') ?? '')?.[1];

/** The claims of a token signed with the secret this site shares with the API; `null` otherwise. */
function sharedSecretClaims(token: string): Record<string, unknown> | null {
  const secret = process.env.INTERNAL_JWT_SECRET;
  if (!secret) {
    return null;
  }

  try {
    const claims = jwt.verify(token, secret, { algorithms: ['HS256'], maxAge: TOKEN_MAX_AGE });
    return typeof claims === 'object' && typeof claims.exp === 'number' ? (claims as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

type Proof = "the API's key" | 'the shared secret';
let lastProof: Proof | undefined;

/**
 * Logs what served calls are signed with: a process's first call, and each change after it. So a process's latest line
 * says what its calls use now; no line in a while says only that nothing changed.
 */
function noteProof(proof: Proof) {
  if (proof === lastProof) return;
  lastProof = proof;
  console.info(`[cache] expiry calls are signed with ${proof}`);
}

/** Why a call is refused, or null when it is the API's: signed with the API's key, or for now the shared secret. */
function refusalOf(request: NextRequest): NextResponse | null {
  const token = bearerOf(request);
  if (!token) return refuse(401, 'Unauthorized');
  if (isApiToken(token)) {
    noteProof("the API's key");
    return null;
  }
  const claims = sharedSecretClaims(token);
  if (!claims) return refuse(401, 'Unauthorized');
  if (claims.source !== ALLOWED_SOURCE) return refuse(403, 'Forbidden');
  noteProof('the shared secret');
  return null;
}

/**
 * The tag a package's or a fix's cached pages carry for a tag as sent: the spelling the site's addresses use (PyPI's
 * `package:pypi/zope-interface` for `package:pypi/zope.interface`; a fix's pull request in lower case), so another
 * spelling still expires them. Any other tag as it is.
 */
function expiredTagOf(tag: string): string {
  const fix = learnFixTagOf(tag);
  if (fix) return fix;
  const match = /^package:([^/]+)\/(.+)$/.exec(tag);
  return match && isRegistryRow(match[1]) ? packageCacheTag(match[1], match[2]) : tag;
}

const isTagList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.length >= 1 && value.length <= MAX_TAGS && value.every(isTag);

/**
 * Expires the cached data of repositories, profiles, organizations, packages, Learn's courses, lessons, fixes and
 * project cards, Build's projects and steps, Interviews' pages, and Skills pages whose data changed, of the Unsung
 * heroes and of the lists of GitRanks' posts: `{ tags }`, 1 to `MAX_TAGS` tags of a repository, a profile, an organization
 * (`org:<login>`), a package, a Learn page (`learn:courses`, `learn:course:<slug>`, `learn:lesson:<slug>`,
 * `learn:fixes`, `learn:fix:<owner>/<repo>#<number>`, `learn:entity:repo:<owner>/<name>`, `learn:entity:org:<login>`),
 * a Build page (`build:projects`, `build:project:<slug>`, `build:step:<project>:<step>`), an Interviews page
 * (`interviews:home`, `interviews:company:<slug>`, `interviews:plan:<company>:<plan>`, `interviews:courses`,
 * `interviews:course:<slug>`), a Skills page (`skills:<login>`), `unsung-hero` or `insights`. Only the API's call is
 * served: one signed with its own key (`isApiToken`), or for now with the shared secret and naming the API as its
 * source. A visitor's own refresh goes through `/api/revalidate` instead.
 */
export async function POST(request: NextRequest) {
  const refusal = refusalOf(request);
  if (refusal) return refusal;

  const body = await request.json().catch(() => null);
  const tags: unknown = body?.tags;
  if (!isTagList(tags)) {
    return refuse(
      400,
      `Expected 1 to ${MAX_TAGS} repository, profile, organization, package, Learn, Build, Interviews, Skills, Unsung hero or posts tags`,
    );
  }

  // `expire: 0`: the next read gets the new data, never the stale copy served while a fresh one is made.
  const expired = new Set(tags.map(expiredTagOf));
  for (const tag of expired) {
    revalidateTag(tag, { expire: 0 });
  }
  return NextResponse.json({ expired: expired.size }, { headers: NO_STORE });
}
