import type { Session } from 'next-auth';

import { BUILD_ACTION_STATUS, type BuildActionError, type BuildActionResult } from './build-action';
import { personalReadResponse, personalWrite } from '@/lib/personal/route';

/*
 * What Build's routes under `/api/me/build` share: the session's own person, never one named in the request; answers
 * no shared cache keeps; and a write's answer with the status of its refusal (`BUILD_ACTION_STATUS`).
 */

/** A read's answer: `{ [key]: value }`, never kept. */
export const buildReadResponse = personalReadResponse;

/**
 * A write's route: the signed-in person and the JSON body, then `write`. Signed out, `SIGNED_OUT` (401) without asking
 * the API; a body that is not JSON, `INVALID` (400).
 */
export const buildWrite = <T>(
  req: Request & { auth: Session | null },
  write: (githubLogin: string, body: Record<string, unknown>) => Promise<BuildActionResult<T>>,
) => personalWrite<T, BuildActionError>(req, write, BUILD_ACTION_STATUS);
