import { SEAL_KEYS_ENV, sealKeyRingOf } from './grant-seal';
import { storeGrantAvailability } from '@/lib/auth/http-adapter';
import { authStore } from '@/lib/env';

type Env = Record<string, string | undefined>;

/** How long the sign-in store's answer is kept, and a failed ask (read as unavailable) before it is asked again. */
const ANSWER_TTL_MS = 5 * 60_000;
const FAILURE_TTL_MS = 60_000;

type Kept = { available: boolean; until: number };
let kept: Kept | null = null;
let asking: Promise<boolean> | null = null;

/**
 * The sign-in store's answer, kept 5 minutes; one ask at a time. A store that does not answer reads as unavailable for
 * a minute, so a page never waits on it again and again.
 */
async function keptStoreAnswer(ask: () => Promise<boolean>, now: () => number): Promise<boolean> {
  if (kept && now() < kept.until) return kept.available;
  asking ??= ask()
    .then((available) => {
      kept = { available, until: now() + ANSWER_TTL_MS };
      return available;
    })
    .catch((error: unknown) => {
      console.error(`grant availability: the sign-in store did not answer: ${(error as Error)?.message ?? error}`);
      kept = { available: false, until: now() + FAILURE_TTL_MS };
      return false;
    })
    .finally(() => {
      asking = null;
    });
  return asking;
}

/**
 * Whether pull request access can be granted here: the OAuth App is configured (`auth.config.ts` registers the
 * provider only then) and the grant can be stored. With `AUTH_STORE=http` the sign-in store says whether it can keep a
 * grant (it seals it); otherwise the key ring must parse here, so the grant is stored sealed. Read on the server only.
 */
export async function isGrantAvailable(
  env: Env = process.env,
  ask: () => Promise<boolean> = storeGrantAvailability,
  now: () => number = Date.now,
): Promise<boolean> {
  if (!env.AUTH_GITHUB_CONTRIBUTE_ID || !env.AUTH_GITHUB_CONTRIBUTE_SECRET) return false;
  if (authStore() === 'http') return keptStoreAnswer(ask, now);
  try {
    return sealKeyRingOf(env[SEAL_KEYS_ENV]) !== null;
  } catch {
    return false;
  }
}
