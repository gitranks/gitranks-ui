import { storeGrantAvailability } from '@/lib/auth/http-adapter';

type Env = Record<string, string | undefined>;

/** How long the sign-in store's answer is kept, and a failed ask (read as unavailable) before it is asked again. */
const ANSWER_TTL_MS = 5 * 60_000;
const FAILURE_TTL_MS = 60_000;

/**
 * The kept answer and the ask in flight, on the process rather than the module, so routes the bundler gives their own
 * copy of this module share them (as the signing key is kept, `lib/service-token.ts`).
 */
const KEPT = Symbol.for('gitranks-ui.grantAvailability');
type Kept = { answer: { available: boolean; until: number } | null; asking: Promise<boolean> | null };
const keptOnProcess = (): Kept => {
  const holder = globalThis as { [KEPT]?: Kept };
  holder[KEPT] ??= { answer: null, asking: null };
  return holder[KEPT];
};

/**
 * The sign-in store's answer, kept 5 minutes; one ask at a time. A store that does not answer reads as unavailable for
 * a minute, so a page never waits on it again and again.
 */
async function keptStoreAnswer(ask: () => Promise<boolean>, now: () => number): Promise<boolean> {
  const kept = keptOnProcess();
  if (kept.answer && now() < kept.answer.until) return kept.answer.available;
  kept.asking ??= ask()
    .then((available) => {
      kept.answer = { available, until: now() + ANSWER_TTL_MS };
      return available;
    })
    .catch((error: unknown) => {
      console.error(`grant availability: the sign-in store did not answer: ${(error as Error)?.message ?? error}`);
      kept.answer = { available: false, until: now() + FAILURE_TTL_MS };
      return false;
    })
    .finally(() => {
      kept.asking = null;
    });
  return kept.asking;
}

/**
 * Whether pull request access can be granted here: the OAuth App is configured (`auth.config.ts` registers the
 * provider only then, both read from `env`) and the sign-in store can keep a grant. Read on the server only.
 */
export async function isGrantAvailable(
  env: Env = process.env,
  ask: () => Promise<boolean> = storeGrantAvailability,
  now: () => number = Date.now,
): Promise<boolean> {
  if (!env.AUTH_GITHUB_CONTRIBUTE_ID || !env.AUTH_GITHUB_CONTRIBUTE_SECRET) return false;
  return keptStoreAnswer(ask, now);
}
