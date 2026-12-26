import 'server-only';

import type { GraphQLFormattedError } from 'graphql';

import { type RequestSource, signedFetch } from '../signed-fetch';
import { ORIGINAL_USER_AGENT_HEADER } from '@/lib/app-consts';

/** During `next build` only: a gateway answer or a network error is asked again this many times. */
export const BUILD_RETRIES = 3;

/** The wait before each retry during the build: 0.5 s, 1 s, 2 s. */
export const BUILD_RETRY_BASE_MS = 500;

/**
 * During `next build` only: an attempt not finished in this long (its answer, its body, any wait for Next's fetch cache)
 * is given up, and not asked again.
 */
export const BUILD_ATTEMPT_TIMEOUT_MS = 10_000;

const RETRIED_STATUSES = new Set([502, 503, 504]);

/** An attempt given up for its time: the API is hung, so asking again would only make the build wait longer. */
const isTimeout = (error: unknown) => error instanceof Error && error.name === 'TimeoutError';

const isBuildPhase = () => process.env.NEXT_PHASE === 'phase-production-build';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * A prerender reads hundreds of pages in a few minutes, and one passing gateway answer would fail the whole build.
 * So during the build a 502, 503 or 504, or a network error, is asked again a bounded number of times with a short
 * backoff; the last answer (or error) stands. Each attempt is given `BUILD_ATTEMPT_TIMEOUT_MS`; one that runs out
 * fails the read at once, so a hung API fails the build quickly. At request time nothing is retried or timed out
 * here: a page keeps its own fallbacks.
 */
async function withBuildRetries(send: (signal?: AbortSignal) => Promise<Response>): Promise<Response> {
  for (let attempt = 0; ; attempt += 1) {
    const last = attempt >= BUILD_RETRIES;
    try {
      const response = await send(AbortSignal.timeout(BUILD_ATTEMPT_TIMEOUT_MS));
      if (last || !RETRIED_STATUSES.has(response.status)) return response;
      // The dropped answer's body is let go at once, so its connection is free for the next attempt.
      void response.body?.cancel().catch(() => undefined);
    } catch (error) {
      if (last || isTimeout(error)) throw error;
    }
    await wait(BUILD_RETRY_BASE_MS * 2 ** attempt);
  }
}

type RequestOptions = {
  revalidate?: number;
  originalUserAgent?: string;
  source?: RequestSource;
  /** Read from the session by the caller, which must have a request scope. */
  githubLogin?: string;
  /** The same session's email, sent with `githubLogin` alone. */
  accountEmail?: string;
  /** Whether GitHub marked that email verified at the sign-in. */
  accountEmailVerified?: boolean;
  /** The same session's GitHub node id, sent with `githubLogin` alone. */
  accountGithubNodeId?: string;
  /** Stops the request at request time, for a caller that gives up on a slow answer. */
  signal?: AbortSignal;
};

/** GraphQL errors as one thrown error: callers read the array back from its message. */
export const errorOf = (errors: unknown) => new Error(JSON.stringify(errors));

/** `requestPartial`, with any error in the answer thrown and its data dropped. */
export async function request(
  query: string,
  variables?: Record<string, unknown>,
  options?: RequestOptions,
): Promise<{ data: unknown; status: number }> {
  const { data, errors, status } = await requestPartial(query, variables, options);
  if (errors.length) throw errorOf(errors);
  return { data, status };
}

/**
 * A 200's data together with its errors (none: an empty list). An answer with errors and no data at all holds nothing
 * to keep, so it is thrown, as is a query the API refuses and a failed request.
 */
export async function requestPartial(
  query: string,
  variables?: Record<string, unknown>,
  options?: RequestOptions,
): Promise<{ data: unknown; errors: readonly GraphQLFormattedError[]; status: number }> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (options?.originalUserAgent) {
    headers[ORIGINAL_USER_AGENT_HEADER] = options.originalUserAgent;
  }

  const send = (signal?: AbortSignal) =>
    signedFetch(
      '/graphql',
      {
        method: 'POST',
        headers,
        body: JSON.stringify({ query, variables }),
        next: { revalidate: options?.revalidate },
        ...(signal ? { signal } : {}),
      },
      options?.source,
      options?.githubLogin,
      options?.accountEmail,
      options?.accountEmailVerified,
      options?.accountGithubNodeId,
    );
  const response = isBuildPhase() ? await withBuildRetries(send) : await send(options?.signal);

  if (!response.ok) {
    // A query the API refuses (a field it does not know, a variable it cannot read) comes back as a 4xx with the
    // GraphQL errors in the body: those are thrown as for a 200, so callers can tell them apart.
    const errors = response.status >= 400 && response.status < 500 ? await graphqlErrorsOf(response) : null;
    if (errors) throw errorOf(errors);
    throw new Error(`GraphQL error! ${response.status}: ${response.statusText}`);
  }

  const { data, errors } = await response.json();
  const partial = data && Array.isArray(errors) && errors.length > 0;
  if (errors && !partial) throw errorOf(errors);
  return { data, errors: errors ?? [], status: response.status };
}

/** The `errors` of a GraphQL answer's JSON body; null when the body is not one. */
async function graphqlErrorsOf(response: Response): Promise<unknown[] | null> {
  try {
    const body = (await response.json()) as { errors?: unknown };
    return Array.isArray(body?.errors) && body.errors.length ? body.errors : null;
  } catch {
    return null;
  }
}
